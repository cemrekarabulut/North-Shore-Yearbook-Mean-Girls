import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MOVIE_ID,
  buildImageUrl,
  createTmdbClient,
  formatRuntime,
  groupProviders,
  imageSrcSet,
  normalizeMovie,
  pickBackdrops,
  pickCrew,
  sortImages,
} from '../src/services/tmdb.js'

const config = {
  secure_base_url: 'https://image.tmdb.org/t/p/',
  backdrop_sizes: ['w300', 'w780', 'w1280', 'original'],
  poster_sizes: ['w342', 'w780', 'original'],
  logo_sizes: ['w45', 'original'],
}
const images = {
  backdrops: [
    {
      file_path: '/wide.jpg',
      width: 1920,
      height: 1080,
      iso_639_1: null,
      vote_average: 7,
      vote_count: 2,
    },
    {
      file_path: '/text.jpg',
      width: 2000,
      height: 1000,
      iso_639_1: 'en',
      vote_average: 9,
    },
    { file_path: '/small.jpg', width: 640, height: 360, vote_average: 3 },
  ],
  posters: [
    { file_path: '/poster.jpg', width: 1000, height: 1500, vote_average: 7 },
  ],
}
const crew = [
  { name: 'Mark Waters', job: 'Director' },
  { name: 'Tina Fey', job: 'Writer' },
  { name: 'Tina Fey', job: 'Screenplay' },
  { name: 'Lorne Michaels', job: 'Producer' },
  { name: 'Rolfe Kent', job: 'Original Music Composer' },
  { name: 'Other person', job: 'Editor' },
]
const raw = {
  id: MOVIE_ID,
  original_title: 'Mean Girls',
  release_date: '2004-04-30',
  runtime: 97,
  genres: [{ name: 'Comedy' }],
  credits: { crew },
  images,
  release_dates: {
    results: [
      {
        iso_3166_1: 'US',
        release_dates: [
          {
            type: 3,
            release_date: '2004-04-30T00:00:00.000Z',
            certification: 'PG-13',
          },
        ],
      },
    ],
  },
  videos: {
    results: [
      { key: 'abcdefghijk', site: 'YouTube', type: 'Clip' },
      { key: '01234567890', site: 'YouTube', type: 'Teaser', official: true },
      { key: 'aaaaaaaaaaa', site: 'YouTube', type: 'Trailer', official: true },
    ],
  },
}

test('movie model checks the film and formats the ticket, crew and trailer', () => {
  assert.deepEqual(
    pickCrew(crew).map((c) => c.role),
    ['Director', 'Writer', 'Producer', 'Composer'],
  )
  assert.equal(formatRuntime(97), '1h 37m')
  assert.equal(formatRuntime(60), '1h')
  assert.equal(formatRuntime(33), '33m')
  assert.equal(formatRuntime(null), 'Runtime unavailable')
  const movie = normalizeMovie(raw, config, 20)
  assert.equal(movie.certification, 'PG-13')
  assert.equal(movie.trailer.key, 'aaaaaaaaaaa')
  assert.deepEqual(movie.genres, ['Comedy'])
  for (const invalid of [
    { id: 0 },
    { runtime: 112 },
    { credits: { crew: [] } },
    { release_date: '2024-01-12', release_dates: {} },
  ]) {
    assert.throws(() => normalizeMovie({ ...raw, ...invalid }, config, 20))
  }
})

test('configured URLs and responsive descriptors respect image type and original width', () => {
  assert.equal(
    buildImageUrl(config, '/wide.jpg', 'w300'),
    config.secure_base_url + 'w300/wide.jpg',
  )
  assert.equal(
    buildImageUrl(config, '/poster.jpg', 'w300', 'poster'),
    config.secure_base_url + 'w342/poster.jpg',
  )
  assert.equal(buildImageUrl(config, '//host/file.jpg'), '')
  assert.equal(buildImageUrl(null, '/wide.jpg'), '')
  const poster = normalizeMovie(raw, config, 20).images[0]
  assert.match(imageSrcSet(config, poster), /original\/poster.jpg 1000w$/)
  assert.doesNotMatch(imageSrcSet(config, poster), /1280w/)
})

test('backdrops filter by resolution and language, and first discovery survives refresh', () => {
  const movie = normalizeMovie(raw, config, 10)
  const reviewed = normalizeMovie(
    raw,
    config,
    20,
    movie.images.filter((i) => i.path !== '/wide.jpg'),
  )
  assert.deepEqual(
    pickBackdrops(reviewed.images).map((i) => i.path),
    ['/wide.jpg'],
  )
  assert.equal(sortImages(reviewed.images, 'newest')[0].path, '/wide.jpg')
  assert.equal(sortImages(reviewed.images, 'best')[0].path, '/text.jpg')
  assert.equal(reviewed.images[0].path, '/poster.jpg')
})

test('regional provider lists combine free and subscription services, removing duplicates', () => {
  const p = {
    provider_id: 1,
    provider_name: 'Provider',
    logo_path: '/logo.jpg',
  }
  const results = {
    TR: {
      flatrate: [p],
      ads: [p],
      buy: [p],
      link: 'https://www.themoviedb.org/movie/10625/watch',
    },
  }
  const tr = groupProviders(results, 'TR')
  assert.equal(tr.stream.length, 1)
  assert.equal(tr.buy[0].logoPath, '/logo.jpg')
  assert.deepEqual(tr.rent, [])
  assert.deepEqual(groupProviders(results, 'GB').stream, [])
})

const success = (data) => Response.json(data)
function fixture(overrides = {}) {
  const store = new Map()
  const calls = [],
    waits = []
  const storage = {
    getItem: (k) => store.get(k),
    setItem: (k, v) => store.set(k, v),
  }
  const options = {
    token: 'test-only',
    storage,
    wait: async (n) => {
      waits.push(n)
    },
    fetcher: async (url, opts) => {
      calls.push({ url, opts })
      if (url.pathname.endsWith('/configuration'))
        return success({ images: config })
      if (url.pathname.endsWith('/search/movie'))
        return success({ results: [raw] })
      return success(raw)
    },
    ...overrides,
  }
  return { client: createTmdbClient(options), options, calls, waits }
}

test('search verifies the matching ID; details use one appended request and bearer auth', async () => {
  const { client, calls } = fixture()
  const { status, data } = await client.load()
  assert.equal(status, 'ready')
  assert.equal(data.id, MOVIE_ID)
  assert.equal(calls.length, 3)
  assert.equal(calls[0].url.searchParams.get('year'), '2004')
  assert.equal(calls[0].url.searchParams.get('query'), 'Mean Girls')
  assert.equal(
    calls[2].url.searchParams.get('include_image_language'),
    'en,null',
  )
  assert.equal(
    calls[2].url.searchParams.get('append_to_response'),
    'credits,videos,images,watch/providers,release_dates',
  )
  assert.ok(
    calls.every(
      ({ opts }) =>
        opts.headers.Authorization === 'Bearer test-only' &&
        opts.signal instanceof AbortSignal,
    ),
  )
  await client.load()
  await client.load({ force: true })
  assert.equal(calls.length, 4)
})

test('v3 key is used only when no read token is supplied; missing auth makes no request', async () => {
  const legacy = fixture({ token: '', apiKey: 'test-query-key' })
  await legacy.client.load()
  assert.equal(
    legacy.calls[0].url.searchParams.get('api_key'),
    'test-query-key',
  )
  assert.equal(legacy.calls[0].opts.headers.Authorization, undefined)
  const missing = fixture({ token: '', apiKey: '' })
  await assert.rejects(missing.client.load(), { status: 'missing-key' })
  assert.equal(missing.calls.length, 0)
})

test('401 is immediate, 429 retries once, a long Retry-After defers to the user', async () => {
  for (const [code, retryAfter, expected, num] of [
    [401, '0', 'unauthorized', 1],
    [429, '1', 'rate-limited', 2],
    [429, '12', 'rate-limited', 1],
  ]) {
    let calls = 0
    const f = fixture({
      fetcher: async () => {
        calls++
        return new Response('', {
          status: code,
          headers: { 'Retry-After': retryAfter },
        })
      },
    })
    await assert.rejects(f.client.load(), { status: expected })
    assert.equal(calls, num)
    if (num === 2) assert.deepEqual(f.waits, [1000])
  }
})

test('network failures retry once, fresh persisted data skips fetch, stale offline data is labelled', async () => {
  let clock = 100
  const f = fixture({ now: () => clock })
  await f.client.load()
  let calls = 0
  const offline = createTmdbClient({
    ...f.options,
    fetcher: async () => {
      calls++
      throw TypeError('Device offline')
    },
  })
  assert.equal((await offline.load()).status, 'ready')
  assert.equal(calls, 0)
  clock += 24 * 60 * 60 * 1000
  const stale = await offline.load()
  assert.equal(stale.status, 'saved')
  assert.equal(stale.data.id, MOVIE_ID)
  assert.equal(calls, 2)
  const empty = createTmdbClient({
    ...f.options,
    storage: null,
    fetcher: async () => {
      throw TypeError('Offline')
    },
  })
  await assert.rejects(empty.load(), { status: 'error' })
})

test('aborting an in-flight request stops retry and propagation', async () => {
  const controller = new AbortController()
  const f = fixture({
    fetcher: async () => {
      controller.abort()
      throw controller.signal.reason
    },
  })
  await assert.rejects(f.client.load({ signal: controller.signal }), {
    name: 'AbortError',
  })
  assert.equal(f.waits.length, 0)
})

test('a recovered 429 can finish the reel, and a malformed saved object is ignored', async () => {
  const f = fixture()
  f.options.storage.setItem(
    'ns-reel-v1-movie',
    JSON.stringify({ timestamp: Date.now(), data: { id: MOVIE_ID } }),
  )
  let limited = true
  const retrying = createTmdbClient({
    ...f.options,
    fetcher: (url, options) => {
      if (limited) {
        limited = false
        return Promise.resolve(new Response('', { status: 429 }))
      }
      return f.options.fetcher(url, options)
    },
  })
  assert.equal((await retrying.load()).data.title, 'Mean Girls')
  assert.deepEqual(f.waits, [400])
})
