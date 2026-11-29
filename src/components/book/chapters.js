import { groups } from '../../data/groups.js'
// IDs belong to the story. Physical page numbers are derived from their order.
const originalChapters = [
  // Contents opens the book, so a reader can choose a chapter before the story starts.
  { id: 'contents', title: 'Contents', theme: 'index', leaves: 2 },
  ...groups.map((g) => ({
    id: g.id,
    title: g.title,
    theme: g.id,
    group: true,
    leaves: 2,
    media: [g.id + '/group', ...g.members.map(([slug]) => slug + '/portrait')],
    keywords:
      (g.id === 'aaron'
        ? 'October 3 calculus countdown '
        : g.id === 'plastics'
          ? 'Queen bee invitation '
          : '') +
      g.members.map(([slug]) => slug.replaceAll('-', ' ')).join(' '),
  })),
  {
    id: 'film-reel',
    title: 'The Film Reel',
    theme: 'cinema',
    leaves: 2,
    media: [],
    keywords: 'cinema gallery trailer director credits providers TMDB',
  },
  {
    id: 'winter-show',
    title: 'Winter Show',
    theme: 'winter',
    leaves: 2,
    media: [
      'winter/stage',
      'winter/close-up',
      'winter/audience',
      'winter/track-stops',
      'winter/cady-singing',
      'winter/audience-joins',
      'winter/costumes',
      'winter/gretchen-costume',
      'winter/karen-costume',
    ],
  },
  {
    id: 'halloween',
    title: 'Halloween',
    theme: 'night',
    leaves: 2,
    media: [
      'halloween/arrival',
      'halloween/regina',
      'halloween/cady',
      'halloween/party-wide',
      'halloween/karen-mouse',
      'halloween/gretchen-costume',
    ],
  },
  {
    id: 'passing-notes',
    title: 'Wear Pink',
    theme: 'pink',
    leaves: 2,
    media: ['pink/group', 'pink/first-wednesday'],
    keywords: 'Wednesday fitting room pink-o-meter',
  },
  {
    id: 'forecast',
    title: 'Karen’s Forecast',
    theme: 'sky',
    leaves: 2,
    media: ['lunch-invite/06'],
  },
  {
    id: 'lunch-table',
    title: 'The Lunch Table',
    theme: 'tray',
    leaves: 2,
    media: ['lunch-invite/01', 'lunch-refusal/01'],
    keywords: 'cafeteria map janis table seating invitation dress code you can’t sit with us',
  },
  {
    id: 'spring-fling',
    title: 'Spring Fling',
    theme: 'fling',
    leaves: 2,
    media: ['spring-fling/on-stage', 'spring-fling/crowd'],  },
  {
    id: 'rulebook',
    title: 'Lunch Table Trial',
    theme: 'rules',
    leaves: 2,
    media: [],
    keywords: 'plastics rulebook lunch table trial dress code pink wednesday friday',
  },
  {
    id: 'friendship',
    title: 'Friendship Threads',
    theme: 'threads',
    leaves: 2,
    media: [],
    keywords: 'relationship graph timeline allies crush enemies story',
  },
  { id: 'end-credits', title: 'End credits', theme: 'pocket', leaves: 2 },
  { id: 'back-pocket', title: 'Back Pocket', theme: 'pocket', leaves: 2 },
]

const flow = ["contents","plastics","art-freaks","faculty","george-house","aaron","the-guys","friendship","lunch-table","halloween","passing-notes","rulebook","forecast","winter-show","spring-fling","film-reel","back-pocket","end-credits"]
export const chapters = flow.map(id => originalChapters.find(c => c.id === id))

export const spreads = chapters.flatMap((chapter) =>
  Array.from({ length: chapter.leaves / 2 }, (_, part) => ({
    ...chapter,
    part,
  })),
)

const oldIds = {
  'queen-bee': 'plastics',
  'october-3': 'aaron',
  cafeteria: 'lunch-table',
  'lunch-map': 'lunch-table',
  wednesday: 'passing-notes',
  locations: 'film-reel',
}
// Numeric links in the first edition used two chapters that have since moved.
const oldPages = [
  '',
  'plastics',
  'art-freaks',
  'faculty',
  'george-house',
  'aaron',
  'the-guys',
  'winter-show',
  'halloween',
  'halloween',
  'passing-notes',
  'plastics',
  'aaron',
  'lunch-table',
  'rulebook',
  'lunch-map',
  'friendship',
  'back-pocket',
  'contents',
]
export function resolvePage(params) {
  const number = Number.parseInt(params.get('p'), 10) || 0
  const legacyScene = params.get('scene')
  const requested =
    params.get('chapter') ||
    (oldIds[legacyScene] && legacyScene) ||
    oldPages[Math.min(number, oldPages.length - 1)]
  const id = oldIds[requested] || requested
  const part = params.has('chapter')
    ? Number(params.get('part')) || 0
    : Number(number === 9 && id === 'halloween')
  const first = spreads.findIndex((s) => s.id === id)
  const match = spreads.findIndex((s) => s.id === id && s.part === part)
  return (match < 0 ? first : match) + 1
}
// Canonicalize retired Atlas URLs without changing older numeric links.
export function retiredAtlasLink(params) {
  const requested = params.get('chapter') || params.get('scene')
  return requested === 'locations' ? spreadLink(oldIds.locations) : null
}

export function spreadLink(id, options = {}) {
  if (id === 'lunch-map') return spreadLink('lunch-table', { view: 'map', ...options })
  const page = spreads.findIndex((spread) => spread.id === id) + 1
  return (
    '/?' + new URLSearchParams({ chapter: id, p: String(page), ...options })
  )
}

export const bookmarks = [
  ['Contents', spreadLink('contents')],
  ['Characters', '/characters'],
  ['Cast & Credits', '/credits'],
  ['Soundtrack', '/soundtrack'],
  ['Dictionary', '/glossary'],
  ['Full film reel', '/reel'],
  ...chapters
    .filter(
      (chapter) =>
        chapter.group ||
        [
          'winter-show',
          'halloween',
          'passing-notes',
          'forecast',
          'lunch-table',
          'spring-fling',
          'rulebook',
          'friendship',
          'back-pocket',
          'end-credits',
        ].includes(chapter.id),
    )
    .map((chapter) => [chapter.title, spreadLink(chapter.id)]),
  ['My notes', '/burn-book'],
  ['Search', '/search'],
]
