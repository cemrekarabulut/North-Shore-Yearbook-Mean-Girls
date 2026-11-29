import { useStill } from '../book/stillMode'
import { BookTitle } from '../extras/Title'
import { useState, useEffect, useRef, useContext } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import {
  beats,
  people,
  edgeTypes,
  getRelationshipsAt,
} from '../../data/relationshipTimeline'
import { SceneLeaf } from '../scenes/SceneShell'
import { QualityContext } from '../groups/Quality'
import { MediaSlot } from './MediaSlot'
import manifest from '../../data/film-manifest.json'

const stamps = [
  'TRANSFER',
  'FIRST FRIENDS',
  'INVITED',
  'DRESS CODE',
  'OCT 03',
  'FALLOUT',
  'DOUBLE AGENT',
  'CONFIDANTE',
  'FRENEMIES',
  'LOOSE ENDS',
  'MAKING AMENDS',
]
const frames = [
  null,
  'map/janis-tour',
  'lunch-invite/02',
  'pink/first-wednesday',
  'aaron/group',
  'halloween/party-wide',
  null,
  null,
  null,
  null,
  null,
]
// Coordinates are percentages in a portrait evidence board. Every string shares its photo's coordinates.
const pins = {
  janis: [17, 22],
  damian: [17, 53],
  regina: [68, 17],
  karen: [85, 41],
  gretchen: [69, 68],
  aaron: [33, 86],
}
const cadyPath = [
  [36, 68],
  [33, 40],
  [46, 43],
  [59, 41],
  [45, 60],
  [32, 39],
  [46, 43],
  [59, 41],
  [62, 42],
  [36, 66],
  [43, 52],
]
function yarn(a, b, type) {
  const [x, y] = a,
    [u, v] = b,
    m = (x + u) / 2,
    n = (y + v) / 2
  if (type === 'enemy')
    return (
      'M ' +
      x +
      ' ' +
      y +
      ' L ' +
      (m - 3) +
      ' ' +
      (n + 3) +
      ' ' +
      (m + 2) +
      ' ' +
      (n - 2) +
      ' ' +
      u +
      ' ' +
      v
    )
  return 'M ' + x + ' ' + y + ' Q ' + m + ' ' + (n + 8) + ' ' + u + ' ' + v
}
export function FriendshipGraph() {
  const still = useStill()
  const ref = useRef(null)
  const [minute, setMinute] = useState(0),
    [play, setPlay] = useState(false)
  const reduced = useReducedMotion(),
    { quality } = useContext(QualityContext)
  const beat = getRelationshipsAt(minute),
    idx = beats.indexOf(beat),
    points = { ...pins, cady: cadyPath[idx] }
  function seek(value) {
    setMinute(value)
    setPlay(false)
  }
  useEffect(() => {
    if (!play || still) return
    const timer = setInterval(() => {
      if (
        document.hidden ||
        !Array.from(ref.current?.parentElement.children || []).some(
          (el) => el.dataset.paused !== 'true' && el.getClientRects().length,
        )
      )
        return
      setMinute((m) => Math.min(97, m + 1))
    }, 450)
    return () => clearInterval(timer)
  }, [play, still])
  useEffect(() => {
    if (minute === 97) setPlay(false)
  }, [minute])
  const optionalFrame = 'threads/beat-' + String(idx + 1).padStart(2, '0')
  const imageKey = manifest[optionalFrame] ? optionalFrame : frames[idx]
  const previous = beats[idx - 1]?.edges || []
  const cut = previous.find(
    ([a, b, t]) =>
      !beat.edges.some(([x, y, k]) => x === a && y === b && k === t),
  )
  return (
    <>
      <SceneLeaf index={0} theme="board" leafRef={ref}>
        <BookTitle as="h1">
          Friendship Threads
        </BookTitle>
        <div className="evidence">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {beat.edges.map(([a, b, t]) => {
              const [x, y] = points[a],
                [u, v] = points[b]
              return (
                <g key={a + b + t}>
                  <path
                    pathLength="1"
                    className={'yarn ' + t}
                    d={yarn(points[a], points[b], t)}
                  />
                  {['crush', 'fake'].includes(t) && (
                    <text x={(x + u) / 2} y={(y + v) / 2 + 4}>
                      {edgeTypes[t][1]}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
          {people.map(([id, name, slug]) => {
            const [x, y] = points[id],
              photo = manifest[slug + '/portrait']
            return (
              <Link
                key={id}
                className="pinned-photo"
                style={{ left: x + '%', top: y + '%' }}
                to={'/characters/' + slug}
              >
                <img
                  src={photo.variants[0].src}
                  width={photo.variants[0].width}
                  height={photo.variants[0].height}
                  alt={name}
                  loading="lazy"
                  decoding="async"
                />
                <span>{name}</span>
              </Link>
            )
          })}
          {cut && !reduced && !still && quality === 'cinematic' && (
            <i
              key={idx}
              className="snip"
              aria-hidden="true"
              style={{
                left: (points[cut[0]][0] + points[cut[1]][0]) / 2 + '%',
                top: (points[cut[0]][1] + points[cut[1]][1]) / 2 + '%',
              }}
            >
              ✂
            </i>
          )}
        </div>
        <p className="legend">
          Solid pink · allies　⚡ rivals　◌ false friends　♥ crush
        </p>
      </SceneLeaf>
      <SceneLeaf index={1} theme="board">
        <BookTitle as="h2">{beat.title}</BookTitle>
        <div className="evidence-note">
          <b>{stamps[idx]}</b>
          <p>{beat.summary}</p>
          <strong>Cady’s side · {beat.side}</strong>
        </div>
        {imageKey && (
          <MediaSlot id={imageKey} caption={manifest[imageKey]?.alt} />
        )}
        <label className="vhs-track">
          Approximate story time · {minute} min
          <input
            type="range"
            min="0"
            max="97"
            value={minute}
            onChange={(e) => seek(+e.target.value)}
          />
        </label>
        <div className="beat-marks">
          {beats.map((b, i) => (
            <button
              key={b.minute}
              aria-label={b.title + ', minute ' + b.minute}
              aria-pressed={i === idx}
              onClick={() => seek(b.minute)}
            >
              {b.minute}′
            </button>
          ))}
        </div>
        <div className="play-keys">
          <button disabled={!idx} onClick={() => seek(beats[idx - 1].minute)}>
            ‹ Previous
          </button>
          <button
            onClick={() => {
              if (minute === 97) setMinute(0)
              setPlay(!play)
            }}
          >
            {play ? 'Pause' : 'Play the story'}
          </button>
          <button
            disabled={idx === beats.length - 1}
            onClick={() => seek(beats[idx + 1].minute)}
          >
            Next ›
          </button>
        </div>
        <ul className="bond-list">
          {beat.edges.map(([a, b, t]) => (
            <li key={a + b}>
              {a} &amp; {b} · {t === 'fake' ? 'false friends' : t}
            </li>
          ))}
        </ul>
      </SceneLeaf>
    </>
  )
}
