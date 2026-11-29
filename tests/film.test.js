import test from 'node:test'
import assert from 'node:assert/strict'
import { findPrint, hotspotPoint, srcSet } from '../src/utils/film.js'
test('only credited available prints resolve, including character aliases', () => {
  const p = {
    credit: 'Supplied frame',
    variants: [{ width: 320, src: '/small.webp' }],
  }
  assert.equal(findPrint({}, 'plastics'), null)
  assert.equal(
    findPrint({ 'plastics/group': { ...p, credit: '' } }, 'plastics'),
    null,
  )
  assert.equal(
    findPrint({ 'regina-george/portrait': p }, 'character-regina-george'),
    p,
  )
  assert.equal(srcSet(p), '/small.webp 320w')
})
test('targets follow proportional image coordinates at any display width', () => {
  for (const w of [300, 900])
    assert.deepEqual(
      hotspotPoint(10 + w / 4, 20 + w / 4, {
        left: 10,
        top: 20,
        width: w,
        height: w / 2,
      }),
      { x: 25, y: 50 },
    )
  assert.equal(hotspotPoint(0, 0, { width: 0, height: 10 }), null)
})

test('each group and member has attributed, locally bundled photo variants', async () => {
  const { readFile, stat } = await import('node:fs/promises')
  const { groups } = await import('../src/data/groups.js')
  const manifest = JSON.parse(await readFile(new URL('../src/data/film-manifest.json', import.meta.url)))
  for (const group of groups) {
    for (const key of [group.id + '/group', ...group.members.map(([id]) => id + '/portrait')]) {
      const photo = findPrint(manifest, key)
      assert.ok(photo?.alt && photo?.url, key)
      for (const variant of photo.variants) {
        const file = new URL('../public' + variant.src, import.meta.url)
        assert.equal((await stat(file)).size, variant.bytes, key)
      }
    }
  }
})
