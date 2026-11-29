import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  spreads,
  resolvePage,
  spreadLink,
} from '../src/components/book/chapters.js'

const keyFor = (query) => spreads[resolvePage(new URLSearchParams(query)) - 1]
test('old page numbers, scene names and current links reach the correct leaves', () => {
  for (const [query, id] of [
    ['p=11', 'plastics'],
    ['p=12', 'aaron'],
    ['p=13', 'lunch-table'],
    ['p=18', 'contents'],
    ['p=10&scene=october-3', 'aaron'],
    ['chapter=cafeteria', 'lunch-table'],
  ])
    assert.equal(keyFor(query).id, id)
  assert.equal(keyFor('p=9').part, 0)
  for (const spread of spreads) {
    const query = spreadLink(spread.id, { part: spread.part }).split('?')[1]
    assert.deepEqual(keyFor(query), spread)
  }
})
test('both lunch sequences, costume annotations and upgraded seasonal frames are bundled', () => {
  const photos = JSON.parse(
    readFileSync(new URL('../src/data/film-manifest.json', import.meta.url)),
  )
  for (const sequence of ['lunch-invite', 'lunch-refusal'])
    for (let i = 1; i <= 6; i++) {
      const frame = photos[sequence + '/0' + i]
      assert.ok(frame.url && frame.alt && frame.variants.at(-1).width >= 1280)
    }
  for (const costume of [
    'arrival',
    'regina',
    'karen-mouse',
    'gretchen-costume',
  ]) {
    const targets = Object.values(photos['halloween/' + costume].hotspots)
    assert.ok(targets.length >= 2)
    assert.ok(
      targets.every(({ x, y }) => x >= 0 && x <= 100 && y >= 0 && y <= 100),
    )
  }
  for (const key of [
    'halloween/arrival',
    'halloween/regina',
    'halloween/cady',
    'winter/stage',
    'winter/close-up',
    'winter/audience',
  ])
    assert.ok(photos[key].variants.at(-1).width > 480, key)
})

test('winter opens on the performance and turns to the annotated costumes', () => {
  assert.equal(keyFor('p=7').id, 'winter-show')
  assert.equal(keyFor('chapter=winter-show&part=1').part, 0)
  assert.equal(keyFor('p=8').id, 'halloween')
  const photos = JSON.parse(
    readFileSync(new URL('../src/data/film-manifest.json', import.meta.url)),
  )
  assert.deepEqual(Object.keys(photos['winter/costumes'].hotspots).sort(), [
    'Gloves',
    'Hat',
    'Red skirt',
    'Trim',
  ])
})
