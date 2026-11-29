export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
export const wardrobe = [
  'Pink top',
  'Tank top',
  'Ponytail',
  'Sweatpants',
  'Jeans',
  'Track pants',
  'Plain outfit',
]
export const freshWeek = () => days.map(() => [])
export function planReducer(plan, { day, item, type }) {
  if (type === 'reset') return freshWeek()
  return plan.map((outfit, i) =>
    i !== day
      ? outfit
      : outfit.includes(item)
        ? outfit.filter((v) => v !== item)
        : [...outfit, item],
  )
}
export const rules = [
  {
    id: 'pink',
    source: 'film',
    text: 'Wear pink on Wednesday.',
    check: (week, d) => d === 2 && !week[d].includes('Pink top'),
  },
  {
    id: 'ponytail',
    source: 'film',
    text: 'Wear a ponytail only once in a school week.',
    check: (week, d) =>
      week[d].includes('Ponytail') &&
      week.slice(0, d).some((o) => o.includes('Ponytail')),
  },
  {
    id: 'tank',
    source: 'film',
    text: 'Leave a day between tank tops.',
    check: (week, d) =>
      d > 0 && week[d].includes('Tank top') && week[d - 1].includes('Tank top'),
  },
  {
    id: 'friday',
    source: 'film',
    text: 'Save jeans and track pants for Friday.',
    check: (week, d) =>
      d !== 4 && week[d].some((i) => i === 'Jeans' || i === 'Track pants'),
  },
]
export function evaluateWeek(week, checks = rules) {
  return week.flatMap((outfit, d) =>
    outfit.length
      ? checks
          .filter((rule) => rule.check(week, d))
          .map((rule) => ({ day: d, rule }))
      : [],
  )
}
// A comma-separated bit mask keeps shared plans short and validates external input.
export const encodeWeek = (week) =>
  week
    .map((o) =>
      wardrobe.reduce(
        (mask, item, i) => (o.includes(item) ? mask | (1 << i) : mask),
        0,
      ),
    )
    .join(',')
export function decodeWeek(value) {
  if (!/^(\d{1,3},){4}\d{1,3}$/.test(value || '')) return freshWeek()
  const masks = value.split(',').map(Number)
  return masks.some((v) => v >= 2 ** wardrobe.length)
    ? freshWeek()
    : masks.map((v) => wardrobe.filter((_, i) => v & (1 << i)))
}
