import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { rendererFor } from './leafLoaders'
import { StateScreen } from '../ui'
import { spreads } from './chapters'
import { World } from '../../design/World'
import { LeafActivityContext, StillContext } from './stillMode'
import { createLeafActivity } from './leafActivity'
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
  active = false,
}) {
  const page = spreads.indexOf(spread) + 1
  const Render = renderer || rendererFor(page)
  const still = mode === 'still'
  const root = useRef(null)
  const activity = useMemo(
    () => (still || measure ? null : createLeafActivity()),
    [still, measure],
  )
  useLayoutEffect(() => activity?.observe(root.current), [activity])
  useLayoutEffect(() => activity?.setEnabled(active), [activity, active])

  return (
    <World
      ref={root}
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
        <LeafActivityContext.Provider value={activity}>
          <LeafIndexContext.Provider value={leaf}>
            <Suspense
              fallback={
                still ? null : (
                  <article className="leaf reader-loading" data-active="false">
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
        </LeafActivityContext.Provider>
      </StillContext.Provider>
      {debug && (
        <span className="flip-label" data-flip-face={role} aria-hidden="true">
          {role} · {spread.id} · {leaf ?? '0/1'} · {mode} · z{z}
        </span>
      )}
    </World>
  )
}
