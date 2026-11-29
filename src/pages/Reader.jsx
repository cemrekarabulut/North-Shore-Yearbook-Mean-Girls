import '../living-book.css'
import { MarginNote } from '../components/extras/Title'
import { Sticker, Tape } from '../design/ornaments'
import { SceneCut } from '../components/extras/Effects'
import { useStyle } from '../components/extras/Style'
import { lazy, memo, Suspense, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { LeafView } from '../components/book/Leaves'
import { spreads } from '../components/book/chapters'
import { facesFor, flipZ } from '../utils/flipFaces'
import './flip-papers.css'
import './still.css'

const LayoutAudit = import.meta.env.DEV
  ? lazy(() => import('../dev/LayoutAudit'))
  : null

// Reuse mounted paper content when only the enclosing animation phase changes.
const PaperLeaf = memo(LeafView)

function FaceLeaf({ face, role, debug, z }) {
  return (
    <PaperLeaf
      spread={face.spread}
      leaf={face.leafIndex}
      mode={face.mode}
      debug={debug}
      role={role}
      z={z}
    />
  )
}

function FlipPapers({ flip, single, debug, calm, scale, finished }) {
  const from = spreads[Math.floor(flip.from / 2) - 1]
  const to = spreads[Math.floor(flip.to / 2) - 1]
  const direction =
    flip.kind === 'flip' ? (flip.forward ? 'forward' : 'backward') : 'jump'
  const options = { single, fromLeaf: flip.from % 2, toLeaf: flip.to % 2 }
  const faces = facesFor(from, to, direction, options)

  function animationEnd(event) {
    if (
      ['paper-turn', 'paper-crossfade', 'cut-opacity'].includes(
        event.animationName,
      )
    )
      finished()
  }

  return (
    <div
      className="flip-papers"
      data-phase={flip.stage}
      data-direction={direction}
      onAnimationEnd={animationEnd}
    >
      {/* Yalnızca --paper-height ölçmek için gerekir; ölçüm prep'te biter, run'da yer tutmasın. */}
      {flip.stage === 'prep' && (
        <div className="flip-metrics" inert aria-hidden="true">
          <PaperLeaf
            spread={to}
            leaf={single ? options.toLeaf : null}
            mode="still"
          />
        </div>
      )}
      <div
        className={'flip-base ' + (flip.kind === 'fade' ? 'is-fade' : '')}
        style={{ zIndex: flipZ.base }}
      >
        {faces.base.map((face, index) => (
          <div className="flip-slot" key={face.key}>
            <FaceLeaf
              face={face}
              debug={debug}
              role={single ? 'base' : index ? 'base-right' : 'base-left'}
              z={flipZ.base}
            />
          </div>
        ))}
      </div>
      {faces.front && (
        <div className="flip-stage" style={{ zIndex: flipZ.flipper }}>
          <div className="flipper">
            <div className="face front">
              <FaceLeaf
                face={faces.front}
                debug={debug}
                role="front"
                z={flipZ.flipper}
              />
              <i className="flip-shade" aria-hidden="true">
                {debug && (
                  <span className="flip-label" data-flip-face="shade">
                    shade · z{flipZ.shade}
                  </span>
                )}
              </i>
            </div>
            <div className="face back">
              <FaceLeaf
                face={faces.back}
                debug={debug}
                role="back"
                z={flipZ.flipper}
              />
              <i className="flip-shade" aria-hidden="true">
                {debug && (
                  <span className="flip-label" data-flip-face="shade">
                    shade · z{flipZ.shade}
                  </span>
                )}
              </i>
            </div>
          </div>
        </div>
      )}
      {flip.kind === 'cut' && flip.stage === 'run' && (
        <div className="cut-overlay" style={{ zIndex: flipZ.shade }}>
          <SceneCut mood={to.theme} lite={calm} scale={scale} />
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
  freeze,
  finish,
}) {
  const prefs = useStyle()
  const measurement =
    import.meta.env.DEV &&
    new URLSearchParams(location.search).get('flipmeasure')
  const livePage = shownPage || page
  const liveSide = single && (shownPage ? shownSide : side)
  const turning = flip?.stage === 'prep' || flip?.stage === 'run'
  const surface = useRef(null)
  useLayoutEffect(() => {
    const element = surface.current
    const metrics = element?.querySelector('.flip-metrics')
    if (flip?.stage !== 'prep' || !metrics) return
    element.style.setProperty(
      '--paper-height',
      Math.max(metrics.offsetHeight, 1) + 'px',
    )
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
        data-opening={!!flip}
        data-paper-turn={turning ? flip.kind : undefined}
        data-paper-phase={turning ? flip.stage : undefined}
        data-frozen={freeze !== null || undefined}
        data-flip-debug={debug || undefined}
        data-flip-kind={debug ? flip?.kind : undefined}
        data-flip-ready={debug ? flip?.readiness : undefined}
        style={{
          '--flip-duration': 0.75 * scale + 's',
          '--paper-fade': 0.15 * scale + 's',
          '--freeze-delay': -(freeze ?? 0) * 0.75 * scale + 's',
        }}
        onPointerDown={start}
        onPointerUp={end}
        onPointerCancel={() => (drag.current = null)}
      >
        <LeafView
          key={livePage}
          spread={spreads[livePage - 1]}
          mode={measurement === 'still' ? 'still' : 'live'}
          measure={!!measurement}
          active={flip?.stage !== 'run'}
          debug={debug}
          role="live"
          z={0}
        />
        {turning && (
          <FlipPapers
            flip={flip}
            debug={debug}
            single={single}
            calm={prefs.calm}
            scale={scale}
            finished={finish}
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
