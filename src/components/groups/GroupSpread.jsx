import { Egg } from '../../design/Egg'
import { BookTitle } from '../extras/Title'
import { FacultySpread } from './FacultySpread'
import { CalendarPaper } from '../book/CalendarPaper'
import { Clip } from '../scenes/Clip'
import { Link } from 'react-router-dom'
import { groups } from '../../data/groups'
import { characters } from '../../data/editorial'
import { MediaSlot } from '../book/MediaSlot'
import { signatures } from './Signature'
import { spreadWorlds } from '../../design/worlds'
import { usePointerAccent } from '../../hooks/usePointerAccent'
import './worlds.css'
import { heroSizes, portraitSizes } from '../../utils/film'

function Atmosphere({ group }) {
  return (
    <div className="world-air" aria-hidden="true">
      <i className="light-rake" />
      <i className="print-dots" />
      <i className="margin-line" />
      {group.marks.map((mark, i) => (
        <span key={i} style={{ '--n': i }}>
          {mark}
        </span>
      ))}
    </div>
  )
}
export function GroupSpread({ id, still }) {
  const g = groups.find((group) => group.id === id),
    Signature = signatures[id]
  const pointerAccent = usePointerAccent('--shift', 12)
  if (id === 'faculty') return <FacultySpread still={still} />
  const { palette, fonts } = spreadWorlds[id]
  const tokens = {
    '--paper': palette.paper,
    '--world-ink': palette.ink,
    '--accent': palette.accent,
    '--second': palette['accent-2'],
    '--third': palette.shade,
    '--fourth': palette.pen,
    '--display': fonts.display,
    '--script': fonts.hand,
    '--body': fonts.body,
  }
  const props = {
    style: tokens,
    'data-world': id,
    ...pointerAccent,
  }
  return (
    <>
      <article {...props} className="leaf world world-opener">
        <Atmosphere group={g} />
        <BookTitle as="h1">{g.title}</BookTitle>
        <div className="world-shoot">
          <MediaSlot
            id={id === 'plastics' ? 'plastics' : id + '/group'}
            caption={g.subject}
            className="hero-print"
            sizes={heroSizes}
            priority
          />
          <img
            className="prop-sticker"
            src={'/media/props/' + id + '.webp'}
            alt=""
            width="120"
            height="120"
            loading="lazy"
            decoding="async"
          />
        </div>
        <details className="world-sidenote">
          <summary>Read the margin</summary>
          <p className="opening-copy">{g.intro}</p>
        </details>
        {id === 'plastics' && (
          <aside className="invitation-slip">
            <Egg id="fetch" className="fetch-doodle" disabled={still}>
              <span aria-hidden="true">fetch ♡</span>
            </Egg>
            <MediaSlot
              id="lunch-invite/02"
              caption="Regina makes room at her table"
            />
            <Clip video="MribRQNEPLQ" title="Regina’s invitation" />
          </aside>
        )}
        {id === 'aaron' && (
          <aside className="october-slip">
            <blockquote>“It’s October 3rd.”</blockquote>
            <CalendarPaper dayEgg disabled={still} />
            <Clip
              video="gWzb84rVg78"
              title="October 3"
              source="Paramount Plus"
            />
          </aside>
        )}
        <div className="margin-signature" aria-hidden="true">
          <Signature />
        </div>
      </article>
      <article {...props} className="leaf world world-roster">
        <Atmosphere group={g} />
        <BookTitle as="h2">{g.heading}</BookTitle>
        <div
          className={
            'world-cards ' + (g.members.length === 4 ? 'four-prints' : '')
          }
        >
          {g.members.map(([slug, blurb], i) => {
            const character = characters.find((c) => c.id === slug)
            return (
              <section key={slug} className="world-card" style={{ '--i': i }}>
                <MediaSlot
                  id={'character-' + slug}
                  caption={undefined}
                  className="close-print"
                  sizes={id === 'aaron' ? '190px' : portraitSizes}
                />
                <div>
                  <h3>
                    <Link to={'/characters/' + slug}>{character.name}</Link>
                  </h3>
                  <p className="profile-blurb">{blurb}</p>
                </div>
              </section>
            )
          })}
        </div>
      </article>
    </>
  )
}
