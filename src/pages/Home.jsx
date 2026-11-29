import { lazy, Suspense } from 'react'
const Cover = lazy(() => import('../components/book/Cover').then(module => ({ default: module.Cover })))
import { StateScreen } from '../components/ui'
import { preloadLeaf } from '../components/book/leafLoaders'
import { usePageFlip } from '../hooks/usePageFlip'

// The cover does not need the reader's rendering code until the book opens.
const Reader = lazy(() => import('./Reader'))

// The reader and its requested chapter can download in parallel.
export function preloadReader(page) {
  return Promise.all([import('./Reader'), preloadLeaf(page)])
}

export function Home() {
  // Keep navigation state mounted across cover and reader transitions.
  const flipState = usePageFlip()
  if (!flipState.page) return <Suspense fallback={<div className="cover-stage" aria-busy="true" />}><Cover /></Suspense>
  return (
    <Suspense
      fallback={
        <section className="reader" aria-busy="true">
          <div className="spread surface reader-loading">
            <StateScreen kind="loading" detail="Opening the book…" />
          </div>
        </section>
      }
    >
      <Reader {...flipState} />
    </Suspense>
  )
}
