import { trackedFetch } from './http.js'

const endpoint = 'https://en.wikipedia.org/w/api.php'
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

export async function wikiQuery(params, signal) {
  const search = new URLSearchParams({
    format: 'json',
    formatversion: '2',
    origin: '*',
    ...params,
  })
  return getJson(`${endpoint}?${search}`, signal)
}

// The French distribution section includes supporting roles such as Kylie.
// Only plain text from a detached document enters React.
function readCredits(markup) {
  const document = new DOMParser().parseFromString(markup, 'text/html')
  return [...document.querySelectorAll('li')].flatMap((item) => {
    const credit = item.cloneNode(true)
    credit.querySelectorAll('small, ul').forEach((element) => element.remove())
    const [name, role] = credit.textContent.replaceAll('(en)', '').split(':')
    return name && role ? [{ title: name.trim(), role: role.trim() }] : []
  })
}

export async function loadActorCatalog(characters, signal) {
  const params = new URLSearchParams({
    action: 'parse',
    page: 'Lolita malgré moi',
    section: '3',
    prop: 'text',
    format: 'json',
    formatversion: '2',
    origin: '*',
  })
  const distribution = await getJson(
    'https://fr.wikipedia.org/w/api.php?' + params,
    signal,
  )
  const featured = new Set(characters.map((character) => character.actor))
  const credits = readCredits(distribution.parse?.text || '').filter((credit) =>
    featured.has(credit.title),
  )
  if (!credits.length) throw new Error('No film credits were returned.')

  return credits.map((credit) => ({
    ...credit,
    url: 'https://fr.wikipedia.org/wiki/Lolita_malgr%C3%A9_moi#Distribution',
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
