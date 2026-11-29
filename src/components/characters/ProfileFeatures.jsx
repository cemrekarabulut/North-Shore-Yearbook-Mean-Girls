import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { clamp, snap } from '../../utils/design'
import { useDrag } from '../../hooks/useDrag'
import { cadyPrints } from '../../data/profilePrints'
import { FilmImage } from '../book/FilmImage'
import { spreadLink } from '../book/chapters'

const reset = () => ({ x: 0, y: 0 })

function DragRail({ options, index, select, label }) {
  const rail = useRef(null)
  const drag = useDrag({
    snapPosition: reset,
    onDrop: (_, pointer) => {
      const { left, width } = rail.current.getBoundingClientRect()
      const positions = options.map((_, i) => (i + 0.5) / options.length)
      select(positions.indexOf(snap((pointer.x - left) / width, positions)))
    },
  })

  function onKeyDown(event) {
    const steps = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }
    if (!(event.key in steps) && !['Home', 'End'].includes(event.key)) return
    event.preventDefault()
    select(
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? options.length - 1
          : clamp(index + steps[event.key], 0, options.length - 1),
    )
  }

  return (
    <div
      className="profile-rail"
      data-local-keys=""
      ref={rail}
      style={{ '--steps': options.length }}
    >
      {options.map((option, i) => (
        <button
          type="button"
          key={option}
          aria-pressed={index === i}
          onClick={() => select(i)}
        >
          {option}
        </button>
      ))}
      <button
        {...drag}
        type="button"
        className="profile-rail-grip paper-invite"
        style={{ '--stop': index }}
        aria-label={label}
        role="slider"
        aria-valuemin={1}
        aria-valuemax={options.length}
        aria-valuenow={index + 1}
        aria-valuetext={options[index]}
        onKeyDown={onKeyDown}
      >
        <span aria-hidden="true">↔</span>
      </button>
    </div>
  )
}

const whispers = [
  ['Regina', 'regina-george', 'First, tell Regina.'],
  ['Cady', 'cady-heron', 'Now Cady knows.'],
  ['Jason', 'jason', 'The secret made it around.'],
]

function CadyStrip() {
  const [index, select] = useState(0)
  const [label, frame] = cadyPrints[index]
  return (
    <section
      className="profile-object cady-strip"
      data-phase={index}
      aria-label="Cady's film strip"
    >
      <span className="profile-hint">Slide the film</span>
      <FilmImage key={frame} id={frame} sizes="260px" />
      <DragRail
        options={cadyPrints.map(([title]) => title)}
        index={index}
        select={select}
        label="Move through Cady’s story"
      />
      <output>{label}</output>
    </section>
  )
}

function GretchenWire() {
  const [index, select] = useState(0)
  return (
    <section
      className="profile-object whisper-wire"
      aria-label="Gretchen’s whisper chain"
    >
      <span className="profile-hint">Drag the whisper</span>
      <div className="whisper-portraits">
        {whispers.map(([name, id], i) => (
          <div key={id} data-received={i === index}>
            <FilmImage id={id + '/portrait'} sizes="72px" alt="" />
            <span>{name}</span>
          </div>
        ))}
      </div>
      <DragRail
        options={whispers.map(([name]) => name)}
        index={index}
        select={select}
        label="Whisper to a friend"
      />
      <output>{whispers[index][2]}</output>
    </section>
  )
}

function ReginaStamp() {
  const [verdict, setVerdict] = useState('')
  const slip = useRef(null)
  const drag = useDrag({
    snapPosition: reset,
    onDrop: (_, point) => {
      const area = slip.current.getBoundingClientRect()
      if (
        point.x >= area.left &&
        point.x <= area.right &&
        point.y >= area.top &&
        point.y <= area.bottom
      )
        mark()
    },
  })
  function mark() {
    setVerdict((value) =>
      value === 'Seat saved' ? 'Seat denied' : 'Seat saved',
    )
  }
  return (
    <section
      className="profile-object regina-stamp"
      aria-label="Regina’s table invitation"
    >
      <button
        {...drag}
        type="button"
        className="paper-invite"
        onClick={(event) => {
          if (event.detail === 0) mark()
        }}
      >
        Drag the stamp
      </button>
      <div className="regina-stamp-slip" ref={slip} aria-live="polite">
        <b key={verdict}>{verdict || 'North Shore · Seat ticket'}</b>
        <button type="button" onClick={mark}>
          Stamp
        </button>
      </div>
    </section>
  )
}

const tables = [
  'Freshmen',
  'ROTC guys',
  'Preps',
  'JV jocks',
  'Janis & Damian',
  'The Plastics',
]

function JanisMap() {
  const [edition, replay] = useState(0)
  return (
    <section
      className="profile-object janis-map"
      aria-label="Janis’s lunch map"
    >
      <svg
        key={edition}
        viewBox="0 0 300 123"
        role="img"
        aria-label={tables.join(', ')}
      >
        <path
          className="janis-ink"
          pathLength="1"
          d="M12 28H288V111H12ZM30 74Q88 52 143 77T270 77"
        />
        {tables.map((label, i) => (
          <text key={label} x={50 + (i % 3) * 100} y={i < 3 ? 53 : 97}>
            {label}
          </text>
        ))}
      </svg>
      <button type="button" onClick={() => replay((n) => n + 1)}>
        Replay the map
      </button>
      <Link to={spreadLink('lunch-map')}>Open Lunch Map</Link>
    </section>
  )
}

function DamianStage() {
  const [index, select] = useState(1)
  return (
    <section
      className="profile-object damian-stage"
      aria-label="Damian’s spotlight"
    >
      <div className="spotlight-marks" aria-hidden="true">
        {['♪', '★', '♫'].map((mark, i) => (
          <span key={mark} data-lit={index === i}>
            {mark}
          </span>
        ))}
      </div>
      <DragRail
        options={['Left', 'Center', 'Right']}
        index={index}
        select={select}
        label="Aim the spotlight"
      />
      <output>{['Left', 'Center', 'Right'][index]} spotlight</output>
    </section>
  )
}

const features = {
  'regina-george': ReginaStamp,
  'cady-heron': CadyStrip,
  'gretchen-wieners': GretchenWire,
  'janis-ian': JanisMap,
  'damian-leigh': DamianStage,
}

export function ProfileFeature({ id }) {
  const Feature = features[id]
  if (Feature) return <Feature />
  if (id !== 'karen-smith') return null
  return (
    <Link className="forecast-postcard" to={spreadLink('forecast')}>
      <span className="forecast-postcard-screen" aria-hidden="true">
        ☁
      </span>
      <span>
        <strong>Open Karen’s Forecast</strong>
        <small>School weather desk</small>
      </span>
    </Link>
  )
}
