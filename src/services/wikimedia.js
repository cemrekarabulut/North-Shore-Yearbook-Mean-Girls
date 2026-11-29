import { trackedFetch } from './http.js'
import { wikiTitle } from '../utils/actors.js'

const endpoint = 'https://en.wikipedia.org/w/api.php'
const commonsEndpoint = 'https://commons.wikimedia.org/w/api.php'
export const filmSource = 'https://en.wikipedia.org/wiki/Mean_Girls#Cast'
const wikimedia = trackedFetch('wikimedia')
// The bundled snapshot is a local file, so it is never part of an outtake.
const snapshotFile = trackedFetch('snapshot')

async function getJson(url, signal, send = wikimedia) {
  const response = await send(url, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const data = await response.json()
  if (data.error) throw new Error(data.error.info || 'API error')
  return data
}

export async function wikiQuery(params, signal, host = endpoint) {
  const search = new URLSearchParams({
    format: 'json',
    formatversion: '2',
    origin: '*',
    ...params,
  })
  return getJson(`${host}?${search}`, signal)
}

export function commonsQuery(params, signal) {
  return wikiQuery(params, signal, commonsEndpoint)
}

export async function loadActorCatalog(characters, signal) {
  const film = await wikiQuery(
    { action: 'parse', page: 'Mean Girls', prop: 'text' },
    signal,
  )
  const document = new DOMParser().parseFromString(
    film.parse?.text || '',
    'text/html',
  )
  const featured = new Map(characters.map(({ actor, name }) => [actor, name]))
  const matched = new Map()
  // An actor link only becomes a cast credit if it starts a role line.
  for (const item of document.querySelectorAll('li')) {
    const anchor = item.querySelector('a[href]')
    const title = anchor?.textContent.trim()
    if (
      !featured.has(title) ||
      !item.textContent.trim().startsWith(title + ' as ')
    )
      continue
    matched.set(title, wikiTitle(anchor.getAttribute('href')))
  }
  if (!matched.size)
    throw new Error(
      'The English film article returned no matching cast credits.',
    )
  return [...featured].map(([title, role]) => ({
    title,
    role,
    articleTitle: matched.get(title) ?? null,
  }))
}

export async function loadSoundtrack(signal) {
  const result = await wikiQuery(
    { action: 'parse', page: 'Mean Girls (2004 soundtrack)', prop: 'text' },
    signal,
  )
  const page = new DOMParser().parseFromString(result.parse.text, 'text/html')
  const table = [...page.querySelectorAll('table')].find((table) => {
    const headers = [...table.querySelectorAll('th')].map((th) =>
      th.textContent.trim(),
    )
    return ['Title', 'Artist(s)', 'Length'].every((header) =>
      headers.includes(header),
    )
  })
  const tracks = [...(table?.rows || [])].flatMap((row) => {
    const [number, title, , artist, length] = [...row.cells].map((cell) =>
      cell.textContent.trim(),
    )
    return /^\d+\.$/.test(number) && title && artist && length
      ? [{ number: parseInt(number, 10), title, artist, length }]
      : []
  })
  if (!tracks.length) throw new Error('Soundtrack listing unavailable.')
  return tracks
}

export async function loadSnapshot(key, signal) {
  const result = await getJson(
    '/media/wikimedia-snapshot.json',
    signal,
    snapshotFile,
  )
  const records = result[key]
  if (!Array.isArray(records) || !records.length)
    throw new Error('Snapshot unavailable.')
  return records
}

// Live requests and the local snapshot have independent failure states.
export async function loadArchive(key, characters, signal) {
  try {
    const liveSignal = AbortSignal.any([signal, AbortSignal.timeout(7500)])
    const records =
      key === 'cast'
        ? await loadActorCatalog(characters, liveSignal)
        : await loadSoundtrack(liveSignal)
    return { records, status: 'ready' }
  } catch (error) {
    if (signal.aborted) throw error
    try {
      const records = await loadSnapshot(
        key,
        AbortSignal.any([signal, AbortSignal.timeout(7500)]),
      )
      return { records, status: 'snapshot' }
    } catch (snapshotError) {
      if (signal.aborted) throw snapshotError
      return { records: [], status: 'error' }
    }
  }
}
