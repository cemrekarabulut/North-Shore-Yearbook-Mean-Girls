import { StateScreen } from '../components/ui'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArchiveStatus, PageIntro } from '../components/ui'
import { characters } from '../data/editorial'
import { actorDirectory } from '../data/actors'
import { filmSource } from '../services/wikimedia'

const leads = new Set([
  'regina-george',
  'cady-heron',
  'gretchen-wieners',
  'karen-smith',
  'janis-ian',
  'damian-leigh',
  'aaron-samuels',
])

function Collection({ title, archive, entries, filterLabel, options, source }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const filter = params.get('filter') || ''
  const limit = Math.max(6, Number(params.get('show')) || 6)
  const results = entries.filter(
    (entry) =>
      (!filter || entry.category === filter) &&
      (entry.title + ' ' + entry.detail)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'show') next.delete('show')
    setParams(next, { replace: key === 'q' })
  }
  return (
    <section className="pocket-collection">
      <PageIntro label="Back pocket" title={title} />
      <div className="mb-5 grid max-w-2xl gap-3 sm:grid-cols-[2fr_1fr]">
        <label>
          Search {title.toLowerCase()}
          <input
            type="search"
            value={query}
            onChange={(event) => update('q', event.target.value)}
          />
        </label>
        <label>
          {filterLabel}
          <select
            value={filter}
            onChange={(event) => update('filter', event.target.value)}
          >
            <option value="">All</option>
            {options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      <ArchiveStatus archive={archive} />
      <p role="status">{results.length} matches</p>
      {!results.length && ['ready', 'snapshot'].includes(archive.status) && (
        <StateScreen kind="empty" />
      )}
      <ul className="sleeve-list my-4 grid list-none gap-[0.65rem] p-0">
        {results.slice(0, limit).map((entry) => (
          <li key={entry.key} className="flex items-center justify-between gap-3 px-[0.85rem] py-[0.6rem] wrap-anywhere">
            <span>
              {entry.to ? (
                <Link to={entry.to} state={entry.state}>{entry.title}</Link>
              ) : (
                entry.title
              )}
              <small>{entry.detail}</small>
            </span>
            <span>{entry.tag}</span>
          </li>
        ))}
      </ul>
      {results.length > limit && (
        <button
          className="paper-link"
          onClick={() => update('show', String(limit + 6))}
        >
          Show more
        </button>
      )}
      <a className="source-note" href={source} target="_blank" rel="noreferrer">
        Wikipedia source ↗
      </a>
    </section>
  )
}

export function Credits({ archive }) {
  const { search } = useLocation()
  const entries = archive.records.map((credit) => {
    const character = characters.find(
      (character) => character.actor === credit.title,
    )
    const actor = actorDirectory.find(({ name }) => name === credit.title)
    const category = leads.has(character?.id) ? 'Main ensemble' : 'Supporting'
    return {
      key: credit.title,
      title: credit.title,
      detail: credit.role || character?.name,
      category,
      tag: category,
      to: actor && '/cast/' + encodeURIComponent(actor.id) + search,
      state: { articleTitle: credit.articleTitle },
    }
  })
  return (
    <Collection
      title="Cast & Credits"
      archive={archive}
      entries={entries}
      filterLabel="Role grouping"
      options={['Main ensemble', 'Supporting']}
      source={filmSource}
    />
  )
}

export function Soundtrack({ archive }) {
  const entries = archive.records.map((track) => ({
    key: track.number,
    title: track.title,
    detail: track.artist,
    tag: track.length,
    category: track.artist,
  }))
  return (
    <Collection
      title="Soundtrack"
      archive={archive}
      entries={entries}
      filterLabel="Artist"
      options={[...new Set(entries.map((entry) => entry.category))].sort()}
      source="https://en.wikipedia.org/wiki/Mean_Girls_(2004_soundtrack)"
    />
  )
}
