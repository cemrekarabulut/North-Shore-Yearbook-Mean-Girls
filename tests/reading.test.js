import assert from 'node:assert/strict'
import test from 'node:test'
import { filterCharacters, motionQuality } from '../src/utils/reading.js'
import { characters } from '../src/data/editorial.js'
import { profiles } from '../src/data/profiles.js'

test('all editorial characters remain browsable without archive credits', () => {
  assert.deepEqual(filterCharacters(characters, profiles, '', ''), characters)
  assert.deepEqual(
    filterCharacters(characters, profiles, ' REGINA ', 'The Plastics').map(
      (c) => c.id,
    ),
    ['regina-george'],
  )
})

test('motion defaults account for mobile, data saver, motion and hardware', () => {
  for (const device of [
    { small: true },
    { saveData: true },
    { reduced: true },
    { cores: 4 },
    { memory: 4 },
  ]) {
    assert.equal(motionQuality(null, device), 'lite')
    assert.equal(motionQuality('cinematic', device), 'cinematic')
  }
  assert.equal(motionQuality(null, {}), 'cinematic')
  assert.equal(motionQuality('lite', {}), 'lite')
})
