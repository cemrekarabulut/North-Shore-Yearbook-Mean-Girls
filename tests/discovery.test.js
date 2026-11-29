import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { auditFlags, occupiedRatio } from '../src/dev/layoutAudit.js'

test('layout occupancy clips and merges vertical content bands', () => {
  assert.equal(occupiedRatio([[-2,20],[15,40],[80,110]],100),60)
  assert.equal(occupiedRatio([],100),0)
  assert.deepEqual(auditFlags({ fill: 88, words: 36, overflow: true }), ['high fill', 'text dense', 'horizontal spill'])
  assert.deepEqual(auditFlags({ fill: 45, words: 35, overflow: false }), [])
})

import { profilePrints, relationshipLayout, cadyPrints } from '../src/data/profilePrints.js'
import { profiles } from '../src/data/profiles.js'
import { characters } from '../src/data/editorial.js'
import { chapters, resolvePage, spreads } from '../src/components/book/chapters.js'

test('every profile has three to five scene links using supplied film frames', () => {
  const manifest = JSON.parse(readFileSync('src/data/film-manifest.json'))
  assert.deepEqual(Object.keys(profilePrints).sort(), characters.map((p) => p.id).sort())
  assert.ok(cadyPrints.every(([, id]) => manifest[id]))
  for (const strips of Object.values(profilePrints)) {
    assert.ok(strips.length >= 3 && strips.length <= 5)
    assert.ok(strips.every(([chapter, , id]) => manifest[id] && chapters.some((entry) => entry.id === chapter)))
  }
})
test('relationship nodes stay separated and each editorial note is at most ten words', () => {
  assert.deepEqual(relationshipLayout(2), [{ x: 25, y: 48 }, { x: 75, y: 48 }])
  assert.equal(relationshipLayout(3)[1].x, 50)
  for (const { threads } of Object.values(profiles)) {
    assert.ok(threads.every(([id, , note]) => profiles[id] && note.split(/\s+/).length <= 10))
  }
})
test('credits close the book and both legacy map link formats resolve', () => {
  assert.equal(chapters.at(-1).id,'end-credits')
  for (const link of ['chapter=lunch-map','p=15','scene=lunch-map']) {
    assert.equal(spreads[resolvePage(new URLSearchParams(link))-1].id,'lunch-table')
  }
})
