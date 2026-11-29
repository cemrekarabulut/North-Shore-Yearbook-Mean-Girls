import { useStill } from '../book/stillMode'
import { LeafFrame } from '../book/LeafFrame'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { BookTitle } from '../extras/Title'
import { FilmImage } from './FilmImage'
import { Doodle, Sparkle, Tape } from '../../design/ornaments'
import { useStyle } from '../extras/Style'
import { chapters, spreadLink, spreads } from './chapters'
import { sections } from '../../data/navigation'
import { groups } from '../../data/groups'
import { characters } from '../../data/editorial'
import { portraits, questions } from '../../data/quiz'
import { glossary } from '../../data/glossary'
import manifest from '../../data/film-manifest.json'
import { useBookCalendar } from '../../hooks/useCalendarMode'
import { useArchive } from '../../hooks/useArchive'
import { buildClassIndex, chapterPage, ticketAngle } from '../../utils/contents'
import { wordOfTheDay } from '../../utils/glossary'
import './contents.css'

const classIndex = buildClassIndex(characters, groups, spreads)
const chapterGroups = sections.flatMap(({ name, links }) => {
  const selected = links.flatMap(({ chapter }) =>
    chapter && !['contents', 'end-credits'].includes(chapter)
      ? [chapters.find(({ id }) => id === chapter)]
      : [],
  )
  return selected.length ? [{ name, chapters: selected }] : []
})

function ChapterGuide() {
  return (
    <LeafFrame index={0} className="contents-v24 contents-guide">
      <header>
        <Tape />
        <BookTitle as="h1">Contents</BookTitle>
      </header>
      <div className="contents-parts" data-audit-stack="">
        {chapterGroups.map(({ name, chapters: items }) => (
          <section key={name} data-audit-stack="">
            <h2>
              {name}
              <svg
                viewBox="0 0 124 8"
                aria-hidden="true"
                preserveAspectRatio="none"
              >
                <path d="M2 6Q59-2 122 4M33 7Q78 1 113 5" />
              </svg>
            </h2>
            <ul data-audit-stack="">
              {items.map(({ id, title, media }, index) => {
                const frame = media?.find((key) => manifest[key])
                return (
                  <li
                    data-enter=""
                    key={id}
                    style={{
                      '--i': index,
                      '--ticket-tilt': ticketAngle(index) + 'deg',
                    }}
                  >
                    <Link className="contents-print" data-enter="" to={spreadLink(id)}>
                      {frame ? (
                        <FilmImage id={frame} sizes="64px" alt="" />
                      ) : (
                        <Doodle name="ticket" />
                      )}
                      <span>{title}</span>
                      <span
                        className="contents-page"
                        aria-label={'Page ' + chapterPage(spreads, id)}
                      >
                        {chapterPage(spreads, id)}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </LeafFrame>
  )
}

function PlasticHero() {
  const { calm } = useStyle()
  const still = useStill()
  const frame = useRef(0)
  const last = useRef(null)
  function cancel() {
    cancelAnimationFrame(frame.current)
    frame.current = 0
  }
  useEffect(() => cancel, [])
  function tilt(event) {
    if (still || calm || !matchMedia('(hover: hover) and (pointer: fine)').matches)
      return
    last.current = [event.currentTarget, event.clientX, event.clientY]
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const [card, x, y] = last.current
      if (card.closest('.leaf')?.dataset.active !== 'true') return
      const { left, top, width, height } = card.getBoundingClientRect()
      card.style.setProperty('--rx', (0.5 - (y - top) / height) * 7 + 'deg')
      card.style.setProperty('--ry', ((x - left) / width - 0.5) * 8 + 'deg')
    })
  }
  function reset(event) {
    cancel()
    event.currentTarget.style.removeProperty('--rx')
    event.currentTarget.style.removeProperty('--ry')
  }
  return (
    <Link
      className="contents-hero quiz-hero" data-loop=""
      to="/quiz"
      onPointerMove={tilt}
      onPointerLeave={reset}
    >
      <span className="quiz-ring" aria-hidden="true" />
      <span>
        <strong>Which Plastic are you?</strong>
        <small>{questions.length} questions</small>
      </span>
      <span className="contents-orbit" data-loop="" aria-hidden="true">
        <Sparkle />
        <span className="orbit-wheel" data-loop="">
          {portraits.map((id, index) => (
            <span
              key={id}
              className="orbit-position"
              style={{ '--orbit-angle': 90 * index + 'deg' }}
            >
              <span className="orbit-face" data-loop="">
                <FilmImage id={id + '/portrait'} sizes="38px" alt="" />
              </span>
            </span>
          ))}
        </span>
      </span>
    </Link>
  )
}

function ListingCards({ still }) {
  const cast = useArchive('cast', !still)
  const tracks = useArchive('soundtrack', !still)
  const listings = [
    ['Characters', '/characters', 'heart', characters.length, 'characters'],
    [
      'Cast & Credits',
      '/credits',
      'star',
      cast.status === 'ready' ? cast.records.length : null,
      'credits',
    ],
    [
      'Soundtrack',
      '/soundtrack',
      'ticket',
      tracks.status === 'ready' ? tracks.records.length : null,
      'tracks',
    ],
  ]
  return (
    <nav
      className="contents-listings"
      data-audit-stack=""
      aria-label="Directories"
    >
      {listings.map(([title, href, icon, count, unit], index) => (
        <Link
          key={href}
          to={href}
          style={{
            '--ticket-tilt': ticketAngle(index + 17) + 'deg',
            '--i': index,
          }}
        >
          <Doodle name={icon} />
          <strong>{title}</strong>
          <small>{count === null ? null : count + ' ' + unit}</small>
        </Link>
      ))}
    </nav>
  )
}

function IndexLeaf({ still }) {
  const calendar = useBookCalendar()
  const daily = wordOfTheDay(calendar.key, glossary)
  return (
    <LeafFrame index={1} className="contents-v24 contents-index">
      <section className="contents-index-list" data-audit-stack="">
        <BookTitle as="h2">Class Index</BookTitle>
        <ul>
          {classIndex.map(({ name, id, chapter, page }) => (
            <li key={id}>
              <Link
                to={spreadLink(chapter)}
                aria-label={name + ', group spread, page ' + page}
              >
                <span>{name}</span>
                <b>{page}</b>
              </Link>
              <Link
                className="contents-profile"
                to={'/characters/' + id}
                aria-label={'Open ' + name + '’s profile'}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="8" r="3" />
                  <path d="M6 19v-2a6 6 0 0 1 12 0v2" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <div className="contents-highlights" data-audit-stack="">
        <PlasticHero />
        <Link className="contents-hero dictionary-hero" to="/glossary">
          <span className="dictionary-hero-card" data-loop="">
            <strong>The Plastics Dictionary</strong>
            {daily && <small>Word of the day · {daily.term}</small>}
          </span>
          <span className="dictionary-hero-tab" aria-hidden="true">
            A–Z
          </span>
        </Link>
      </div>
      <ListingCards still={still} />
    </LeafFrame>
  )
}

export default function Contents() {
  const still = useStill()
  return (
    <>
      <ChapterGuide />
      <IndexLeaf still={still} />
    </>
  )
}
