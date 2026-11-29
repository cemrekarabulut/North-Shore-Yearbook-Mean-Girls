import { annotations } from '../../data/annotations'
const chapterHand = {
  plastics: 'regina',
  'george-house': 'regina',
  'lunch-table': 'regina',
  rulebook: 'regina',
  'spring-fling': 'regina',
  'art-freaks': 'janis',
  'lunch-map': 'janis',
  friendship: 'janis',
  'back-pocket': 'janis',
  forecast: 'karen',
  'passing-notes': 'karen',
  halloween: 'karen',
  'halloween/1': 'karen',
  faculty: 'gretchen',
  'the-guys': 'gretchen',
  'winter-show': 'gretchen',
  'winter-show/1': 'gretchen',
  'film-reel': 'gretchen',
  aaron: 'gretchen',
  contents: 'gretchen',
}
export function MarginNote({ chapter }) {
  const voice = chapterHand[chapter] || 'regina'
  const note = annotations[chapter]?.[voice]
  return note && (
    <aside className="margin-ink" data-pen={voice} aria-label={voice + ' margin note'}>
      <b>{voice}:</b>{' '}{note}
    </aside>
  )
}

export function BookTitle({ as: Heading = 'h1', children }) {
  return <Heading className="printed-title">{children}</Heading>
}
