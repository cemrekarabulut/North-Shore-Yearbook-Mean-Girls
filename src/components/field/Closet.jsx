import { useRef, useState } from 'react'
import { clothes, togglePiece } from '../../data/closet'
import './closet.css'
import { useDrag } from '../../hooks/useDrag'
import { pointInRect } from '../../utils/design'

export function Garment({ id, pink = false }) {
  const garment = clothes[id]
  if (!garment) return null
  return (
    <svg
      className="garment"
      data-pink={pink}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <path d={garment[1]} />
      <path className="garment-shine" d="m21 23 7-8" />
    </svg>
  )
}

const origin = () => ({ x: 0, y: 0 })

function ClosetPiece({ id, active, still, pink, change, destination }) {
  const drag = useDrag({
    disabled: still,
    snapPosition: origin,
    onActivate: () => change(id),
    onDrop: (_, point) => {
      if (
        destination.current &&
        pointInRect(point, destination.current.getBoundingClientRect())
      )
        change(id)
    },
  })
  return (
    <button
      {...drag}
      type="button"
      className="closet-piece" data-enter=""
      disabled={still}
      aria-label={(active ? 'Remove ' : 'Add ') + clothes[id][0]}
    >
      <Garment id={id} pink={pink} />
    </button>
  )
}

// Tap, keyboard activation and dragging all write to the same board state.
export function Closet({
  recommended,
  pink = false,
  fixed = false,
  still = false,
}) {
  const [added, setAdded] = useState(recommended)
  const [pinkPieces, setPinkPieces] = useState([])
  const count = added.filter((id) => pink || pinkPieces.includes(id)).length
  const change = (id) => {
    if (!still) setAdded((old) => togglePiece(old, id))
  }
  const board = useRef(null)
  const rail = useRef(null)
  function piece(id, active) {
    return (
      <ClosetPiece
        key={id}
        id={id}
        active={active}
        still={still}
        pink={pink || pinkPieces.includes(id)}
        change={change}
        destination={active ? rail : board}
      />
    )
  }
  return (
    <div className="closet" data-local-keys>
      <div className="closet-board" ref={board}>
        {(fixed ? recommended : added).map((id) =>
          fixed ? (
            <span key={id} aria-label={clothes[id][0]} role="img">
              <Garment id={id} pink={pink} />
            </span>
          ) : (
            piece(id, true)
          ),
        )}
      </div>
      {!fixed && (
        <>
          <div className="closet-rail" ref={rail}>
            {Object.keys(clothes)
              .filter((id) => !added.includes(id))
              .map((id) => piece(id, false))}
          </div>
          {!pink && (
            <button
              className="closet-tint"
              disabled={still || !added.length}
              onClick={() => setPinkPieces(count === added.length ? [] : added)}
            >
              Pink wash
            </button>
          )}
          <label className="closet-meter">
            Pink-o-meter{' '}
            <meter min={0} max={added.length || 1} value={count}>
              {count}
            </meter>
          </label>
        </>
      )}
    </div>
  )
}
