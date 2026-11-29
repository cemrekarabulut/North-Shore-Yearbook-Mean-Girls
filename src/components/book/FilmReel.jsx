import { useStill } from '../book/stillMode'
import { LeafFrame } from '../book/LeafFrame'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTmdb } from '../../hooks/useTmdb'
import { pickBackdrops, formatRuntime } from '../../services/tmdb'
import { BookTitle } from '../extras/Title'
import { Clip } from '../scenes/Clip'
import { Providers } from '../reel/Providers'
import { ReelCan, ReelImage, ReelStatus } from '../reel/ReelMedia'
import { tmdbMovieUrl } from '../reel/TmdbCredit'
import '../reel/reel.css'

const localCredits = [
  { role: 'Director', name: 'Mark Waters' },
  { role: 'Writer', name: 'Tina Fey' },
  { role: 'Producer', name: 'Lorne Michaels' },
  { role: 'Composer', name: 'Rolfe Kent' },
]
function displayDate(date) {
  const time = new Date(date + 'T12:00:00Z')
  return Number.isNaN(time.getTime())
    ? date
    : time.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      })
}

function BackdropStrip({ data }) {
  const [paused, setPaused] = useState(false)
  const frames = pickBackdrops(data?.images || []).slice(0, 6)
  if (!frames.length)
    return (
      <div className="reel-empty-strip" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    )
  return (
    <div
      className="reel-strip"
      data-paused-strip={paused}
      data-multiple={frames.length > 1}
    >
      <div className="reel-strip-track">
        {[0, 1].map((copy) => (
          <div
            className="reel-strip-group"
            key={copy}
            aria-hidden={copy ? true : undefined}
          >
            {frames.map((frame, i) => (
              <ReelImage
                key={frame.path}
                image={frame}
                alt={
                  copy
                    ? ''
                    : 'Mean Girls (2004) backdrop ' +
                      (i + 1) +
                      ' of ' +
                      frames.length
                }
                configuration={data.configuration}
                sizes="140px"
              />
            ))}
          </div>
        ))}
      </div>
      {frames.length > 1 && (
        <button
          type="button"
          className="reel-pause"
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          {paused ? 'Resume film strip' : 'Pause film strip'}
        </button>
      )}
    </div>
  )
}

export default function FilmReel() {
  const still = useStill()
  const reel = useTmdb({ enabled: !still })
  const film = reel.data
  const poster =
    film?.images.find((i) => i.path === film.posterPath) ||
    (film?.posterPath && {
      path: film.posterPath,
      type: 'poster',
      width: 500,
      height: 750,
    })
  const crew = film?.crew?.length ? film.crew : localCredits
  return (
    <>
      <LeafFrame index={0} className="reel-leaf">
        <header className="reel-marquee">
          <span className="reel-kicker">North Shore Cinema Club</span>
          <BookTitle>The Film Reel</BookTitle>
          <span className="leader-count" aria-hidden="true">
            <i>3</i>
            <i>2</i>
            <i>1</i>
          </span>
        </header>
        <div className="reel-feature">
          <div className="reel-dvd">
            {poster ? (
              <ReelImage
                image={poster}
                alt="Mean Girls (2004) theatrical poster"
                configuration={film.configuration}
                sizes="(max-width:690px) 30vw, 145px"
              />
            ) : (
              <div className="reel-sleeve">
                <ReelCan />
                <b>
                  MEAN
                  <br />
                  GIRLS
                </b>
              </div>
            )}
          </div>
          <section className="reel-ticket">
            <h2>{film?.title || 'Mean Girls'}</h2>
            <p>{displayDate(film?.releaseDate || '2004-04-30')}</p>
            <p>
              {formatRuntime(film?.runtime || 97)} ·{' '}
              {film?.certification ||
                (film?.rating ? film.rating + '/10' : 'PG-13')}
            </p>
            {!!film?.genres?.length && <p>{film.genres.join(' · ')}</p>}
          </section>
        </div>
        {film?.tagline && <p className="reel-tagline">{film.tagline}</p>}
        <section className="reel-call-sheet">
          <h2>Call sheet</h2>
          <dl>
            {crew.map(({ role, name }) => (
              <div key={role + name}>
                <dt>{role}</dt>
                <dd>{name}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="reel-trailer">
          <h2>Trailer</h2>
          {film?.trailer ? (
            <Clip
              video={film.trailer.key}
              title={film.trailer.name}
              source="Watch trailer"
            />
          ) : (
            <a href={tmdbMovieUrl + '/videos'}>Browse film videos on TMDB</a>
          )}
        </section>
        <ReelStatus status={reel.status} retry={reel.retry} />
      </LeafFrame>
      <LeafFrame index={1} className="reel-leaf reel-program">
        <header className="reel-marquee">
          <span className="reel-kicker">Screening guide</span>
          <BookTitle as="h2">Where to watch</BookTitle>
        </header>
        <Providers data={film} />
        <section className="reel-backdrops">
          <h3>From the reel</h3>
          <BackdropStrip data={film} />
        </section>
        <Link className="reel-admit" to="/reel">
          Open the full reel
        </Link>
        <p className="reel-attribution">
          Movie details and images by <a href={tmdbMovieUrl}>TMDB</a>.
        </p>
      </LeafFrame>
    </>
  )
}
