import { lazy, Suspense, useId } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { chapters, spreadLink } from '../components/book/chapters'
import { MissingPage, StateScreen } from '../components/ui'
import { categories, glossary } from '../data/glossary'
import { Pin, Sparkle } from '../design/ornaments'
import { useBookCalendar } from '../hooks/useCalendarMode'
import {
  filterGlossary,
  groupByLetter,
  pageSize,
  randomEntry,
  wordOfTheDay,
} from '../utils/glossary'
import './glossary.css'

const LayoutAudit = import.meta.env.DEV
  ? lazy(() => import('../dev/LayoutAudit'))
  : null
const letters = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
const groups = groupByLetter(glossary)

function CategoryStamp({ category }) {
  const filter = useId()
  return (
    <span className="dictionary-stamp">
      <svg viewBox="0 0 100 25" preserveAspectRatio="none" aria-hidden="true">
        <filter id={filter}>
          <feTurbulence baseFrequency=".64" numOctaves="2" seed="5" />
          <feDisplacementMap in="SourceGraphic" scale="1" />
        </filter>
        <rect
          x="2"
          y="2"
          width="96"
          height="21"
          rx="3"
          fill="none"
          stroke="currentColor"
          filter={'url(#' + filter + ')'}
        />
      </svg>
      {category}
    </span>
  )
}

function EntryCard({ entry, detail = false, index }) {
  const chapter = chapters.find(({ id }) => id === entry.where)
  return (
    <article
      className="definition-card"
      style={detail ? undefined : { '--i': Math.min(index, 9) }}
    >
      <div className="dictionary-stamps">
        <CategoryStamp category={entry.category} />
        {entry.spoiler && <small>Story spoiler</small>}
      </div>
      {detail ? (
        <h1>{entry.term}</h1>
      ) : (
        <h2>
          <Link to={'/glossary/' + entry.id}>{entry.term}</Link>
        </h2>
      )}
      <p>{entry.definition}</p>
      {detail && entry.quote && (
        <figure className="dictionary-quote">
          <blockquote>“{entry.quote.text}”</blockquote>
          <figcaption>
            {entry.quote.speaker} · {entry.quote.scene}
          </figcaption>
        </figure>
      )}
      {detail && (
        <Link className="dictionary-booklink" to={spreadLink(entry.where)}>
          In the book · {chapter.title}
        </Link>
      )}
    </article>
  )
}

function LetterTabs({ letter, change }) {
  return (
    <div className="dictionary-tab-rail">
      <div
        className="letter-tabs"
        role="group"
        aria-label="Filter by first letter"
      >
        <button
          type="button"
          aria-pressed={!letter}
          onClick={() => change('letter', '')}
        >
          All
        </button>
        {letters.map((entry) => (
          <button
            type="button"
            key={entry}
            aria-label={'Letter ' + entry}
            disabled={!groups.has(entry)}
            aria-pressed={letter === entry}
            onClick={() => change('letter', entry)}
          >
            {entry}
          </button>
        ))}
      </div>
    </div>
  )
}

function DictionaryIndex() {
  const navigate = useNavigate()
  const calendar = useBookCalendar()
  const daily = wordOfTheDay(calendar.key, glossary)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const letter = (params.get('letter') || '').toUpperCase()
  const sort = params.get('sort') === 'story' ? 'story' : 'az'
  const count = Number(params.get('show'))
  const limit =
    Number.isSafeInteger(count) && count >= pageSize ? count : pageSize
  const results = filterGlossary(glossary, { q, category, letter, sort })

  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'show') next.delete('show')
    setParams(next, { replace: key === 'q' })
  }
  function openRandom() {
    navigate('/glossary/' + randomEntry(glossary).id)
  }

  return (
    <>
      <section className="dictionary dictionary-index">
        <header className="dictionary-header">
          <h1>The Plastics Dictionary</h1>
          <button
            type="button"
            className="dictionary-random"
            onClick={openRandom}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <path d="M8 8h.01M12 12h.01M16 16h.01" />
            </svg>
            Random word
          </button>
        </header>
        <LetterTabs letter={letter} change={update} />
        {daily && (
          <aside className="dictionary-daily" aria-label="Word of the day">
            <Pin />
            <small>Word of the day</small>
            <Link to={'/glossary/' + daily.id}>{daily.term}</Link>
          </aside>
        )}
        <div className="dictionary-filters" data-audit-stack="">
          <label className="dictionary-search">
            <span>Find a word</span>
            <svg
              className="dictionary-magnifier"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="5.5" />
              <path d="m14 14 6 6" />
            </svg>
            <input
              type="search"
              value={q}
              onChange={(event) => update('q', event.target.value)}
            />
            <svg
              className="dictionary-inkline"
              viewBox="0 0 240 8"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path pathLength="1" d="M2 6Q108 0 238 5" />
            </svg>
          </label>
          <label className="dictionary-sort">
            Order
            <select
              value={sort}
              onChange={(event) => update('sort', event.target.value)}
            >
              <option value="az">A to Z</option>
              <option value="story">Story order</option>
            </select>
          </label>
          <div className="dictionary-pills" role="group" aria-label="Category">
            {['', ...categories].map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={category === item}
                onClick={() => update('category', item)}
              >
                {item || 'All categories'}
              </button>
            ))}
          </div>
        </div>
        <div className="dictionary-results" data-audit-stack="">
          <p role="status">
            {results.length} {results.length === 1 ? 'entry' : 'entries'} ·{' '}
            {Math.min(limit, results.length)} shown
          </p>
          {results.length ? (
            <div className="dictionary-grid" data-audit-stack="">
              {results.slice(0, limit).map((entry, index) => (
                <EntryCard key={entry.id} entry={entry} index={index} />
              ))}
            </div>
          ) : (
            <div className="dictionary-empty">
              <Sparkle />
              <StateScreen
                kind="empty"
                detail="Try another letter, word or category."
              />
            </div>
          )}
          {limit < results.length && (
            <button
              type="button"
              className="dictionary-more"
              onClick={() => update('show', String(limit + pageSize))}
            >
              Show more
            </button>
          )}
        </div>
      </section>
      {LayoutAudit && params.get('layout') === '1' && (
        <Suspense fallback={null}>
          <LayoutAudit selector=".dictionary-index" standalone />
        </Suspense>
      )}
    </>
  )
}

export default function Glossary() {
  const { id } = useParams()
  if (!id) return <DictionaryIndex />
  const entry = glossary.find((item) => item.id === id)
  if (!entry) return <MissingPage />
  return (
    <section className="dictionary dictionary-detail">
      <Link to="/glossary">All dictionary entries</Link>
      <EntryCard detail entry={entry} />
    </section>
  )
}
