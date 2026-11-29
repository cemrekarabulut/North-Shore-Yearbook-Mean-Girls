import '../living-book.css'
import { MarginNote } from '../components/extras/Title'
import { Sticker, Tape } from '../design/ornaments'
import { SceneCut } from '../components/extras/Effects'
import { useStyle } from '../components/extras/Style'
import { lazy, Suspense, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Leaves } from '../components/book/Leaves'
import { spreads } from '../components/book/chapters'

const LayoutAudit = import.meta.env.DEV
  ? lazy(() => import('../dev/LayoutAudit'))
  : null

function Half({ position, right }) {
  return (
    <div className={'half ' + (right ? 'right-half' : 'left-half')}>
      <Leaves page={Math.floor(position / 2)} still staticPreview />
    </div>
  )
}
export default function Reader({ page, side, single, flip, turn }) {
  const prefs = useStyle()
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
        className={'spread surface ' + (side ? 'show-right' : 'show-left')}
        data-opening={!!flip}
        onPointerDown={start}
        onPointerUp={end}
        onPointerCancel={() => (drag.current = null)}
      >
        <Leaves key={page} page={page} still={!!flip} />

        {flip?.kind === 'cut' && (
          <SceneCut
            key={flip.to}
            mood={spreads[page - 1].theme}
            lite={prefs.calm}
          />
        )}
        {flip?.kind === 'flip' && (
          <div
            className={'flip-layer ' + (flip.forward ? 'forward' : 'backward')}
            inert
            aria-hidden="true"
            key={flip.from + '-' + flip.to}
          >
            {!single && (
              <div className="stationary">
                <Half position={flip.from} right={!flip.forward} />
              </div>
            )}
            <div className="turning-sheet">
              <div className="face">
                <Half
                  position={flip.from}
                  right={single ? !!(flip.from % 2) : flip.forward}
                />
              </div>
              <div className="face reverse">
                <Half
                  position={flip.to}
                  right={single ? !!(flip.to % 2) : !flip.forward}
                />
              </div>
            </div>
          </div>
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
        <MarginNote chapter={spreads[page - 1].id} />
      </div>
      <div className="page-controls">
        <button onClick={() => requestTurn(-1)}>‹ Previous</button>
        <div className="page-sticker" aria-live="polite">
          <Sticker>
            {single
              ? 'Page ' + (page * 2 - 1 + side)
              : 'Pages ' + (page * 2 - 1) + ' – ' + page * 2}
          </Sticker>
        </div>
        {page < spreads.length || (single && !side) ? (
          <button onClick={() => requestTurn(1)}>Turn page ›</button>
        ) : (
          <Link to="/">Close book</Link>
        )}
      </div>
    </section>
  )
}
