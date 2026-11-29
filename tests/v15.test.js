import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, spreadLink, resolvePage, spreads } from '../src/components/book/chapters.js'
test('Janis map old links open Lunch Table', () => {
  assert.ok(!chapters.some(c => c.id === 'lunch-map'))
  assert.ok(spreadLink('lunch-map').includes('view=map'))
  assert.equal(spreads[resolvePage(new URLSearchParams('chapter=lunch-map'))-1].id, 'lunch-table')
})
