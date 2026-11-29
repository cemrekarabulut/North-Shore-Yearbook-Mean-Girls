export const pageSize = 8

export function groupByLetter(entries) {
  const groups = new Map()
  for (const entry of entries) {
    const letter = entry.term[0].toUpperCase()
    if (!groups.has(letter)) groups.set(letter, [])
    groups.get(letter).push(entry)
  }
  return groups
}

export function filterGlossary(
  entries,
  { q = '', category = '', letter = '', sort = 'az' },
) {
  const needle = q.trim().toLowerCase()
  const selected = entries.filter(
    (entry) =>
      (!category || entry.category === category) &&
      (!letter || entry.term[0].toUpperCase() === letter.toUpperCase()) &&
      (entry.term + ' ' + entry.definition).toLowerCase().includes(needle),
  )
  return sort === 'story'
    ? selected
    : selected.sort((a, b) => a.term.localeCompare(b.term, 'en'))
}

// The calendar supplies a YYYY-MM-DD key. Counting UTC days avoids DST offsets.
export function wordOfTheDay(dateKey, entries) {
  if (!entries.length) return null
  const day = Math.floor(Date.parse(dateKey + 'T00:00:00Z') / 86400000)
  if (!Number.isFinite(day)) return null
  return entries[((day % entries.length) + entries.length) % entries.length]
}

export function randomEntry(entries, draw = Math.random) {
  return entries[Math.floor(draw() * entries.length)] ?? null
}
