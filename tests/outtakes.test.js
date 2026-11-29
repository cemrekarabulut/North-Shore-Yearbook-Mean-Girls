import test from 'node:test'
import assert from 'node:assert/strict'
import {
  FAULT_MODES,
  SERVICES,
  clearFaults,
  clearLog,
  describeUrl,
  getSnapshot,
  recordCache,
  setFault,
  summarize,
  trackedFetch,
} from '../src/services/http.js'
import { loadArchive } from '../src/services/wikimedia.js'
import { evanston, loadForecast } from '../src/services/openMeteo.js'
import { createTmdbClient } from '../src/services/tmdb.js'
import { runProbe } from '../src/utils/probes.js'
import { sources } from '../src/data/sources.js'

// Every test starts with no outtakes rolling and an empty log.
function reset(t) {
  clearFaults()
  clearLog()
  t.after(() => clearFaults())
}

test('the request log keeps the host and path but never the query string', (t) => {
  reset(t)
  const url = 'https://api.themoviedb.org/3/movie/10625?api_key=SECRET&query=Izmir'
  assert.deepEqual(describeUrl(url), { host: 'api.themoviedb.org', path: '/3/movie/10625' })
  assert.deepEqual(describeUrl('/media/wikimedia-snapshot.json'), {
    host: '',
    path: '/media/wikimedia-snapshot.json',
  })
})

test('a normal call is logged with its status and timing', async (t) => {
  reset(t)
  t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: true }))
  await trackedFetch('wikimedia')('https://en.wikipedia.org/w/api.php?secret=1')
  const [entry] = getSnapshot().log
  assert.equal(entry.service, 'wikimedia')
  assert.equal(entry.outcome, 'ok')
  assert.equal(entry.status, 200)
  assert.equal(entry.path, '/w/api.php')
  assert.ok(!JSON.stringify(entry).includes('secret'))
})

test('each outtake mode fails the way its name says and never reaches the network', async (t) => {
  reset(t)
  const real = t.mock.method(globalThis, 'fetch', async () => Response.json({}))
  const send = trackedFetch('open-meteo')
  setFault('open-meteo', 'timeout')
  await assert.rejects(send('https://api.open-meteo.com/v1/forecast'), { name: 'TimeoutError' })
  setFault('open-meteo', 'offline')
  await assert.rejects(send('https://api.open-meteo.com/v1/forecast'), TypeError)
  setFault('open-meteo', 'rate-limit')
  const limited = await send('https://api.open-meteo.com/v1/forecast')
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('Retry-After'), '30')
  setFault('open-meteo', 'empty')
  assert.deepEqual(await (await send('https://api.open-meteo.com/v1/forecast')).json(), {})
  assert.equal(real.mock.callCount(), 0)
  assert.deepEqual(
    getSnapshot().log.map((entry) => entry.injected),
    ['timeout', 'offline', 'rate-limit', 'empty'],
  )
})

test('an outtake can be cancelled mid-flight like a real request', async (t) => {
  reset(t)
  setFault('wikimedia', 'timeout')
  const controller = new AbortController()
  const pending = trackedFetch('wikimedia')('https://en.wikipedia.org/w/api.php', {
    signal: controller.signal,
  })
  controller.abort()
  await assert.rejects(pending)
  assert.equal(getSnapshot().log.at(-1).outcome, 'aborted')
})

test('outtakes are scoped to one service and can be cleared together', (t) => {
  reset(t)
  setFault('tmdb', 'offline')
  setFault('open-meteo', 'offline')
  assert.deepEqual(Object.keys(getSnapshot().faults).sort(), ['open-meteo', 'tmdb'])
  setFault('tmdb', 'off')
  assert.deepEqual(Object.keys(getSnapshot().faults), ['open-meteo'])
  clearFaults()
  assert.deepEqual(getSnapshot().faults, {})
  assert.throws(() => setFault('nope', 'offline'), RangeError)
  assert.throws(() => setFault('tmdb', 'explode'), RangeError)
})

test('the log keeps only the newest 40 entries', (t) => {
  reset(t)
  for (let i = 0; i < 55; i++) recordCache('tmdb', '/3/movie/' + i)
  const { log } = getSnapshot()
  assert.equal(log.length, 40)
  assert.equal(log.at(-1).path, '/3/movie/54')
})

test('Wikipedia failures fall back to the snapshot under every outtake', async (t) => {
  reset(t)
  const rows = [{ number: 1, title: 'Song', artist: 'Artist', length: '3:00' }]
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === '/media/wikimedia-snapshot.json') return Response.json({ soundtrack: rows })
    throw new Error('the live service must not be called during an outtake')
  })
  for (const mode of ['timeout', 'rate-limit', 'empty', 'offline']) {
    setFault('wikimedia', mode)
    const result = await loadArchive('soundtrack', [], new AbortController().signal)
    assert.equal(result.status, 'snapshot', mode)
    assert.deepEqual(result.records, rows)
  }
  // The snapshot is local, so an outtake never touches it.
  assert.ok(getSnapshot().log.some((entry) => entry.service === 'snapshot' && entry.outcome === 'ok'))
})

test('weather requests fail under every outtake', async (t) => {
  reset(t)
  t.mock.method(globalThis, 'fetch', async () => Response.json({}))
  for (const mode of ['timeout', 'rate-limit', 'empty', 'offline']) {
    setFault('open-meteo', mode)
    await assert.rejects(loadForecast(evanston, new AbortController().signal), undefined, mode)
  }
})

test('TMDB reports a long rate limit and a missing key through the same wrapper', async (t) => {
  reset(t)
  setFault('tmdb', 'rate-limit')
  const client = createTmdbClient({
    token: 'token',
    fetcher: trackedFetch('tmdb'),
    storage: null,
    wait: async () => {},
  })
  await assert.rejects(client.load(), { status: 'rate-limited' })
  await assert.rejects(createTmdbClient({ storage: null }).load(), { status: 'missing-key' })
})

test('TMDB cache hits are reported so the log can label them', async (t) => {
  reset(t)
  const seen = []
  const movie = { id: 10625, genres: [], images: [], crew: [], configuration: { secure_base_url: 'https://x/' } }
  const entry = { timestamp: Date.now(), data: movie }
  const storage = {
    getItem: (key) =>
      key.endsWith('movie')
        ? JSON.stringify(entry)
        : JSON.stringify({ timestamp: Date.now(), data: { secure_base_url: 'https://x/', backdrop_sizes: [], poster_sizes: [] } }),
    setItem() {},
  }
  const client = createTmdbClient({ token: 't', storage, report: (...args) => seen.push(args) })
  assert.equal((await client.load()).status, 'ready')
  assert.deepEqual(seen, [['cache', 'movie/10625']])
})

test('probes report ready, snapshot and error states in plain terms', async (t) => {
  reset(t)
  const rows = [{ number: 1, title: 'Song', artist: 'Artist', length: '3:00' }]
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === '/media/wikimedia-snapshot.json') return Response.json({ soundtrack: rows })
    return new Response(null, { status: 503 })
  })
  const signal = new AbortController().signal
  assert.equal((await runProbe('wikimedia', { signal })).state, 'snapshot')
  assert.equal((await runProbe('open-meteo', { signal })).state, 'snapshot')
  const missing = Object.assign(new Error('x'), { status: 'missing-key' })
  const result = await runProbe('tmdb', { signal, tmdbLoad: async () => Promise.reject(missing) })
  assert.equal(result.state, 'error')
  assert.match(result.detail, /No TMDB key/)
  const live = await runProbe('tmdb', { signal, tmdbLoad: async () => ({ status: 'ready' }) })
  assert.equal(live.state, 'ready')
})

test('session stats separate network calls, failures and cache hits', (t) => {
  reset(t)
  const stats = summarize([
    { service: 'tmdb', outcome: 'ok', ms: 100 },
    { service: 'tmdb', outcome: 'timeout', ms: 300 },
    { service: 'tmdb', outcome: 'cache', ms: 0 },
  ])
  assert.deepEqual(stats.tmdb, { calls: 2, failures: 1, cached: 1, totalMs: 400, timed: 2, averageMs: 200 })
})

test('every documented outtake mode and service is real', () => {
  for (const source of sources) {
    assert.ok(SERVICES.includes(source.id), source.id)
    for (const mode of source.modes) assert.ok(FAULT_MODES.includes(mode), mode)
  }
  assert.deepEqual(sources.map((s) => s.id).sort(), [...SERVICES].sort())
})
