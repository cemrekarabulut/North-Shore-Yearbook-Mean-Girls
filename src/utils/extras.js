import { typedCodes } from '../data/eggs.js'

export const newBuffer = { text: '', time: 0 }
export function isTyping(target) {
  return !!(
    target?.isContentEditable ||
    target?.closest?.(
      'input,textarea,select,dialog,[data-local-keys],[contenteditable="true"]',
    )
  )
}
export function matchCode(previous, raw, now) {
  const key = raw.toLowerCase()
  const old = now - previous.time > 2000 ? newBuffer : previous
  const text = /^[a-z0-9]$/.test(key) ? (old.text + key).slice(-9) : ''
  const code = typedCodes.find((word) => text.endsWith(word))
  return { buffer: code ? newBuffer : { text, time: now }, code }
}
export function navigationKind(from, to, single, intended) {
  if (to < 2 || from === to) return 'none'
  return intended === to && Math.abs(to - from) === (single ? 1 : 2)
    ? 'flip'
    : 'cut'
}
export function burnRecord(notes, id) {
  const note = notes.find((n) => n.id === id)
  return note && { note, order: notes.map((n) => n.id) }
}
export function restoreNote(notes, { note, order }) {
  if (notes.some((n) => n.id === note.id)) return notes
  const after = order.slice(order.indexOf(note.id) + 1)
  const i = notes.findIndex((n) => after.includes(n.id))
  return [
    ...notes.slice(0, i < 0 ? notes.length : i),
    note,
    ...(i < 0 ? [] : notes.slice(i)),
  ]
}
