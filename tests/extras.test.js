import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate, initialCalc, limitLine } from '../src/utils/calculator.js'
import {
  isTyping,
  matchCode,
  newBuffer,
  navigationKind,
  burnRecord,
  restoreNote,
} from '../src/utils/extras.js'
import { annotations, voices } from '../src/data/annotations.js'
import { spreads } from '../src/components/book/chapters.js'
const run = (keys) => keys.reduce(calculate, initialCalc).display
test('calculator rounds decimal arithmetic, replaces operators and handles signed percentages', () => {
  assert.equal(run([...'0.1+0.2=']), '0.3')
  assert.equal(run([...'8+*2=']), '16')
  assert.equal(run(['8', '±', '/', '2', '=']), '-4')
  assert.equal(run([...'25%']), '0.25')
  assert.equal(run([...'9/0=']), limitLine)
  assert.equal(run([...'9/0=3+1=']), '4')
  assert.equal(run([...'.2.3', 'Backspace']), '0.2')
  assert.equal(run([...'1111111111111']), '111111111111')
})
test('undo restores relative order after further edits, insertions and other burns', () => {
  const rows = 'abcd'.split('').map((id) => ({ id, text: id }))
  const record = burnRecord(rows, 'b')
  const remaining = [
    { id: 'new' },
    rows[0],
    { ...rows[2], text: 'edited' },
    rows[3],
  ]
  const restored = restoreNote(remaining, record)
  assert.deepEqual(
    restored.map((n) => n.id),
    ['new', 'a', 'b', 'c', 'd'],
  )
  assert.equal(restored[3].text, 'edited')
  assert.equal(restoreNote(restored, record), restored)
})
test('word codes ignore case, expire on idle, and respect input and widget focus', () => {
  for (const code of ['fetch', 'oct3', 'burn', 'wednesday']) {
    let r = { buffer: newBuffer }
    for (const k of code.toUpperCase()) r = matchCode(r.buffer, k, 7)
    assert.equal(r.code, code)
  }
  assert.equal(
    matchCode({ text: 'fet', steps: 0, time: 0 }, 'c', 2100).buffer.text,
    'c',
  )
  assert.ok(isTyping({ isContentEditable: true }))
  assert.ok(isTyping({ closest: (selector) => selector.includes('textarea') }))
  assert.equal(isTyping({}), false)
})
test('intent distinguishes explicit turns from links even for adjacent destinations', () => {
  assert.equal(navigationKind(4, 6, false, 6), 'flip')
  assert.equal(navigationKind(4, 5, true, 5), 'flip')
  assert.equal(navigationKind(4, 6, false, null), 'cut')
  assert.equal(navigationKind(4, 18, false, null), 'cut')
  assert.equal(navigationKind(5, 5, true, null), 'none')
})
test('all spread parts have unique handwritten notes', () => {
  const seen = new Set()
  for (const { id, part } of spreads)
    for (const voice of voices) {
      const note = annotations[id + (part ? '/' + part : '')][voice]
      assert.ok(
        note.length && note.split(/\s+/).length <= 16 && !seen.has(note),
        note,
      )
      seen.add(note)
    }
  assert.equal(seen.size, spreads.length * voices.length)
})
