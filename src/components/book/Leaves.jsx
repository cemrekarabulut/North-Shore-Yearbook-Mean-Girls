import { Suspense } from 'react'
import { rendererFor } from './leafLoaders'
import { StateScreen } from '../ui'
import { spreads } from './chapters'
import { World } from '../../design/World'
import { StillContext } from './stillMode'
import { LeafIndexContext } from './LeafFrame'

export function LeafView({
  spread,
  leaf = null,
  mode = 'live',
  debug,
  role,
  z,
  renderer,
  measure = false,
}) {
  const page = spreads.indexOf(spread) + 1
  const Render = renderer || rendererFor(page)
  const still = mode === 'still'
  return (
    <World
      worldId={spread.id}
      className="leaf-set"
      data-mood={spread.theme}
      data-chapter={spread.id}
      data-part={import.meta.env.DEV ? spread.part : undefined}
      data-still={still || undefined}
      data-flip-measure={measure || undefined}
      inert={still || undefined}
      aria-hidden={still || undefined}
    >
      <StillContext.Provider value={still || measure}>
        <LeafIndexContext.Provider value={leaf}>
          <Suspense
            fallback={
              still ? null : (
                <article className="leaf reader-loading">
                  <StateScreen
                    kind="loading"
                    detail={`Opening ${spread.title}…`}
                  />
                </article>
              )
            }
          >
            <Render
              id={spread.id}
              part={spread.part}
              momentId={spread.moment}
            />
          </Suspense>
        </LeafIndexContext.Provider>
      </StillContext.Provider>
      {debug && (
        <span className="flip-label" data-flip-face={role} aria-hidden="true">
          {role} · {spread.id} · {leaf ?? '0/1'} · {mode} · z{z}
        </span>
      )}
    </World>
  )
}
