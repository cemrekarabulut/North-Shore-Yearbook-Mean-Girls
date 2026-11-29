import '../living-book.css'
import { MarginNote } from '../components/extras/Title'
import { Sticker, Tape } from '../design/ornaments'
import { SceneCut } from '../components/extras/Effects'
import { useStyle } from '../components/extras/Style'
import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Leaves } from '../components/book/Leaves'
import { spreads } from '../components/book/chapters'
import { StillLeaf } from '../components/book/StillLeaf'
import { facesFor } from '../utils/flipFaces'
import './flip-papers.css'

const LayoutAudit = import.meta.env.DEV
  ? lazy(() => import('../dev/LayoutAudit'))
  : null

function Half({ face, debug, role }) {
  return (
    <div className="half" data-role={role}>
      <StillLeaf key={face.key} face={face} debug={debug} role={role} />
    </div>
  )
}

function FlipPapers({ flip, single, debug, calm, scale }) {
  const from = spreads[Math.floor(flip.from / 2) - 1]
  const to = spreads[Math.floor(flip.to / 2) - 1]
  const direction =
    flip.kind === 'flip' && flip.stage !== 'reveal'
      ? flip.forward
        ? 'forward'
        : 'backward'
      : 'jump'
  const faces = facesFor(from, to, direction, {
    single,
    fromLeaf: flip.from % 2,
    toLeaf: flip.to % 2,
  })
  return (
    <div
      className="flip-papers"
      data-phase={flip.stage}
      inert
      aria-hidden="true"
    >
      <div className={'flip-under ' + (flip.kind === 'fade' ? 'is-fade' : '')}>
        {faces.under.map((face) => (
          <StillLeaf key={face.key} face={face} debug={debug} role="under" />
        ))}
      </div>
      {flip.kind === 'cut' && flip.stage === 'run' && (
        <SceneCut mood={to.theme} lite={calm} scale={scale} />
      )}
      {faces.front && (
        <div className={'flip-layer ' + direction} data-phase={flip.stage}>
          {faces.stationary && (
            <div className="stationary">
              <Half
                key={faces.stationary.key}
                face={faces.stationary}
                debug={debug}
                role="stationary"
              />
            </div>
          )}
          <div className="turning-sheet">
            <div className="face">
              <Half
                key={faces.front.key}
                face={faces.front}
                debug={debug}
                role="front"
              />
            </div>
            <div className="face reverse">
              <Half
                key={faces.back.key}
                face={faces.back}
                debug={debug}
                role="back"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Reader({
  page,
  side,
  shownPage,
  shownSide,
  single,
  flip,
  turn,
  debug,
  scale,
}) {
  const prefs = useStyle()
  const livePage = shownPage || page
  const liveSide = shownPage ? shownSide : side
  const turning = flip?.stage === 'start' || flip?.stage === 'run'
  const revealing = flip?.stage === 'reveal'
  const surface = useRef(null)
  useLayoutEffect(() => {
    if (flip?.stage === 'prepare' && surface.current) {
      // Preserve the outgoing surface box until the final paint. The content
      // can then reflow to its natural height while the top binding stays put.
      surface.current.style.setProperty(
        '--paper-height',
        surface.current.offsetHeight + 'px',
      )
    }
  }, [flip?.stage])
  const requestTurn = turn
  const drag = useRef(null)
  const suppressClick = useRef(false)
  function start(e) {
    if (
      e.target.closest(
        'a,button:not(.corner),input,iframe,summary,select,[data-local-keys],[data-paper-drag]',
      )
    )
      return
    suppressClick.current = false
    if (e.target.closest('.corner')) e.target.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  function end(e) {
    if (!drag.current) return
    if (drag.current.id !== e.pointerId) return
    const dx = e.clientX - drag.current.x,
      dy = e.clientY - drag.current.y
    drag.current = null
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      suppressClick.current = true
      requestTurn(dx < 0 ? 1 : -1)
    }
  }
  return (
    <section className="reader">
      {LayoutAudit &&
        (new URLSearchParams(location.search).get('layout') === '1' ||
          new URLSearchParams(location.hash.split('?')[1]).get('layout') ===
            '1') && (
          <Suspense fallback={null}>
            <LayoutAudit page={page * 2 + side} />
          </Suspense>
        )}
      <div
        className={'spread surface ' + (liveSide ? 'show-right' : 'show-left')}
        ref={surface}
        data-opening={!!flip && !revealing}
        data-paper-turn={turning ? flip.kind : undefined}
        data-paper-phase={turning ? flip.stage : undefined}
        data-flip-debug={debug || undefined}
        data-flip-kind={debug ? flip?.kind : undefined}
        style={
          scale > 1
            ? {
                '--flip-duration': 0.75 * scale + 's',
                '--paper-fade': 0.15 * scale + 's',
              }
            : undefined
        }
        onPointerDown={start}
        onPointerUp={end}
        onPointerCancel={() => (drag.current = null)}
      >
        <Leaves key={livePage} page={livePage} quiet={!!flip && !revealing} />
        {(turning || revealing) && (
          <FlipPapers
            flip={flip}
            debug={debug}
            single={single}
            calm={prefs.calm}
            scale={scale}
          />
        )}
        <button
          className="corner prev"
          aria-label="Turn previous page"
          onClick={() => {
            if (!suppressClick.current) requestTurn(-1)
            suppressClick.current = false
          }}
        />
        {(page < spreads.length || (single && !side)) && (
          <button
            className="corner next"
            aria-label="Turn next page"
            onClick={() => {
              if (!suppressClick.current) requestTurn(1)
              suppressClick.current = false
            }}
          />
        )}
      </div>
      <div className="reader-margin" data-scrapbook-margin="">
        <Tape />
        <MarginNote chapter={spreads[livePage - 1].id} />
      </div>
      <div className="page-controls">
        <button aria-disabled={!!flip} onClick={() => requestTurn(-1)}>
          ‹ Previous
        </button>
        <div className="page-sticker" aria-live="polite">
          <Sticker>
            {single
              ? 'Page ' + (page * 2 - 1 + side)
              : 'Pages ' + (page * 2 - 1) + ' – ' + page * 2}
          </Sticker>
        </div>
        {page < spreads.length || (single && !side) ? (
          <button aria-disabled={!!flip} onClick={() => requestTurn(1)}>
            Turn page ›
          </button>
        ) : (
          <Link to="/">Close book</Link>
        )}
      </div>
    </section>
  )
}
