import test from 'node:test'
import assert from 'node:assert/strict'
import { eggs, secretIds, typedCodes } from '../src/data/eggs.js'
import { chapters } from '../src/components/book/chapters.js'
import { markFound, migrateFound, secretCount } from '../src/utils/eggs.js'
import { matchCode, newBuffer } from '../src/utils/extras.js'

test('eight physical secrets resolve to real pages and typed aliases count once', () => {
  assert.equal(eggs.length, 8)
  assert.equal(new Set(eggs.map(({ spread }) => spread)).size, eggs.length)
  for (const egg of eggs) {
    assert.ok(
      egg.spread === 'cover' || chapters.some(({ id }) => id === egg.spread),
    )
    assert.ok(egg.label)
    if (egg.quote) assert.ok(egg.quote.split(/\s+/).length < 12)
  }
  assert.equal(secretIds.length, 10)
  for (const id of typedCodes) {
    let result = { buffer: newBuffer }
    for (const key of id.toUpperCase())
      result = matchCode(result.buffer, key, 1)
    assert.equal(result.code, id)
  }
})

test('saved duplicates, retired identifiers and invalid storage migrate safely', () => {
  assert.deepEqual(migrateFound({ invalid: true }), [])
  assert.deepEqual(
    migrateFound(['fetch', null, 'konami', 'fetch', 'post-credits']),
    ['fetch', 'post-credits'],
  )
  assert.equal(secretCount(['post-credits', 'fetch']), 1)
})

test('marking a secret is idempotent and leaves the input untouched', () => {
  const before = Object.freeze(['mouse'])
  const next = markFound(before, 'oct3')
  assert.deepEqual(next, ['mouse', 'oct3'])
  assert.equal(markFound(next, 'oct3'), next)
  assert.equal(markFound(next, 'invented'), next)
})
