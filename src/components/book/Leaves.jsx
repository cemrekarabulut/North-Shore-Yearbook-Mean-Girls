import { Suspense } from 'react'
import { rendererFor } from './leafLoaders'
import { StateScreen } from '../ui'
import { spreads } from './chapters'
import { World } from '../../design/World'

export function Leaves({ page, quiet = false }) {
  const spread = spreads[page - 1]
  const Render = rendererFor(page)
  return (
    <World
      worldId={spread.id}
      className="leaf-set"
      data-mood={spread.theme}
      data-chapter={spread.id}
      data-still={quiet}
    >
      <Suspense
        fallback={
          <article className="leaf reader-loading">
            <StateScreen kind="loading" detail={`Opening ${spread.title}…`} />
          </article>
        }
      >
        <Render
          id={spread.id}
          momentId={spread.moment}
          part={spread.part}
          still={quiet}
        />
      </Suspense>
    </World>
  )
}
