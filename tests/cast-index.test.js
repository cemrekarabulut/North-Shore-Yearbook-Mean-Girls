import test from 'node:test'
import assert from 'node:assert/strict'
import { buildCastIndex } from '../src/utils/castIndex.js'
const characters = [{ id: 'cady', actor: 'Lindsay Lohan', name: 'Cady Heron' }, { id: 'regina', actor: 'Rachel McAdams', name: 'Regina George' }]
test('archive credits determine credited profiles and preserve editorial IDs', () => {
  const credit = { title: 'Rachel McAdams', role: 'Regina George' }
  const result = buildCastIndex([credit, credit, { title: 'Unknown' }], characters)
  assert.deepEqual(result.credited, [{ ...characters[1], credit }])
  assert.deepEqual(result.editorial, [characters[0]])
})
test('unavailable archive preserves profiles without claiming they are API data', () => {
  assert.deepEqual(buildCastIndex([], characters), { credited: [], editorial: characters })
})
