import test from 'node:test'
import assert from 'node:assert/strict'
import { characters } from '../src/data/editorial.js'
import {
  bookmarks,
  chapters,
  resolvePage,
  retiredAtlasLink,
  spreadLink,
  spreads,
} from '../src/components/book/chapters.js'
import {
  profileWorlds,
  spreadWorlds,
  worldProperties,
} from '../src/design/worlds.js'
import {
  bezierPoint,
  clamp,
  contrastRatio,
  dragOffset,
  paperAngle,
  seededRandom,
  snap,
} from '../src/utils/design.js'

test('every registered spread and all 13 profiles define the same design roles', () => {
  assert.deepEqual(
    Object.keys(spreadWorlds).sort(),
    chapters.map(({ id }) => id).sort(),
  )
  assert.deepEqual(
    Object.keys(profileWorlds).sort(),
    characters.map(({ id }) => id).sort(),
  )
  assert.equal(
    new Set(Object.values(profileWorlds).map(({ fonts }) => fonts.hand)).size,
    13,
  )
  for (const design of [
    ...Object.values(spreadWorlds),
    ...Object.values(profileWorlds),
  ]) {
    assert.ok(design.material && design.motif && design.motion)
    assert.deepEqual(Object.keys(design.fonts), [
      'display',
      'hand',
      'body',
      'fallback',
    ])
    const variables = worldProperties(design)
    for (const role of ['paper', 'ink', 'accent', 'accent-2', 'shade', 'pen']) {
      assert.match(variables['--' + role], /^#[\da-f]{6}$/i)
    }
    assert.ok(variables['--world-hand'].includes(design.fonts.hand))
  }
})

test('ink and pen meet 4.5:1 on each world’s base paper', () => {
  assert.equal(contrastRatio('#000000', '#ffffff'), 21)
  assert.equal(contrastRatio('#ffffff', '#ffffff'), 1)
  for (const registry of [spreadWorlds, profileWorlds]) {
    for (const [id, { palette }] of Object.entries(registry)) {
      for (const role of ['ink', 'pen']) {
        const ratio = contrastRatio(palette[role], palette.paper)
        assert.ok(
          ratio >= 4.5,
          id + ' ' + role + ' contrast is ' + ratio.toFixed(2),
        )
      }
    }
  }
})

test('ornament randomness is repeatable and paper rotations stay subtle', () => {
  const sample = (seed) => {
    const random = seededRandom(seed)
    return Array.from({ length: 8 }, () => random())
  }
  assert.deepEqual(sample(21), sample(21))
  assert.notDeepEqual(sample(21), sample(22))
  assert.ok(sample(21).every((value) => value >= 0 && value < 1))
  const angles = Array.from({ length: 40 }, (_, i) => paperAngle(i))
  assert.ok(angles.every((angle) => angle >= -3 && angle <= 3))
  assert.ok(new Set(angles).size > 10)
})

test('bezier motion reaches both endpoints and the expected midpoint', () => {
  const points = [
    { x: 0, y: 0 },
    { x: 0, y: 4 },
    { x: 4, y: 4 },
    { x: 4, y: 0 },
  ]
  assert.deepEqual(bezierPoint(...points, -1), points[0])
  assert.deepEqual(bezierPoint(...points, 2), points[3])
  assert.deepEqual(bezierPoint(...points, 0.5), { x: 2, y: 3 })
})

test('drag offsets retain the starting position, with predictable snap ties and bounds', () => {
  assert.deepEqual(
    dragOffset({ x: 5, y: -10 }, { x: 30, y: 30 }, { x: 32, y: 40 }),
    { x: 7, y: 0 },
  )
  assert.equal(clamp(-10, 0, 100), 0)
  assert.equal(clamp(120, 0, 100), 100)
  assert.equal(snap(6, [0, 10, 20]), 10)
  assert.equal(snap(5, [0, 10]), 0)
  assert.equal(snap(9, []), 9)
})

test('retired Atlas links reach the Film Reel without renumbering older bookmarks', () => {
  const filmReel = spreadLink('film-reel')
  for (const query of ['chapter=locations&p=16', 'scene=locations']) {
    const params = new URLSearchParams(query)
    assert.equal(retiredAtlasLink(params), filmReel)
    assert.equal(spreads[resolvePage(params) - 1].id, 'film-reel')
  }
  assert.equal(retiredAtlasLink(new URLSearchParams('p=16')), null)
  assert.equal(
    spreads[resolvePage(new URLSearchParams('p=16')) - 1].id,
    'friendship',
  )
  assert.ok(!chapters.some(({ id }) => id === 'locations'))
  assert.ok(!bookmarks.some(([, url]) => url.includes('chapter=locations')))
})
