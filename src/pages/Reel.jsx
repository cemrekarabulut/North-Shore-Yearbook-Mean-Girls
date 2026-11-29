import { useEffect, useMemo, useRef } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { useTmdb } from '../hooks/useTmdb'
import { sortImages } from '../services/tmdb'
import { spreadLink } from '../components/book/chapters'
import { ReelCan, ReelImage, ReelStatus } from '../components/reel/ReelMedia'
import { tmdbMovieUrl } from '../components/reel/TmdbCredit'
import { StateScreen } from '../components/ui'
import '../components/reel/reel.css'

const pageSize = 8
const emptyImages = []
function printLabel(image, i, total) {
  return 'Mean Girls (2004) ' + image.type + ' ' + (i + 1) + ' of ' + total
}
function Filter({ label, value, choices, onChange }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {choices.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}

function Lightbox({
  image,
  images,
  configuration,
  onMove,
  onClose,
  returnFocus,
}) {
  const dialog = useRef(null)
  const index = images.findIndex((item) => item.path === image.path)
  const label = printLabel(image, index, images.length)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => {
      element.close()
      returnFocus.current?.focus({ preventScroll: true })
    }
  }, [returnFocus])
  function step(amount) {
    onMove(images[(index + amount + images.length) % images.length].path)
  }
  function handleKey(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    }
  }
  return (
    <dialog
      className="reel-lightbox"
      ref={dialog}
      aria-label="Film image viewer"
      data-local-keys=""
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={handleKey}
    >
      <div className="reel-lightbox-tools">
        <h2>Projection room</h2>
        <button type="button" autoFocus onClick={onClose}>
          Close
        </button>
      </div>
      <figure>
        <ReelImage
          image={image}
          configuration={configuration}
          alt={label}
          sizes="(max-width:960px) 90vw, 900px"
        />
        <figcaption aria-live="polite">
          {label} · {image.width} × {image.height} ·{' '}
          <a href={tmdbMovieUrl + '/images'}>TMDB</a>
        </figcaption>
      </figure>
      <div className="reel-lightbox-tools">
        <button disabled={images.length < 2} onClick={() => step(-1)}>
          Previous image
        </button>
        <button disabled={images.length < 2} onClick={() => step(1)}>
          Next image
        </button>
      </div>
    </dialog>
  )
}

export default function Reel() {
  const reel = useTmdb()
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const heading = useRef(null)
  const returnFocus = useRef(null)
  const type = params.get('type') || ''
  const lang = params.get('lang') || ''
  const sort = params.get('sort') === 'newest' ? 'newest' : 'best'
  const minWidth = Math.max(0, Number(params.get('width')) || 0)
  const show = Math.max(pageSize, parseInt(params.get('show'), 10) || pageSize)
  const path = params.get('image')
  const images = reel.data?.images || emptyImages
  // Null language is TMDB's closest available indication of a text-free backdrop.
  const catalog = useMemo(
    () =>
      images.filter((i) =>
        i.type === 'backdrop' ? i.width >= 1280 && !i.language : i.width >= 780,
      ),
    [images],
  )
  const languages = [
    ...new Set(catalog.map((i) => i.language).filter(Boolean)),
  ].sort()
  const results = useMemo(
    () =>
      sortImages(
        catalog.filter(
          (i) =>
            (!type || i.type === type) &&
            (!lang || (i.language || 'none') === lang) &&
            i.width >= minWidth,
        ),
        sort,
      ),
    [catalog, type, lang, minWidth, sort],
  )
  const selected = catalog.find((i) => i.path === path)
  function filter(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'show') next.delete('show')
    next.delete('image')
    setParams(next)
  }
  function openImage(e, image) {
    returnFocus.current = e.currentTarget
    const next = new URLSearchParams(params)
    next.set('image', image.path)
    setParams(next, { state: { fromReelGrid: true } })
  }
  function moveImage(path) {
    const next = new URLSearchParams(params)
    next.set('image', path)
    setParams(next, { replace: true, state: location.state })
  }
  function closeImage() {
    if (!returnFocus.current?.isConnected) returnFocus.current = heading.current
    if (location.state?.fromReelGrid) navigate(-1)
    else {
      const next = new URLSearchParams(params)
      next.delete('image')
      setParams(next, { replace: true })
    }
  }
  return (
    <section className="reel-gallery">
      <header className="reel-gallery-header">
        <div>
          <Link to={spreadLink('film-reel')}>Back to the screening guide</Link>
          <h1 tabIndex="-1" ref={heading}>
            The full reel
          </h1>
          <p>
            Mean Girls (2004) · Posters and backdrops from{' '}
            <a href={tmdbMovieUrl}>TMDB</a>
          </p>
        </div>
        <ReelCan />
      </header>
      <div className="reel-filters">
        <Filter
          label="Image type"
          value={type}
          choices={[
            ['', 'All images'],
            ['backdrop', 'Backdrops'],
            ['poster', 'Posters'],
          ]}
          onChange={(v) => filter('type', v)}
        />
        <Filter
          label="Language"
          value={lang}
          choices={[
            ['', 'All languages'],
            ['none', 'No language'],
            ...languages.map((code) => [
              code,
              new Intl.DisplayNames(['en'], { type: 'language' }).of(code),
            ]),
          ]}
          onChange={(v) => filter('lang', v)}
        />
        <Filter
          label="Minimum width"
          value={String(minWidth)}
          choices={[
            ['0', 'All eligible widths'],
            ['1280', '1280 pixels'],
            ['1920', '1920 pixels'],
            ['2560', '2560 pixels'],
          ]}
          onChange={(v) => filter('width', v)}
        />
        <Filter
          label="Sort by"
          value={sort}
          choices={[
            ['best', 'Best rated'],
            ['newest', 'Recently discovered'],
          ]}
          onChange={(v) => filter('sort', v)}
        />
      </div>
      {sort === 'newest' && (
        <p>
          Recently discovered uses the first time this browser saw each image.
        </p>
      )}
      <ReelStatus status={reel.status} retry={reel.retry} />
      {reel.data && (
        <>
          <p className="reel-count" role="status">
            {results.length} {results.length === 1 ? 'image' : 'images'} ·
            Showing {Math.min(show, results.length)}
          </p>
          {path && !selected && (
            <p role="status">
              This image is unavailable in the current catalog.
            </p>
          )}
          {results.length === 0 ? (
            <StateScreen kind="empty" />
          ) : (
            <ul className="reel-grid">
              {results.slice(0, show).map((image, i) => {
                const label = printLabel(image, i, results.length)
                return (
                  <li key={image.path}>
                    <button
                      type="button"
                      aria-label={'Open ' + label}
                      aria-haspopup="dialog"
                      onClick={(e) => openImage(e, image)}
                    >
                      <ReelImage
                        image={image}
                        configuration={reel.data.configuration}
                        alt={label}
                        sizes="(max-width:600px) 80vw, (max-width:1000px) 36vw, 270px"
                      />
                      <span>
                        {image.type === 'poster' ? 'Poster' : 'Backdrop'} ·{' '}
                        {image.width} × {image.height}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {results.length > show && (
            <button
              className="reel-admit"
              onClick={() => filter('show', String(show + pageSize))}
            >
              Show more
            </button>
          )}
          {selected && (
            <Lightbox
              image={selected}
              images={results.includes(selected) ? results : catalog}
              configuration={reel.data.configuration}
              onClose={closeImage}
              onMove={moveImage}
              returnFocus={returnFocus}
            />
          )}
        </>
      )}
    </section>
  )
}
