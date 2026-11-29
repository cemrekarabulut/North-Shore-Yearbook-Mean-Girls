import test from 'node:test'
import assert from 'node:assert/strict'
import { characters } from '../src/data/editorial.js'
import { groups } from '../src/data/groups.js'
import { spreads } from '../src/components/book/chapters.js'
import {
  buildClassIndex,
  chapterPage,
  ticketAngle,
} from '../src/utils/contents.js'
import { randomEntry } from '../src/utils/glossary.js'
import { contrastRatio } from '../src/utils/design.js'

test('all characters appear once in alphabetical order with their actual spread page', () => {
  const index = buildClassIndex(characters, groups, spreads)
  const names = index.map(({ name }) => name)
  assert.equal(index.length, characters.length)
  assert.deepEqual(
    names,
    names.slice().sort((a, b) => a.localeCompare(b, 'en')),
  )
  for (const row of index) {
    assert.equal(row.page, chapterPage(spreads, row.chapter))
    assert.ok(
      groups
        .find(({ id }) => id === row.chapter)
        .members.some(([id]) => id === row.id),
    )
  }
})

test('ticket rotations are deterministic and stay within two degrees', () => {
  const angles = Array.from({ length: 45 }, (_, index) => ticketAngle(index))
  assert.ok(angles.every((angle) => Math.abs(angle) <= 2))
  assert.deepEqual(
    angles,
    angles.map((_, index) => ticketAngle(index)),
  )
  assert.ok(new Set(angles).size > 1)
})

test('random words cover both ends and return null for an empty list', () => {
  assert.equal(
    randomEntry(['alpha', 'beta'], () => 0),
    'alpha',
  )
  assert.equal(
    randomEntry(['alpha', 'beta'], () => 0.99),
    'beta',
  )
  assert.equal(
    randomEntry([], () => 0.6),
    null,
  )
})

test('new headline, ticket and dictionary colors meet 4.5:1 for text', () => {
  const pairs = [
    ['#fff7f4', '#a31c60'],
    ['#4f2339', '#fff3e9'],
    ['#76254c', '#fff7eb'],
    ['#fff4ea', '#7c2852'],
    ['#604755', '#ecd7dc'],
  ]
  for (const [ink, paper] of pairs) assert.ok(contrastRatio(ink, paper) >= 4.5)
})
