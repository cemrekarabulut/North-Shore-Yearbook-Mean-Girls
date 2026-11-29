export function dateKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((v, i) => (i ? String(v).padStart(2, '0') : v))
    .join('-')
}
export function daysUntilNextOct3(date) {
  const y = date.getFullYear(),
    m = date.getMonth(),
    d = date.getDate()
  const targetYear = y + Number(m > 9 || (m === 9 && d > 3))
  return (Date.UTC(targetYear, 9, 3) - Date.UTC(y, m, d)) / 86400000
}
export function getCalendarMode(date) {
  if (!daysUntilNextOct3(date)) return 'october3'
  return date.getDay() === 3 ? 'wednesday' : 'normal'
}
export function demoDate(value, today) {
  if (value === 'oct3') return new Date(today.getFullYear(), 9, 3, 12)
  if (value === 'wednesday') {
    const date = new Date(today)
    date.setDate(date.getDate() + ((3 - date.getDay() + 7) % 7))
    if (!daysUntilNextOct3(date)) date.setDate(date.getDate() + 7)
    return date
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null
  const date = new Date(value + 'T12:00:00')
  return dateKey(date) === value ? date : null
}
