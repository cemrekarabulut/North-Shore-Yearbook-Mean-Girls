import { eggs, secretIds } from '../../data/eggs'

const cuts = {
  cinema: 'curtain',
  sky: 'fade',
  fling: 'curtain',
  night: 'blackout',
  winter: 'curtain',
  pink: 'iris',
  'art-freaks': 'rip',
  tray: 'tray',
  map: 'ink',
  threads: 'yarn',
  faculty: 'chalk',
}
export function SceneCut({ mood, lite, scale = 1 }) {
  return (
    <div
      style={{
        '--cut-delay': (lite ? 0 : 0.42 * scale) + 's',
        '--cut-duration': (lite ? 0.15 : 0.2) * scale + 's',
      }}
      aria-hidden="true"
      className={'scene-cut ' + (lite ? 'fade' : cuts[mood] || 'grain')}
    >
      <i />
    </div>
  )
}
export function Kiss() {
  return (
    <svg viewBox="0 0 64 36" aria-hidden="true" fill="currentColor">
      <path
        d="M2 18C12 13 18 4 26 5l7 4 6-4c8 1 15 8 23 12C51 26 46 34 32 34 18 34 10 26 2 18Zm9 0c7 2 13 5 21 5 9 0 16-4 22-6-10 1-15-1-22-1-7 1-12 3-21 2Z"
        fillRule="evenodd"
      />
    </svg>
  )
}

export function SecretEffect({ effect, count, calm }) {
  if (!effect) return null
  const { code, id, isNew } = effect
  const egg = eggs.find((item) => item.id === code)
  const message =
    code === 'post-credits'
      ? 'Post-credits ticket discovered'
      : isNew
        ? 'Secret found, ' + count + ' of ' + secretIds.length
        : ''
  return (
    <div key={id} className="secret-layer">
      {message && (
        <div role="status" className="secret-toast">
          {message}
          {(egg?.quote || egg?.message) && (
            <span className="secret-stamp" data-kind={code}>
              {code === 'lipstick' && <Kiss />}
              {egg.quote ? <q>{egg.quote}</q> : egg.message}
            </span>
          )}
        </div>
      )}
      {!calm && code === 'oct3' && (
        <div className="secret-sprinkles" aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => (
            <i key={index} style={{ '--i': index }} />
          ))}
        </div>
      )}
      {!calm && code === 'fetch' && (
        <div aria-hidden="true" className="secret-rain">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ '--lane': ((i * 37) % 97) + '%', '--n': i }}>
              fetch
            </i>
          ))}
        </div>
      )}
      {code === 'burn' && !calm && (
        <div className="secret-ember" aria-hidden="true" />
      )}
    </div>
  )
}
