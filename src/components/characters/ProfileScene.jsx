import { actorDirectory } from '../../data/actors'
import { Link } from 'react-router-dom'
import { homeGroup } from '../../data/groups'
import { characters } from '../../data/editorial'
import { profiles, quotations } from '../../data/profiles'
import {
  profilePrints,
  relationshipLayout,
  relationshipTone,
} from '../../data/profilePrints'
import { spreadLink } from '../book/chapters'
import { FilmImage } from '../book/FilmImage'
import { MediaSlot } from '../book/MediaSlot'
import { useStyle } from '../extras/Style'
import { World } from '../../design/World'
import { Doodle, Tape } from '../../design/ornaments'
import { profileWorlds } from '../../design/worlds'
import { useArrival } from '../../hooks/useArrival'
import { useProfileFont } from './profileFonts'
import { ProfileFeature } from './ProfileFeatures'

function ConnectionBoard({ threads, name }) {
  const positions = relationshipLayout(threads.length)
  return (
    <section className="connection-board" aria-label="Relationships">
      <h2 className="world-hand">Loose threads</h2>
      <div className="connection-arc">
        <span className="thread-subject">{name.split(' ')[0]}</span>
        <svg
          className="thread-cords"
          viewBox="0 0 100 50"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {threads.map(([id, relation], index) => {
            const { x, y } = positions[index]
            return (
              <path
                key={id}
                data-tone={relationshipTone(relation)}
                d={`M50 5 Q50 ${y - 1} ${x} ${y}`}
              />
            )
          })}
        </svg>
        <ul>
          {threads.map(([id, relation, note]) => {
            const linked = characters.find((entry) => entry.id === id)
            return (
              <li key={id} data-tone={relationshipTone(relation)}>
                <Link to={'/characters/' + id}>
                  <FilmImage id={id + '/portrait'} alt="" sizes="84px" />
                  <strong>{linked.name}</strong>
                  <span>{relation}</span>
                </Link>
                <p>{note}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function SceneStrip({ id }) {
  return (
    <section className="profile-scenes" aria-label="Related scenes">
      <h2 className="world-hand">Related scenes</h2>
      <ul>
        {profilePrints[id].map(([chapter, name, frame, options]) => (
          <li key={frame}>
            <Link to={spreadLink(chapter, options)}>
              <FilmImage id={frame} alt="" sizes="125px" />
              <span>{name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ProfileScene({ character }) {
  const { id, name, actor } = character
  const info = profiles[id]
  const cast = actorDirectory.find(({ name }) => name === actor)
  const quote = quotations[id]
  const group = homeGroup(id)
  const { calm } = useStyle()
  const folio = useArrival({ enabled: !calm, worldId: id })
  useProfileFont(id)

  return (
    <World
      as="section"
      worldId={id}
      profile
      ref={folio}
      className="profile-folio world-surface"
    >
      <article className="profile-portrait">
        <div className="profile-label">
          <Link to={spreadLink(group.id)}>‹ {group.title}</Link>
          <Doodle name={profileWorlds[id].motif} />
        </div>
        <header data-arrival-piece style={{ '--i': 1 }}>
          <p className="profile-role world-hand">{info.label}</p>
          <h1 className="world-display">{name}</h1>
        </header>
        <div className="profile-hero" data-arrival-piece>
          <Tape />
          <MediaSlot
            id={id + '/portrait'}
            className="profile-print"
            priority
            sizes="(max-width: 690px) 75vw, 395px"
          />
        </div>
        {quote && (
          <blockquote className="profile-quote world-hand">
            “{quote}”
          </blockquote>
        )}
        <p className="profile-bio world-body">
          {info.bio.split(/(?<=[.!?])\s/)[0]}
        </p>
        {id === 'karen-smith' && (
          <p className="profile-speaker-note">
            At the end of the film, Karen becomes the school’s weather reporter.
          </p>
        )}
        <p className="profile-actor">
          Played by{' '}
          {cast ? (
            <Link to={'/cast/' + encodeURIComponent(cast.id)}>{actor}</Link>
          ) : (
            actor
          )}
        </p>
      </article>
      <article
        className="profile-relations"
        data-arrival-piece
        style={{ '--i': 2 }}
      >
        <ConnectionBoard threads={info.threads} name={name} />
        <ProfileFeature id={id} />
        <SceneStrip id={id} />
      </article>
    </World>
  )
}
