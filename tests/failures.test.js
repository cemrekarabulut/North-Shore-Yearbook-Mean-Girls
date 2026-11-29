import test from 'node:test'
import assert from 'node:assert/strict'
import { loadArchive } from '../src/services/wikimedia.js'
import {
  loadForecast,
  evanston,
  searchCities,
} from '../src/services/openMeteo.js'

test('unreachable Wikipedia falls back to the supplied snapshot', async (t) => {
  const cast = [{ title: 'Rachel McAdams', role: 'Regina George' }]
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === '/media/wikimedia-snapshot.json') return Response.json({ cast })
    throw new TypeError('offline')
  })
  assert.deepEqual(
    await loadArchive('cast', [], new AbortController().signal),
    { records: cast, status: 'snapshot' },
  )
})

test('two unavailable archives leave the editorial pages usable', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response(null, { status: 503 }),
  )
  assert.deepEqual(
    await loadArchive('soundtrack', [], new AbortController().signal),
    { records: [], status: 'error' },
  )
})

test('offline weather and city lookup report failure to their screens', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('offline')
  })
  const signal = new AbortController().signal
  await assert.rejects(loadForecast(evanston, signal))
  await assert.rejects(searchCities('Izmir', signal))
})
