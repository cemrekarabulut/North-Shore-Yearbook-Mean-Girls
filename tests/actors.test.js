import assert from 'node:assert/strict'
import test from 'node:test'
import {
  actorSlug,
  buildActorDirectory,
  normalizeActorPage,
  normalizeCommonsPhoto,
  verifyActor,
  wikiTitle,
} from '../src/utils/actors.js'
import { findActorArticle } from '../src/services/wikiActors.js'

const name = 'Jonathan Bennett'
const actor = {
  title: 'Jonathan Bennett (actor)',
  terms: { description: ['American actor'] },
  extract:
    'Jonathan Bennett is an American actor. He played Aaron Samuels in Mean Girls.',
  pageimage: 'Bennett.jpg',
}

test('actor slugs handle accents, stable collisions and repeated credits', () => {
  assert.equal(actorSlug('  Zoë Saldaña  '), 'zoe-saldana')
  const rows = ['José Pérez', 'Jose Perez', 'Jose Perez 2', 'José Pérez'].map(
    (actor, id) => ({ actor, id }),
  )
  const directory = buildActorDirectory(rows)
  assert.deepEqual(
    directory.map((entry) => entry.id),
    ['jose-perez', 'jose-perez-2', 'jose-perez-3'],
  )
  assert.equal(directory[2].roles.length, 2)
  assert.deepEqual(
    buildActorDirectory([...rows].reverse()).map((entry) => entry.id),
    directory.map((entry) => entry.id),
  )
})

test('only an eligible English article with the matching name can provide an extract', () => {
  assert.ok(verifyActor(actor, name))
  assert.ok(
    verifyActor({ title: name, extract: 'He appeared in Mean Girls.' }, name),
  )
  assert.ok(!verifyActor({ ...actor, title: 'Unrelated actor' }, name))
  assert.ok(
    !verifyActor({ title: name, description: 'British philosopher' }, name),
  )
  assert.ok(!verifyActor({ ...actor, pageprops: { disambiguation: '' } }, name))
  assert.ok(!verifyActor({ title: name, missing: true }, name))
  assert.ok(!verifyActor(null, name))
})

test('normalisation produces a safe Wikipedia URL and requires photo credit data', () => {
  assert.deepEqual(normalizeActorPage(actor, name), {
    title: actor.title,
    url: 'https://en.wikipedia.org/wiki/Jonathan_Bennett_(actor)',
    extract: actor.extract,
    photoFile: 'Bennett.jpg',
  })
  assert.equal(wikiTitle('./Jonathan_Bennett_(actor)'), actor.title)
  assert.equal(wikiTitle('https://example.com/wiki/Imposter'), null)
  assert.equal(normalizeCommonsPhoto({ thumburl: 'javascript:alert(1)' }), null)
  assert.equal(
    normalizeCommonsPhoto({
      thumburl: 'https://upload.wikimedia.org/a',
      descriptionurl: 'https://commons.wikimedia.org/wiki/File:A',
      thumbwidth: 480,
      thumbheight: 600,
      extmetadata: {
        Artist: { value: 'Photographer' },
        LicenseShortName: { value: 'CC BY-SA 4.0' },
        LicenseUrl: {
          value: 'https://creativecommons.org/licenses/by-sa/4.0/',
        },
      },
    }).author,
    'Photographer',
  )
})

test('search fixtures reject wrong results, preserve empty results and use trusted titles first', async () => {
  const signal = new AbortController().signal
  const calls = []
  const wrong = {
    title: 'Jonathan Bennett (philosopher)',
    description: 'British philosopher',
  }
  const wiki = async (params) => {
    calls.push(params)
    return params.list
      ? { query: { search: [wrong, actor] } }
      : { query: { pages: [wrong, actor] } }
  }
  assert.equal(
    (await findActorArticle(name, null, signal, wiki)).title,
    actor.title,
  )
  assert.equal(calls[0].srsearch, name + ' actor')
  calls.length = 0
  assert.equal(
    (await findActorArticle(name, actor.title, signal, wiki)).title,
    actor.title,
  )
  assert.equal(calls.length, 1)
  assert.equal(
    await findActorArticle(name, null, signal, async () => ({
      query: { search: [] },
    })),
    null,
  )
})

test('Commons thumbnails may use the current dedicated Wikimedia host', () => {
  const photo = normalizeCommonsPhoto({
    thumburl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/test.jpg?utm_source=commons.wikimedia.org',
    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
    thumbwidth: 400,
    thumbheight: 500,
    extmetadata: {
      Artist: { value: 'Photographer' },
      LicenseShortName: { value: 'CC BY 4.0' },
      LicenseUrl: { value: 'https://creativecommons.org/licenses/by/4.0/' },
    },
  })
  assert.equal(
    photo.src,
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/test.jpg',
  )
})
