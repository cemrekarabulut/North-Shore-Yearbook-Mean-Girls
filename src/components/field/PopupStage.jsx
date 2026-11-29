import { Egg } from '../../design/Egg'
import { useEffect, useRef, useState } from 'react'
import { SceneLeaf } from '../scenes/SceneShell'
import { BookTitle } from '../extras/Title'
import { FilmImage } from '../book/FilmImage'
import { useStyle } from '../extras/Style'
import { Doodle } from '../../design/ornaments'
import { bezierPoint, paperAngle } from '../../utils/design'
import './popup-stage.css'

const guests = [
  ['Regina', 'regina-george'],
  ['Gretchen', 'gretchen-wieners'],
  ['Karen', 'karen-smith'],
  ['Janis', 'janis-ian'],
  ['Damian', 'damian-leigh'],
]
const svgNamespace = 'http://www.w3.org/2000/svg'

function Tiara() {
  return (
    <svg viewBox="0 0 192 95" className="prom-tiara" aria-hidden="true">
      <path
        className="tiara-outline"
        d="M10 75 24 41l19 15L61 21l14 22L96 7l21 36 14-22 18 35 19-15 14 34L168 86H24Z"
      />
      <path
        className="tiara-arch"
        d="M17 71Q96 58 175 71l-7 12H24Z M30 60 61 31 81 56 96 19l15 37 20-25 31 29"
      />
      <path
        className="tiara-ruby"
        d="m96 28 9 14-9 13-9-13Z m-42 12 6 8-6 8-6-8Z m84 0 6 8-6 8-6-8Z"
      />
      {[24, 61, 96, 131, 168].map((x, i) => (
        <circle key={x} cx={x} cy={[41, 21, 7, 21, 41][i]} r="4" />
      ))}
      {[40, 62, 84, 108, 130, 152].map((x) => (
        <circle key={x} cx={x} cy="75" r="2.6" />
      ))}
    </svg>
  )
}

function DanceLights({ disabled }) {
  return (
    <div className="dance-lights">
      <svg viewBox="0 0 380 30" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 1Q190 57 380 1" />
        {Array.from({ length: 9 }, (_, index) => {
          const x = 14 + 44 * index
          const t = x / 380
          return <circle key={x} cx={x} cy={2 + 112 * t * (1 - t)} r="2.3" />
        })}
      </svg>
      <Egg id="disco" className="disco-egg" disabled={disabled}>
        <Doodle name="disco-ball" />
      </Egg>
    </div>
  )
}

function stagePoint(element) {
  const rect = element?.getBoundingClientRect()
  return rect?.width && rect.height
    ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    : null
}

function svgElement(name, attributes) {
  const element = document.createElementNS(svgNamespace, name)
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, value)
  return element
}

// Mask the photo rectangles so a shard can cross a spread without crossing a face.
function shardLayer() {
  const layer = svgElement('svg', {
    class: 'prom-flight',
    'aria-hidden': 'true',
  })
  const mask = svgElement('mask', {
    id: 'prom-frame-mask',
    maskUnits: 'userSpaceOnUse',
  })
  mask.append(
    svgElement('rect', { width: '100%', height: '100%', fill: 'white' }),
  )
  for (const photo of document.querySelectorAll(
    '.prom-stage img, .prom-guests img',
  )) {
    const { left, top, width, height } = photo.getBoundingClientRect()
    if (width && height)
      mask.append(
        svgElement('rect', { x: left, y: top, width, height, fill: 'black' }),
      )
  }
  const group = svgElement('g', { mask: 'url(#prom-frame-mask)' })
  layer.append(mask, group)
  document.body.append(layer)
  return { layer, group }
}

function flyShard(group, origin, destination, index) {
  const piece = svgElement('path', {
    d: 'M4 0 11 3 8 14 0 10Z',
    fill: '#efc278',
  })
  group.append(piece)
  const rise = 65 + index * 9
  const arc = [
    origin,
    { x: origin.x + 38, y: origin.y - rise },
    { x: destination.x - 56, y: destination.y - rise },
    destination,
  ]
  const points = Array.from({ length: 15 }, (_, frame) => {
    const progress = frame / 14
    const { x, y } = bezierPoint(...arc, progress)
    return {
      transform: `translate(${x}px, ${y}px) rotate(${progress * 235}deg)`,
    }
  })
  const animation = piece.animate(points, {
    duration: 500,
    delay: index * 55,
    fill: 'backwards',
  })
  animation.finished.then(
    () => piece.remove(),
    () => piece.remove(),
  )
  return animation
}

export function PopupStage({ staticPreview = false, still = false }) {
  const { calm } = useStyle()
  const [broken, setBroken] = useState(false)
  const origin = useRef(null)
  const guestsRef = useRef([])
  const animations = useRef([])
  const locked = staticPreview || still

  useEffect(() => {
    return () => animations.current.forEach((animation) => animation.cancel())
  }, [])

  function resetCrown() {
    animations.current.forEach((animation) => animation.cancel())
    setBroken(false)
  }

  function breakCrown() {
    if (locked || broken) return
    setBroken(true)
    const start = stagePoint(origin.current)
    if (!start || calm || !HTMLElement.prototype.animate) return
    const destinations = guestsRef.current.map(stagePoint)
    if (!destinations.some(Boolean)) return
    const { layer, group } = shardLayer()
    animations.current = destinations.flatMap((end, index) =>
      end ? [flyShard(group, start, end, index)] : [],
    )
    Promise.allSettled(animations.current.map(({ finished }) => finished)).then(
      () => layer.remove(),
    )
  }

  return (
    <>
      <SceneLeaf theme="fling" className="fling-ballroom">
        <DanceLights disabled={locked} />
        <BookTitle plain>Spring Fling</BookTitle>
        <figure className="prom-stage">
          <FilmImage
            id="spring-fling/on-stage"
            priority={!staticPreview}
            sizes="(max-width:690px) 85vw, 405px"
          />
        </figure>
        <div className="prom-prop" data-broken={broken}>
          <div className="prom-crown" ref={origin}>
            <Tiara />
          </div>
          <button
            type="button"
            className="prom-break paper-invite"
            disabled={locked}
            onClick={broken ? resetCrown : breakCrown}
          >
            {broken ? 'Reset crown' : 'Break it'}
          </button>
        </div>
        <small className="prom-credit">
          Mean Girls (2004) · Paramount Pictures
        </small>
      </SceneLeaf>
      <SceneLeaf theme="fling" className="fling-audience">
        <FilmImage
          id="spring-fling/crowd"
          className="prom-crowd"
          alt=""
          sizes="430px"
        />
        <div className="prom-balloons">
          <Doodle name="balloon" />
          <Doodle name="balloon" />
        </div>
        <BookTitle plain as="h2">
          Share the spotlight
        </BookTitle>
        <div className="prom-counter" data-complete={broken}>
          {guests.map(([name]) => (
            <i key={name} aria-hidden="true" />
          ))}
          <span role="status">{broken ? '5 / 5 shared' : '0 / 5 shared'}</span>
        </div>
        <ul className="prom-guests" data-shared={broken}>
          {guests.map(([name, id], index) => (
            <li
              key={id}
              style={{
                '--paper-angle': paperAngle(index) + 'deg',
                '--i': index,
              }}
            >
              <FilmImage
                id={id + '/portrait'}
                alt=""
                sizes="(max-width:690px) 23vw, 132px"
              />
              <span className="prom-name">
                {name}
                <i
                  ref={(node) => {
                    guestsRef.current[index] = node
                  }}
                  aria-hidden="true"
                />
              </span>
            </li>
          ))}
        </ul>
      </SceneLeaf>
    </>
  )
}
