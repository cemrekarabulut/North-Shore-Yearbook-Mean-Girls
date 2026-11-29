import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { rendererForSpread } from './leafLoaders'
import { StateScreen } from '../ui'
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
  source = false,
  active = false,
}) {
  const Lazy = rendererForSpread(spread)
  // A preloaded module can paint immediately, including in the first prep frame.
  const Prepared = useMemo(() => Lazy.peek() || Lazy, [Lazy])
  const Render = renderer || Prepared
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
      data-turn-source={source || undefined}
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
