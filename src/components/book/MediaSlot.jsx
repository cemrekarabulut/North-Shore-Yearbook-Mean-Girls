import { FilmImage } from './FilmImage'
import './photo-details.css'
import { Link } from 'react-router-dom'
import { characters } from '../../data/editorial'
import { useState } from 'react'
import manifest from '../../data/film-manifest.json'
import { findPrint, printSizes } from '../../utils/film'

export function MediaSlot({
  id,
  caption,
  className = '',
  annotated = false,
  sizes = printSizes,
  priority = false,
}) {
  const photo = findPrint(manifest, id),
    full = photo?.variants.at(-1)
  const [failed, setFailed] = useState('')
  return (
    <figure data-enter="" className={'media-slot film-slot ' + className}>
      {photo && failed !== full.src ? (
        <div
          className="native-print"
          style={{
            '--native-width': full.width + 'px',
            '--native-w': full.width,
            '--retina-width': full.width / 2 + 'px',
            '--print-ratio': `${full.width} / ${full.height}`,
          }}
        >
          <FilmImage
            id={id}
            sizes={sizes}
            priority={priority}
            onError={() => setFailed(full.src)}
          />
        </div>
      ) : (
        <div className="awaiting-print">
          <span>Film still goes here</span>
          <small>{caption}</small>
        </div>
      )}
      {annotated && photo?.hotspots && (
        <ul className="print-details" aria-label="Costume details">
          {Object.keys(photo.hotspots).map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      )}
      {id === 'plastics' && photo && failed !== full.src && (
        <div className="hotspot-names">
          {Object.entries(photo.hotspots || {})
            .sort(([, a], [, b]) => a.x - b.x)
            .map(([name]) => {
              const person = characters.find(
                (c) => c.name.split(' ')[0] === name,
              )
              return (
                person && (
                  <Link key={name} to={'/characters/' + person.id}>
                    {name}
                  </Link>
                )
              )
            })}
        </div>
      )}
      <figcaption>
        {caption}
        {photo && failed !== full.src && (
          <small className="film-credit">
            {photo.url ? (
              <a href={photo.url} target="_blank" rel="noreferrer">
                {photo.credit}
              </a>
            ) : (
              photo.credit
            )}
          </small>
        )}
      </figcaption>
    </figure>
  )
}
