import { chapters, spreadLink } from '../components/book/chapters'
import { StateScreen } from '../components/ui'
import { Link, useSearchParams } from 'react-router-dom'
import { characters } from '../data/editorial'
import { useLocalState } from '../hooks/useLocalState'
import { ArchiveStatus, PageIntro } from '../components/ui'

import { glossary } from '../data/glossary'

export function Search({ archive }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const [notes] = useLocalState('ns-burn-book', [])
  const entries = [
    ...chapters.map((c) => ({
      title: c.title,
      terms: c.keywords || c.title,
      to: spreadLink(c.id),
      kind: 'Book spread',
    })),
    ...glossary.map((entry) => ({
      title: entry.term,
      terms: entry.definition,
      to: '/glossary/' + entry.id,
      kind: 'Dictionary entry',
    })),
    ...characters.map((c) => ({
      title: c.name,
      to: '/characters/' + c.id,
      kind: 'Character',
    })),
    ...archive.records.map((f) => ({
      title: f.title,
      to: '/credits?q=' + encodeURIComponent(f.title),
      kind: 'Cast credit',
    })),
    ...notes.map((n) => ({
      title: n.text,
      to: '/burn-book?note=' + encodeURIComponent(n.id),
      kind: 'Note',
    })),
  ]
  const hits = query.trim()
    ? entries.filter((e) =>
        (e.title + ' ' + (e.terms || ''))
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      )
    : []
  return (
    <section>
      <PageIntro label="Index drawer" title="Search the book" />
      <label>
        Chapter, character, actor, dictionary term or note
        <input
          type="search"
          value={query}
          onChange={(e) => setParams({ q: e.target.value }, { replace: true })}
        />
      </label>
      <ArchiveStatus archive={archive} />
      <p role="status">{query && hits.length + ' matches'}</p>
      {query.trim() && !hits.length && archive.status !== 'loading' && (
        <StateScreen kind="empty" />
      )}
      {hits.map((h) => (
        <Link className="index-line flex justify-between gap-4 py-2 wrap-anywhere" key={h.to} to={h.to}>
          {h.title}
          <small>{h.kind}</small>
        </Link>
      ))}
    </section>
  )
}
