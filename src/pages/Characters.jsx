import { buildCastIndex } from '../utils/castIndex'
import { filterCharacters } from '../utils/reading'
import { StateScreen } from '../components/ui'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArchiveStatus, MissingPage } from '../components/ui'
import { ProfileScene } from '../components/characters/ProfileScene'
import { characters } from '../data/editorial'
import { profiles } from '../data/profiles'
import { profileWorlds } from '../design/worlds'
import '../components/characters/profiles.css'

const groups = ['The Plastics', 'North Shore', 'Faculty', 'George family']

export function Characters({ archive }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const group = params.get('group') || ''
  const limit = Math.max(6, Number(params.get('show')) || 6)
  const { credited, editorial } = buildCastIndex(archive.records, characters)
  const results = filterCharacters(credited, profiles, query, group)
  const extra = filterCharacters(editorial, profiles, query, group)

  function update(key, value) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (key !== 'show') next.delete('show')
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: key === 'q' },
    )
  }

  return (
    <section className="name-index w-full">
      <h1>The name index</h1>
      <div className="mb-5 grid max-w-2xl gap-3 sm:grid-cols-[2fr_1fr]">
        <label>
          Find a name
          <input
            type="search"
            value={query}
            onChange={(event) => update('q', event.target.value)}
          />
        </label>
        <label>
          Circle
          <select
            value={group}
            onChange={(event) => update('group', event.target.value)}
          >
            <option value="">All circles</option>
            {groups.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      <ArchiveStatus archive={archive} />
      <p role="status" className="my-2 text-sm">
        {results.length} archive credits · {extra.length} editorial profiles
      </p>
      {!results.length && !extra.length && archive.status !== 'loading' && <StateScreen kind="empty" />}
      <div className="name-slips my-6 flex flex-wrap gap-4">
        {results.slice(0, limit).map((character) => (
          <Link
            key={character.id}
            to={'/characters/' + character.id}
            style={{ '--slip-color': profileWorlds[character.id].palette.paper }}
          >
            {character.name}
            <small className="block text-sm font-sans">{character.credit.title} · {character.credit.role}</small>
          </Link>
        ))}
      </div>
      {limit < results.length && (
        <button
          className="paper-link"
          onClick={() => update('show', String(limit + 6))}
        >
          Show more names
        </button>
      )}
      {!!extra.length && (
        <section className="mt-6 border-t border-dashed border-rule pt-4">
          <h2 className="font-display text-xl">Editor's handwritten index</h2>
          <p className="text-sm">Original profiles without a matching archive credit; not live API records.</p>
          <div className="name-slips my-6 flex flex-wrap gap-4">
            {extra.map((character) => (
              <Link key={character.id} to={'/characters/' + character.id}
                style={{ '--slip-color': profileWorlds[character.id].palette.paper }}>
                {character.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </section>
  )
}

export function CharacterDetail({ archive }) {
  const { id } = useParams()
  const character = characters.find((item) => item.id === id)
  if (!character) return <MissingPage />
  return <ProfileScene key={id} character={character} archive={archive} />
}
