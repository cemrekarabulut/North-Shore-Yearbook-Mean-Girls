import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { actorDirectory } from '../data/actors'
import { StateScreen } from '../components/ui'
import { useActorDetails } from '../hooks/useActorDetails'
import './cast-detail.css'

const textLicense = 'https://creativecommons.org/licenses/by-sa/4.0/'

function Portrait({ name, photo, loading }) {
  const [failed, setFailed] = useState(null)
  const visible = photo && photo.src !== failed
  return (
    <figure className="cast-photo">
      <div
        className="cast-photo-slot"
        data-loading={loading}
        aria-hidden={visible ? undefined : true}
      >
        {visible ? (
          <img
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={'Portrait of ' + name}
            loading="eager"
            decoding="async"
            onError={() => setFailed(photo.src)}
          />
        ) : (
          <span aria-hidden="true">✦</span>
        )}
      </div>
      {visible && (
        <figcaption>
          <a href={photo.file}>{photo.author} · Wikimedia Commons</a>
          <a href={photo.licenseUrl}>{photo.license}</a>
        </figcaption>
      )}
    </figure>
  )
}

export function CastCallSheet({
  actor,
  status,
  article,
  retry,
  backTo = '/credits',
}) {
  return (
    <article className="cast-call-sheet" aria-busy={status === 'loading'}>
      <header>
        <Link className="cast-back" to={backTo}>
          Back to cast
        </Link>
        <p className="cast-kicker">North Shore · Cast call sheet</p>
        <h1>{actor.name}</h1>
      </header>
      <div className="cast-columns">
        <Portrait
          name={actor.name}
          photo={article?.photo}
          loading={status === 'loading'}
        />
        <section className="cast-copy" aria-label="Role and biography">
          <dl>
            <dt>Played</dt>
            {actor.roles.map(({ id, name }) => (
              <dd key={id}>
                <Link to={'/characters/' + id}>{name}</Link>
              </dd>
            ))}
          </dl>
          {status === 'loading' && (
            <StateScreen
              kind="loading"
              detail="Opening the actor’s call sheet…"
            />
          )}
          {status === 'error' && (
            <StateScreen
              kind="error"
              detail="The biography is unavailable. The film credit is shown above."
              retry={retry}
            />
          )}
          {status === 'snapshot' && (
            <StateScreen
              kind="snapshot"
              detail="Showing the last verified biography."
              retry={retry}
            />
          )}
          {article?.extract && (
            <p className="cast-extract">{article.extract}</p>
          )}
          {article && (
            <footer className="cast-sources">
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Read on Wikipedia (opens in a new tab)"
              >
                Read on Wikipedia ↗
              </a>
              {article.extract && (
                <p>
                  Text by English Wikipedia contributors ·{' '}
                  <a href={textLicense}>CC BY-SA 4.0</a>
                </p>
              )}
            </footer>
          )}
        </section>
      </div>
    </article>
  )
}

function ActorPage({ actor, backTo, creditTitle }) {
  const details = useActorDetails(actor, creditTitle)
  return <CastCallSheet actor={actor} backTo={backTo} {...details} />
}

export default function CastDetail() {
  const { id } = useParams()
  const { search, state } = useLocation()
  const backTo = '/credits' + search
  const actor = actorDirectory.find((entry) => entry.id === id)
  if (!actor)
    return (
      <article className="cast-call-sheet">
        <h1>404</h1>
        <StateScreen
          kind="notFound"
          detail="This actor is not in the yearbook cast."
        />
        <Link className="cast-back" to={backTo}>
          Back to cast
        </Link>
      </article>
    )
  return (
    <ActorPage
      key={actor.id}
      actor={actor}
      backTo={backTo}
      creditTitle={state?.articleTitle}
    />
  )
}
