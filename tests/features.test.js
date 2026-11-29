import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chapters, spreadLink } from '../src/components/book/chapters.js'
import { legacyFeatureLink, randomChapter, sections } from '../src/data/navigation.js'
import { soundPreference } from '../src/utils/preferences.js'
import { measureBundle, parseLighthouse, summarizeEvents } from '../scripts/screening-lib.mjs'

test('the menu covers each spread once and keeps legacy routes useful', () => {
  const ids = sections.flatMap(({ links }) => links.flatMap(({ chapter }) => chapter || []))
  assert.deepEqual(ids.sort(), chapters.map(({ id }) => id).sort())
  assert.equal(legacyFeatureLink('/features/screenplay'), spreadLink('contents'))
  assert.equal(legacyFeatureLink('/features/outtakes'), spreadLink('end-credits', { side: 'right' }))
  assert.notEqual(randomChapter('contents', () => 0), spreadLink('contents'))
})

test('saved style options migrate only explicit sound opt-in', () => {
  assert.equal(soundPreference({ sound: true, stickers: true, trails: true }), true)
  assert.equal(soundPreference({ sound: 'true' }), false)
  assert.equal(soundPreference(null), false)
})

test('test events are totalled per file and only top-level tests count', () => {
  const event = (type, name, nesting, file = '/x/a.test.js') => ({ type, data: { name, nesting, file, details: { duration_ms: 2 } } })
  const result = summarizeEvents([
    event('test:pass', 'one', 0),
    event('test:fail', 'two', 0),
    event('test:pass', 'inner', 1),
    event('test:pass', 'other', 0, '/x/b.test.js'),
    { type: 'test:start', data: {} },
  ])
  assert.equal(result.total, 3)
  assert.equal(result.passed, 2)
  assert.equal(result.failed, 1)
  assert.deepEqual(result.files.map((f) => f.file), ['a.test.js', 'b.test.js'])
  assert.deepEqual(result.files[0].failures, ['two'])
})

test('bundle sizes separate the first load from lazy chunks', () => {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'))
  mkdirSync(join(dist, 'assets'))
  writeFileSync(join(dist, 'index.html'), '<script type="module" src="/assets/index-a.js"></script><link rel="stylesheet" href="/assets/index-a.css"><link rel="modulepreload" href="/assets/vendor-b.js">')
  writeFileSync(join(dist, 'assets/index-a.js'), 'a'.repeat(4000))
  writeFileSync(join(dist, 'assets/vendor-b.js'), 'b'.repeat(2000))
  writeFileSync(join(dist, 'assets/PhotoGallery-c.js'), 'c'.repeat(9000))
  writeFileSync(join(dist, 'assets/index-a.css'), 'd'.repeat(1000))
  const bundle = measureBundle(dist)
  assert.equal(bundle.chunks, 3)
  assert.equal(bundle.initialJs.rawKb, 5.9)
  assert.equal(bundle.initialCss.rawKb, 1)
  assert.equal(bundle.allJs.rawKb, 14.6)
  assert.equal(bundle.largest[0].file, 'PhotoGallery-c.js')
  assert.equal(bundle.largest[0].initial, false)
})

test('Lighthouse JSON becomes whole-number scores, and junk becomes nothing', () => {
  const report = { categories: { performance: { score: 0.934 }, accessibility: { score: 1 }, seo: { score: null } }, requestedUrl: 'https://example.com/', configSettings: { formFactor: 'mobile' } }
  assert.deepEqual(parseLighthouse(report).scores, { performance: 93, accessibility: 100 })
  assert.equal(parseLighthouse({}), null)
  assert.equal(parseLighthouse({ categories: {} }), null)
})
