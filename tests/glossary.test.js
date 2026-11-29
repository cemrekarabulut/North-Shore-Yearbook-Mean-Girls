import test from 'node:test'
import assert from 'node:assert/strict'
import { glossary, categories } from '../src/data/glossary.js'
import { chapters } from '../src/components/book/chapters.js'
import {
  filterGlossary,
  groupByLetter,
  wordOfTheDay,
} from '../src/utils/glossary.js'

test('dictionary cards link to real chapters', () => {
  const ids = new Set(glossary.map((entry) => entry.id))
  assert.equal(ids.size, glossary.length)
  assert.ok(glossary.length >= 24 && glossary.length <= 30)
  for (const entry of glossary) {
    assert.ok(categories.includes(entry.category))
    assert.ok(chapters.some((chapter) => chapter.id === entry.where))
    if (entry.quote) {
      assert.ok(entry.quote.text.split(/\s+/).length < 12)
      assert.ok(entry.quote.speaker && entry.quote.scene)
    }
  }
})

test('letter groups contain all cards exactly once', () => {
  const groups = groupByLetter(glossary)
  assert.equal([...groups.values()].flat().length, glossary.length)
  for (const [letter, entries] of groups) {
    assert.ok(entries.every((entry) => entry.term[0].toUpperCase() === letter))
  }
})

test('filters combine letter, category and definition search without changing story order', () => {
  const results = filterGlossary(glossary, {
    q: ' lunchROOM ',
    category: 'Places',
    letter: 'n',
  })
  assert.deepEqual(
    results.map((entry) => entry.id),
    ['north-shore'],
  )
  assert.deepEqual(filterGlossary(glossary, { sort: 'story' }), glossary)
  const sorted = filterGlossary(glossary, {}).map((entry) => entry.term)
  assert.deepEqual(
    sorted,
    [...sorted].sort((a, b) => a.localeCompare(b, 'en')),
  )
  assert.deepEqual(filterGlossary(glossary, { q: 'not-a-card' }), [])
})

test('daily word follows the supplied calendar day, including leap day', () => {
  const date = '2024-02-29'
  assert.equal(wordOfTheDay(date, glossary), wordOfTheDay(date, glossary))
  assert.notEqual(
    wordOfTheDay(date, glossary),
    wordOfTheDay('2024-03-01', glossary),
  )
  assert.equal(wordOfTheDay(date, []), null)
})
