import assert from 'node:assert/strict'
import test from 'node:test'
import { spreads } from '../src/components/book/chapters.js'
import { facesFor } from '../src/utils/flipFaces.js'
import { stillLeafContent } from '../src/data/stillLeaves.js'

test('all adjacent desktop spreads select the correct forward and backward faces', () => {
  for (let i = 1; i < spreads.length; i++) {
    const left = spreads[i - 1]
    const right = spreads[i]
    for (const [from, to, direction, stationary, front, back] of [
      [left, right, 'forward', 0, 1, 0],
      [right, left, 'backward', 1, 0, 1],
    ]) {
      const paper = facesFor(from, to, direction)
      assert.deepEqual(
        [
          paper.stationary.leafIndex,
          paper.front.leafIndex,
          paper.back.leafIndex,
        ],
        [stationary, front, back],
      )
      assert.equal(paper.front.spreadId, from.id)
      assert.equal(paper.back.spreadId, to.id)
      assert.notEqual(paper.stationary.key, paper.front.key)
      assert.deepEqual(
        paper.under.map((face) => face.leafIndex),
        [0, 1],
      )
    }
  }
})

test('mobile turns within a spread preserve distinct leaf identity in both directions', () => {
  for (const spread of spreads) {
    for (const fromLeaf of [0, 1]) {
      const faces = facesFor(
        spread,
        spread,
        fromLeaf ? 'backward' : 'forward',
        { single: true, fromLeaf, toLeaf: 1 - fromLeaf },
      )
      assert.equal(faces.stationary, null)
      assert.notEqual(faces.front.key, faces.back.key)
      assert.equal(faces.under[0].key, faces.back.key)
    }
  }
})

test('jumps, cover and last spread never fabricate a turning face', () => {
  assert.equal(facesFor(null, spreads[0], 'forward').front, null)
  const jump = facesFor(spreads[0], spreads.at(-1), 'jump')
  assert.equal(jump.back, null)
  assert.deepEqual(
    jump.under.map((face) => [face.spreadId, face.leafIndex]),
    [
      ['end-credits', 0],
      ['end-credits', 1],
    ],
  )
  assert.deepEqual(facesFor(spreads.at(-1), null, 'forward').under, [])
})

test('every spread has two distinguishable paper-preview headings', () => {
  for (const spread of spreads) {
    assert.notEqual(
      stillLeafContent(spread, 0).title,
      stillLeafContent(spread, 1).title,
      spread.id,
    )
  }
})
