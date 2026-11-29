import test from 'node:test'
import assert from 'node:assert/strict'
import {
  daysUntilNextOct3,
  getCalendarMode,
  demoDate,
  dateKey,
} from '../src/utils/calendar.js'
import {
  decodeWeek,
  encodeWeek,
  evaluateWeek,
  freshWeek,
  planReducer,
} from '../src/data/outfitRules.js'
import {
  getRelationshipsAt,
  beats,
  people,
  edgeTypes,
} from '../src/data/relationshipTimeline.js'
test('calendar boundaries and precedence', () => {
  for (const [date, count] of [
    ['2026-11-22', 315],
    ['2026-10-02', 1],
    ['2026-10-03', 0],
    ['2026-10-04', 364],
    ['2028-02-29', 217],
  ]) {
    assert.equal(daysUntilNextOct3(new Date(date + 'T23:58:00')), count)
  }
  assert.equal(getCalendarMode(new Date(2029, 9, 3)), 'october3')
  assert.equal(getCalendarMode(new Date(2026, 10, 25)), 'wednesday')
  assert.equal(getCalendarMode(new Date(2026, 10, 22)), 'normal')
  assert.equal(demoDate('2026-02-30', new Date()), null)
  assert.equal(dateKey(demoDate('oct3', new Date(2026, 6, 1))), '2026-10-03')
})
test('wardrobe rules identify the offending day and survive a share round trip', () => {
  const week = [
    ['Tank top', 'Ponytail'],
    ['Tank top', 'Jeans'],
    ['Ponytail'],
    ['Track pants'],
    ['Plain outfit'],
  ]
  assert.deepEqual(
    evaluateWeek(week).map((v) => [v.day, v.rule.id]),
    [
      [1, 'tank'],
      [1, 'friday'],
      [2, 'pink'],
      [2, 'ponytail'],
      [3, 'friday'],
    ],
  )
  assert.deepEqual(
    decodeWeek(encodeWeek(week)),
    week.map((o) => decodeWeek(encodeWeek([o, [], [], [], []]))[0]),
  )
  assert.deepEqual(decodeWeek('128,0,0,0,0'), freshWeek())
  assert.equal(
    evaluateWeek([
      ['Plain outfit'],
      ['Tank top'],
      ['Pink top'],
      ['Ponytail'],
      ['Jeans'],
    ]).length,
    0,
  )
  const old = freshWeek(),
    next = planReducer(old, { day: 2, item: 'Pink top' })
  assert.deepEqual(old[2], [])
  assert.deepEqual(next[2], ['Pink top'])
})
test('story graph uses known characters and stable beat boundaries', () => {
  const ids = new Set(people.map((p) => p[0]))
  for (const beat of beats) {
    assert.equal(getRelationshipsAt(beat.minute), beat)
    for (const [a, b, t] of beat.edges)
      assert.ok(ids.has(a) && ids.has(b) && edgeTypes[t])
  }
  assert.equal(getRelationshipsAt(97), beats.at(-1))
})
