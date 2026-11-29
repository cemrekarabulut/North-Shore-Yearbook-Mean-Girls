import test from 'node:test'
import assert from 'node:assert/strict'
import { frameStats, frameWindow } from '../src/utils/frameSamples.js'

test('frame window retains only the latest 120 samples and clears cleanly', () => {
  const window = frameWindow()
  for (let index = 1; index <= 122; index += 1) window.add(index)

  assert.equal(window.values().length, 120)
  assert.equal(Math.min(...window.values()), 3)
  assert.equal(Math.max(...window.values()), 122)
  window.clear()
  window.add(16)
  assert.deepEqual(window.values(), [16])
})

test('frame statistics report nearest-rank percentiles and only gaps over 33 ms', () => {
  const input = [50, 16, 16, 33]
  assert.deepEqual(frameStats(input), {
    samples: 4,
    fps: 4000 / 115,
    fpsAtP95: 20,
    p50: 16,
    p95: 50,
    over33: 1,
  })
  assert.deepEqual(input, [50, 16, 16, 33])
  assert.equal(frameStats([]).fpsAtP95, null)
})
