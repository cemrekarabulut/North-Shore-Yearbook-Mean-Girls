import { Suspense } from 'react'
import { rendererFor } from './leafLoaders'
import { StateScreen } from '../ui'
import { spreads } from './chapters'
import { World } from '../../design/World'

export function Leaves({
  page,
  still,
  staticPreview = false,
  closing = false,
}) {
  const spread = spreads[page - 1]
  const Render = rendererFor(page)
  return (
    <World
      worldId={spread.id}
      className="leaf-set"
      data-mood={spread.theme}
      data-chapter={spread.id}
      data-still={!!still}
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
          still={still}
          staticPreview={staticPreview}
          closing={closing}
        />
      </Suspense>
    </World>
  )
}
