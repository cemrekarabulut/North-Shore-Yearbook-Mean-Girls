import { MOVIE_ID, normalizeMovie } from '../utils/tmdbMovie.js'
export * from '../utils/tmdbMovie.js'

const API = 'https://api.themoviedb.org/3/'
const DAY = 24 * 60 * 60 * 1000
const APPEND = 'credits,videos,images,watch/providers,release_dates'

function failure(status) {
  return Object.assign(new Error('Film Reel: ' + status), { status })
}

function pause(ms, signal) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    function cancel() {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      resolve()
    }, ms)
    signal.addEventListener('abort', cancel, { once: true })
  })
}

function browserStorage() {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

function usableCache(key, entry) {
  if (!Number.isFinite(entry?.timestamp)) return false
  const data = entry.data
  if (key === 'configuration') {
    return (
      data?.secure_base_url?.startsWith('https://') &&
      Array.isArray(data.backdrop_sizes) &&
      Array.isArray(data.poster_sizes)
    )
  }
  return (
    data?.id === MOVIE_ID &&
    Array.isArray(data.genres) &&
    Array.isArray(data.images) &&
    Array.isArray(data.crew) &&
    data.configuration?.secure_base_url?.startsWith('https://')
  )
}

// Inject the clock, storage and network for repeatable offline and retry tests.
export function createTmdbClient({
  token = '',
  apiKey = '',
  fetcher = globalThis.fetch,
  storage = browserStorage(),
  now = Date.now,
  wait = pause,
  // Optional hook so the app can log answers that never touch the network.
  report = () => {},
} = {}) {
  const memory = new Map()
  function read(key) {
    if (!memory.has(key)) {
      try {
        const cached = JSON.parse(
          storage?.getItem('ns-reel-v1-' + key) || 'null',
        )
        if (usableCache(key, cached)) memory.set(key, cached)
      } catch {
        /* Storage is optional. */
      }
    }
    return memory.get(key)
  }
  function save(key, data) {
    const entry = { timestamp: now(), data }
    memory.set(key, entry)
    try {
      storage?.setItem('ns-reel-v1-' + key, JSON.stringify(entry))
    } catch {
      /* Memory still works. */
    }
    return data
  }
  function fresh(entry) {
    return entry && now() >= entry.timestamp && now() - entry.timestamp < DAY
  }
  async function request(path, params, signal) {
    const url = new URL(path, API)
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
    const headers = { Accept: 'application/json' }
    if (token.trim()) headers.Authorization = 'Bearer ' + token.trim()
    else if (apiKey.trim()) url.searchParams.set('api_key', apiKey.trim())
    else throw failure('missing-key')

    for (let attempt = 0; attempt < 2; attempt++) {
      signal.throwIfAborted()
      let response
      try {
        response = await fetcher(url, {
          headers,
          signal: AbortSignal.any([signal, AbortSignal.timeout(8500)]),
        })
      } catch {
        signal.throwIfAborted()
        if (attempt === 1) throw failure('error')
        await wait(400, signal)
        continue
      }
      if (response.ok) return response.json()
      if (response.status === 401 || response.status === 403)
        throw failure('unauthorized')
      if (response.status !== 429) throw failure('error')
      const retryHeader = response.headers?.get('Retry-After') || ''
      const retrySeconds = /^\d+$/.test(retryHeader)
        ? Number(retryHeader)
        : (Date.parse(retryHeader) - now()) / 1000
      // Leave longer retry windows to the manual Retry control.
      if (attempt === 1 || retrySeconds > 3) throw failure('rate-limited')
      await wait(Math.max(400, retrySeconds * 1000 || 0), signal)
    }
  }
  async function load({
    signal = new AbortController().signal,
    force = false,
  } = {}) {
    signal.throwIfAborted()
    if (!token.trim() && !apiKey.trim()) throw failure('missing-key')
    const previous = read('movie')
    if (!force && fresh(previous)) {
      report('cache', 'movie/' + MOVIE_ID)
      return { status: 'ready', data: previous.data }
    }
    try {
      // Search once on first use. Every fresh movie response also checks the director and US release.
      if (!previous) {
        const found = await request(
          'search/movie',
          { query: 'Mean Girls', year: '2004' },
          signal,
        )
        if (
          !found.results?.some(
            (film) =>
              film.id === MOVIE_ID && film.original_title === 'Mean Girls',
          )
        ) {
          throw failure('error')
        }
      }
      let config = read('configuration')
      if (!fresh(config)) {
        const result = await request('configuration', {}, signal)
        if (
          !result.images?.secure_base_url ||
          !result.images.backdrop_sizes?.length
        )
          throw failure('error')
        save('configuration', result.images)
        config = read('configuration')
      }
      const raw = await request(
        'movie/' + MOVIE_ID,
        {
          append_to_response: APPEND,
          include_image_language: 'en,null',
          language: 'en-US',
        },
        signal,
      )
      signal.throwIfAborted()
      const data = normalizeMovie(
        raw,
        config.data,
        now(),
        previous?.data.images,
      )
      return { status: 'ready', data: save('movie', data) }
    } catch (error) {
      signal.throwIfAborted()
      if (
        previous &&
        error.status !== 'unauthorized' &&
        error.status !== 'rate-limited'
      ) {
        report('stale-cache', 'movie/' + MOVIE_ID)
        return { status: 'saved', data: previous.data }
      }
      throw error
    }
  }
  return { load }
}
