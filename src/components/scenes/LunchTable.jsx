import { Egg } from '../../design/Egg'
import { useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SceneLeaf } from './SceneShell'
import { BookTitle } from '../extras/Title'
import { MediaSlot } from '../book/MediaSlot'
import { FilmImage } from '../book/FilmImage'
import { Clip } from './Clip'
import { useStyle } from '../extras/Style'
import { Doodle, FilmStrip, Stamp } from '../../design/ornaments'
import { HintNote } from '../../design/HintNote'
import { useDrag } from '../../hooks/useDrag'
import { pointInRect } from '../../utils/design'
import { getGateVerdict } from '../../utils/field'
import { lunchTables, refusalFrames } from '../../data/cafeteria'
import './lunch-table.css'

const reset = () => ({ x: 0, y: 0 })
const mapLink = (params) =>
  params.get('view') === 'map' ||
  params.get('chapter') === 'lunch-map' ||
  params.get('scene') === 'lunch-map' ||
  (params.get('p') === '15' && !params.has('chapter'))

function SeatingPlan({ still, openMap }) {
  const hint = useId()
  const [table, choose] = useState(() => (openMap ? lunchTables[4] : null))
  const [target, aim] = useState(0)
  const seats = useRef([])
  const drag = useDrag({
    disabled: still,
    snapPosition: reset,
    onDrop: (_, point) => {
      const index = seats.current.findIndex(
        (seat) => seat && pointInRect(point, seat.getBoundingClientRect()),
      )
      if (index >= 0) select(index)
    },
  })
  function select(index) {
    aim(index)
    choose(lunchTables[index])
  }
  function onKeyDown(event) {
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }
    if (!Object.hasOwn(steps, event.key)) return
    event.preventDefault()
    aim((i) => (i + steps[event.key] + lunchTables.length) % lunchTables.length)
  }
  return (
    <>
      <HintNote id={hint}>
        Drag Cady to a table, or tap a table to seat her.
      </HintNote>
      <div
        className="lunch-plan"
        role="group"
        aria-label="Seating plan"
        aria-describedby={hint}
        data-local-keys=""
      >
        <div className="serving-menu">
          <Doodle name="milk-carton" />
          <span>Serving line</span>
          <span aria-hidden="true">→</span>
        </div>
        <button
          {...drag}
          type="button"
          className="cady-seat paper-invite"
          disabled={still}
          aria-label={
            'Cady’s seat token. Selected table: ' + lunchTables[target].name
          }
          aria-describedby={hint}
          onKeyDown={onKeyDown}
          onClick={(event) => {
            if (event.detail === 0) select(target)
          }}
        >
          <FilmImage id="cady-heron/portrait" alt="" sizes="64px" />
          <span>Cady</span>
        </button>
        <div className="cafeteria-tables">
          {lunchTables.map((item, i) => (
            <button
              key={item.id}
              ref={(node) => {
                seats.current[i] = node
              }}
              type="button"
              disabled={still}
              data-target={target === i}
              aria-pressed={table?.id === item.id}
              onClick={() => select(i)}
            >
              <i className="table-chairs" aria-hidden="true" />
              {item.portrait ? (
                <FilmImage id={item.portrait} alt="" sizes="60px" />
              ) : (
                <span className="lunch-table-emblem" aria-hidden="true">
                  {item.emblem}
                </span>
              )}
              <strong>{item.name}</strong>
            </button>
          ))}
        </div>
        {table && (
          <div
            key={table.id}
            className="lunch-result"
            role="status"
            data-offer={!!table.seat}
          >
            {table.frame ? (
              <MediaSlot id={table.frame} sizes="245px" />
            ) : (
              <span className="result-emblem" aria-hidden="true">
                {table.emblem}
              </span>
            )}
            <div>
              <Stamp>
                {table.seat ? '✓ Seat saved' : '× Try another table'}
              </Stamp>
              <p>{table.note}</p>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

function RefusalReel({ still }) {
  const { pink } = useStyle()
  const [stamped, stamp] = useState(false)
  const target = useRef(null)
  const allowed = pink || stamped
  const { verdict } = getGateVerdict({ pink: allowed })
  const drag = useDrag({
    disabled: still,
    snapPosition: reset,
    onDrop: (_, point) => {
      if (
        target.current &&
        pointInRect(point, target.current.getBoundingClientRect())
      )
        stamp(true)
    },
  })
  return (
    <>
      <div className="refusal-drop" ref={target} data-pass={allowed}>
        <FilmStrip label="Regina is turned away at lunch">
          {refusalFrames.map((id, i) => (
            <li key={id}>
              <FilmImage id={id} sizes="(max-width: 690px) 39vw, 180px" />
              <span className="frame-mark" aria-hidden="true">
                {i === refusalFrames.length - 1 ? '×' : '→'}
              </span>
            </li>
          ))}
        </FilmStrip>
      </div>
      <Egg id="chair" className="empty-chair" disabled={still}>
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M7 11V4h10v7M5 12h14v4H5zM6 16l-1 5m13-5 1 5" />
        </svg>
      </Egg>
      <div className="lunch-pass" data-local-keys="">
        <button
          {...drag}
          type="button"
          className="lunch-pass-card paper-invite"
          aria-pressed={stamped}
          disabled={still}
          onClick={(event) => {
            if (event.detail === 0) stamp((value) => !value)
          }}
        >
          <Doodle name="ticket" />
          <span>Pink Pass</span>
        </button>
        <div>
          <button
            type="button"
            disabled={still}
            onClick={() => stamp((value) => !value)}
          >
            {stamped ? 'Remove pass' : 'Stamp the pass'}
          </button>
          <p role="status">{verdict}</p>
        </div>
      </div>
    </>
  )
}

export default function LunchTable({ still }) {
  const [params] = useSearchParams()
  return (
    <>
      <SceneLeaf theme="tray" className="cafeteria-leaf">
        <BookTitle plain as="h1">
          The Lunch Table
        </BookTitle>
        <SeatingPlan
          key={String(mapLink(params))}
          still={still}
          openMap={mapLink(params)}
        />
        <Clip
          video="MribRQNEPLQ"
          title="The invitation"
          source="Paramount Movies"
        />
      </SceneLeaf>
      <SceneLeaf theme="tray" className="refusal-leaf">
        <BookTitle plain as="h2">
          The rules turn
        </BookTitle>
        <RefusalReel still={still} />
        <Clip video="W8_POt2KlfQ" title="The rules turn" source="Movieclips" />
      </SceneLeaf>
    </>
  )
}
