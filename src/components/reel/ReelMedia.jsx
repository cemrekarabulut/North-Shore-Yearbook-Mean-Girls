import { useState } from 'react'
import { buildImageUrl, imageSrcSet } from '../../services/tmdb'
import { StateScreen } from '../ui'

const messages = {
  loading: 'Threading the film. Fetching the TMDB catalog…',
  saved:
    'Saved copy. These details were available the last time the reel connected.',
  'missing-key':
    'The live reel needs a TMDB credential. Add VITE_TMDB_TOKEN or VITE_TMDB_API_KEY to the site settings and rebuild to load the gallery.',
  unauthorized:
    'TMDB rejected the credential. Check the site settings, rebuild and try again.',
  'rate-limited': 'TMDB has paused requests for a moment. Try again shortly.',
  error:
    'The projection booth could not reach TMDB. Check your connection and try again.',
}

export function ReelStatus({ status, retry }) {
  if (!messages[status]) return null
  const kind =
    status === 'saved' ? 'snapshot' : status === 'loading' ? 'loading' : 'error'
  return (
    <section className="reel-status">
      {kind === 'error' && <h2>Reel unavailable</h2>}
      <StateScreen
        kind={kind}
        detail={messages[status]}
        retry={
          kind === 'loading' || status === 'missing-key' ? undefined : retry
        }
      />
    </section>
  )
}

// A broken remote image affects one frame, while its caption and controls stay usable.
export function ReelImage({ image, configuration, alt, sizes }) {
  const [failedPath, setFailedPath] = useState('')
  const src = buildImageUrl(configuration, image.path, 'w780', image.type)
  if (!src || failedPath === image.path) {
    return (
      <span
        className="reel-image-error"
        role="img"
        aria-label={alt + ' unavailable'}
      >
        Frame unavailable
      </span>
    )
  }
  return (
    <img
      src={src}
      srcSet={imageSrcSet(configuration, image)}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedPath(image.path)}
    />
  )
}

export function ReelCan() {
  return (
    <div className="reel-can" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}
