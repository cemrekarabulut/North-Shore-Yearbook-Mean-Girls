// One entry per real film still, grouped by the character it illustrates.
const lunch = ['lunch-table', 'Lunch invitation', 'lunch-invite/02']
const hall = ['plastics', 'The Plastics', 'plastics/group']
const winter = ['winter-show', 'Winter Show', 'winter/stage']
const dance = ['winter-show', 'From the audience', 'winter/audience']
const date = ['aaron', 'October 3', 'aaron/group']
const map = ['lunch-table', 'Janis’s map', 'map/janis-tour', { view: 'map' }]
const house = ['george-house', 'The George House', 'george-house/group']
const staff = ['faculty', 'Faculty Lounge', 'faculty/group']
const math = ['the-guys', 'Mathletes', 'the-guys/group']
const friends = ['art-freaks', 'Janis & Damian', 'art-freaks/group']
const refusal = [
  'lunch-table',
  'The rules turn',
  'lunch-refusal/06',
  { side: 'right' },
]

export const profilePrints = {
  'regina-george': [
    hall,
    lunch,
    ['halloween', 'Halloween', 'halloween/regina'],
    refusal,
  ],
  'cady-heron': [date, map, ['halloween', 'Halloween', 'halloween/cady'], math],
  'karen-smith': [
    ['halloween', 'The mouse costume', 'halloween/karen-mouse'],
    [
      'passing-notes',
      'Wear Pink',
      'pink/group',
      { side: 'right', scene: 'wednesday' },
    ],
    winter,
  ],
  'gretchen-wieners': [
    ['halloween', 'Halloween', 'halloween/gretchen-costume'],
    winter,
    refusal,
  ],
  'sharon-norbury': [staff, date, math],
  'aaron-samuels': [
    date,
    ['halloween', 'Halloween', 'halloween/regina'],
    lunch,
  ],
  'janis-ian': [
    friends,
    map,
    ['lunch-table', 'At lunch', 'map/janis-damian', { view: 'map' }],
  ],
  'damian-leigh': [
    friends,
    ['lunch-table', 'At lunch', 'map/janis-damian'],
    winter,
  ],
  'kylie-george': [
    house,
    ['george-house', 'Kylie by the TV', 'kylie-george/portrait'],
    dance,
  ],
  jason: [['the-guys', 'Jason', 'jason/portrait'], lunch, hall],
  'june-george': [
    house,
    ['george-house', 'June George', 'june-george/portrait'],
    dance,
  ],
  'kevin-gnapoor': [
    math,
    ['the-guys', 'Kevin Gnapoor', 'kevin-gnapoor/portrait'],
    ['winter-show', 'Talent show', 'winter/stage'],
  ],
  'ron-duvall': [
    staff,
    ['faculty', 'Principal Duvall', 'ron-duvall/portrait'],
    winter,
  ],
}

export const cadyPrints = [
  ['New girl', 'map/janis-tour'],
  ['The Plastics', 'cady-heron/portrait'],
  ['Mathletes', 'the-guys/group'],
]

export function relationshipTone(label) {
  const text = label.toLowerCase()
  if (/crush|chemistry|exes|complicated/.test(text)) return 'crush'
  if (/rival|old wound|checked/.test(text)) return 'enemy'
  if (/frenemy|uneasy|distance/.test(text)) return 'fake'
  return 'ally'
}

// In SVG units. The outer portraits sit a little lower to form a shallow arc.
export function relationshipLayout(count) {
  return Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 0.5 : (index + 0.5) / count
    const x = 100 * t
    return { x, y: 42 + (12 * Math.abs(x - 50)) / 50 }
  })
}
