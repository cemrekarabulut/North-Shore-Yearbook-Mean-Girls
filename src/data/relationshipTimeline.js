// Positions are on a 300 × 250 drawing. Minutes are editorial approximations.
export const people = [
  ['cady', 'Cady', 'cady-heron', 150, 116],
  ['regina', 'Regina', 'regina-george', 150, 28],
  ['gretchen', 'Gretchen', 'gretchen-wieners', 252, 61],
  ['karen', 'Karen', 'karen-smith', 252, 157],
  ['aaron', 'Aaron', 'aaron-samuels', 149, 211],
  ['janis', 'Janis', 'janis-ian', 45, 163],
  ['damian', 'Damian', 'damian-leigh', 46, 58],
]
export const edgeTypes = {
  ally: ['#345f43', '+'],
  enemy: ['#a53349', '×'],
  fake: ['#795787', '🎭'],
  crush: ['#b92164', '♥'],
  neutral: ['#796f69', '·'],
}
const friends = [
  ['janis', 'damian', 'ally'],
  ['regina', 'gretchen', 'ally'],
  ['regina', 'karen', 'ally'],
]
const first = [
  ...friends,
  ['cady', 'janis', 'ally'],
  ['cady', 'damian', 'ally'],
]
const lunch = [...first, ['cady', 'regina', 'ally']]
const plan = [...first, ['cady', 'regina', 'fake'], ['cady', 'aaron', 'crush']]
export const beats = [
  [
    0,
    'New school',
    'Cady arrives without a lunch table of her own.',
    'Finding her way',
    friends,
  ],
  [
    6,
    'A hand-drawn map',
    'Janis and Damian give Cady her first foothold at North Shore.',
    'Janis & Damian',
    first,
  ],
  [
    12,
    'An invitation',
    'Regina makes room at the Plastics’ table. Janis wants to hear everything.',
    'Between tables',
    lunch,
  ],
  [
    17,
    'Wednesday in pink',
    'Cady borrows pink and begins learning the rules at lunch.',
    'Visiting the Plastics',
    lunch,
  ],
  [
    22,
    'Calculus class',
    'A question from Aaron gives Cady a reason to remember October 3.',
    'Between tables',
    [...lunch, ['cady', 'aaron', 'crush']],
  ],
  [
    31,
    'Halloween party',
    'Regina kisses Aaron. Cady goes back to the friends who know how she feels.',
    'Janis & Damian',
    [...first, ['cady', 'regina', 'enemy'], ['cady', 'aaron', 'crush']],
  ],
  [
    36,
    'The plan',
    'Cady returns to Regina’s circle while secretly working with Janis.',
    'Undercover',
    plan,
  ],
  [
    51,
    'Playing the part',
    'Gretchen begins confiding in Cady. Acting like a Plastic starts feeling natural.',
    'Inside the Plastics',
    [...plan, ['cady', 'gretchen', 'ally']],
  ],
  [
    67,
    'The house party',
    'Janis and Damian find themselves outside Cady’s new life.',
    'Leading the Plastics',
    [
      ...friends,
      ['cady', 'janis', 'enemy'],
      ['cady', 'damian', 'enemy'],
      ['cady', 'gretchen', 'ally'],
    ],
  ],
  [
    76,
    'Pages in the hallway',
    'The Burn Book pages reach the school. Old alliances stop offering shelter.',
    'On her own',
    [
      ['janis', 'damian', 'ally'],
      ['cady', 'regina', 'enemy'],
      ['cady', 'janis', 'enemy'],
    ],
  ],
  [
    90,
    'Spring Fling',
    'Cady shares the crown and makes room for friendships to change.',
    'Making amends',
    [
      ['janis', 'damian', 'ally'],
      ['cady', 'janis', 'ally'],
      ['cady', 'damian', 'ally'],
      ['cady', 'regina', 'neutral'],
      ['cady', 'aaron', 'crush'],
    ],
  ],
].map(([minute, title, summary, side, edges]) => ({
  minute,
  title,
  summary,
  side,
  edges,
}))
export function getRelationshipsAt(minute) {
  return beats.findLast((b) => b.minute <= minute) || beats[0]
}
export function position(person, index) {
  const [, , , x, y] = person
  return [x + Math.sin(index + x) * 5, y + Math.cos(index + y) * 5]
}
