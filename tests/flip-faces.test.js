import assert from 'node:assert/strict'
import test from 'node:test'
import { spreads } from '../src/components/book/chapters.js'
import { facesFor, flipZ } from '../src/utils/flipFaces.js'
import { readyWithin, turnPhase } from '../src/utils/flipReady.js'

test('adjacent turns follow the disjoint base and face model in both directions', () => {
  const identity = ({ spreadId, leafIndex }) => [spreadId, leafIndex]
  assert.deepEqual(flipZ, { base: 1, flipper: 3, shade: 4 })
  for (let i = 1; i < spreads.length; i++) {
    const previous = spreads[i - 1]
    const next = spreads[i]
    for (const result of [
      facesFor(previous, next, 'forward'),
      facesFor(next, previous, 'backward'),
    ]) {
      assert.deepEqual(result.base.map(identity), [
        [previous.id, 0],
        [next.id, 1],
      ])
      const layers = [...result.base, result.front, result.back]
      assert.equal(new Set(layers.map((layer) => layer.key)).size, 4)
      assert.ok(layers.every((layer) => layer.mode === 'still'))
    }
    assert.deepEqual(identity(facesFor(previous, next, 'forward').front), [
      previous.id,
      1,
    ])
    assert.deepEqual(identity(facesFor(next, previous, 'backward').front), [
      next.id,
      0,
    ])
  }
})

test('mobile, jumps, cover, and last spread use their explicit leaf indices', () => {
  for (const spread of spreads) {
    for (const fromLeaf of [0, 1]) {
      const faces = facesFor(
        spread,
        spread,
        fromLeaf ? 'backward' : 'forward',
        { single: true, fromLeaf, toLeaf: 1 - fromLeaf },
      )
      assert.deepEqual(faces.base, [])
      assert.equal(faces.front.leafIndex, fromLeaf)
      assert.equal(faces.back.leafIndex, 1 - fromLeaf)
    }
  }
  const jump = facesFor(spreads[0], spreads.at(-1), 'jump')
  assert.equal(jump.back, null)
  assert.deepEqual(
    jump.base.map((leaf) => leaf.leafIndex),
    [0, 1],
  )
  assert.equal(facesFor(null, spreads[0], 'forward').front, null)
  assert.deepEqual(facesFor(spreads.at(-1), null, 'forward').base, [])
})

test('readiness changes to fade at its deadline or on a resource error', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  assert.equal(await readyWithin(Promise.resolve()), true)
  assert.equal(
    await readyWithin(Promise.reject(new Error('font failed'))),
    false,
  )
  const pending = readyWithin(new Promise(() => {}))
  t.mock.timers.tick(350)
  assert.equal(await pending, false)
})

test('a turn skips neither its prep paint nor its commit', () => {
  assert.equal(turnPhase('loading', 'painted'), 'loading')
  assert.equal(turnPhase('loading', 'prepared'), 'prep')
  assert.equal(turnPhase('prep', 'ended'), 'prep')
  assert.equal(turnPhase('prep', 'painted'), 'run')
  assert.equal(turnPhase('run', 'ended'), 'commit')
})
