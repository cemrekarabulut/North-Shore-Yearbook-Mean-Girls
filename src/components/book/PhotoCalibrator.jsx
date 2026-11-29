import { useEffect, useState } from 'react'
import { findPrint, hotspotPoint } from '../../utils/film'
import manifest from '../../data/film-manifest.json'
function PhotoTargets({ points = {}, names = [] }) {
  return (
    <svg
      className="film-targets"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {names.map((name, i) => {
        const target = points[name]
        if (!target) return null
        const order = names
          .filter((n) => points[n])
          .sort((a, b) => points[a].x - points[b].x)
        const start = ((order.indexOf(name) + 0.5) * 100) / order.length
        return (
          <g key={name} style={{ '--i': i }}>
            <path
              pathLength="1"
              d={`M ${start} 90 Q ${start} 65 ${target.x} ${target.y}`}
              fill="none"
              stroke="#ffecbb"
              strokeWidth=".8"
            />
            <path
              d={`M ${target.x - 1.4} ${target.y + 3.5} L ${target.x} ${target.y} l 1.4 3.5`}
              stroke="#ffecbb"
              fill="none"
              strokeWidth=".8"
            />
            <circle
              cx={target.x}
              cy={target.y}
              r="1.2"
              fill="#923350"
              stroke="white"
              strokeWidth=".5"
            />
            <text x={start} y="96" textAnchor="middle">
              {name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
export function PhotoCalibrator() {
  const [slot, setSlot] = useState('plastics/group')
  const options = Object.keys(manifest).filter(
    (k) => Object.keys(manifest[k].hotspots || {}).length,
  )
  return (
    <>
      <label>
        Annotated photograph{' '}
        <select value={slot} onChange={(e) => setSlot(e.target.value)}>
          {options.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <CalibrationForm key={slot} slot={slot} />
    </>
  )
}
function CalibrationForm({ slot }) {
  const photo = findPrint(manifest, slot)
  const names = Object.keys(photo.hotspots)
  const [file, setFile] = useState(null),
    [local, setLocal] = useState('')
  const [points, setPoints] = useState(photo?.hotspots || {}),
    [name, setName] = useState(names[0]),
    [message, setMessage] = useState('')
  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setLocal(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  const print = photo.variants.at(-1)
  const src = local || print.src
  function place(point) {
    if (!point) return
    setPoints({ ...points, [name]: point })
    setName(names.find((n) => n !== name && !points[n]) || name)
    setMessage('')
  }
  const json = JSON.stringify(points, null, 2)
  return (
    <main className="photo-cal">
      <h1>Photo calibrator</h1>
      <p>
        Select the same uncropped photo used in the book. Mark each target, then
        paste the coordinates into the hotspots field for {slot} in
        credits.json.
      </p>
      <label>
        Preview a local frame
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files[0]
            if (f) {
              setFile(f)
              setPoints({})
              setMessage('')
            }
          }}
        />
      </label>
      <label>
        Target to mark
        <select value={name} onChange={(e) => setName(e.target.value)}>
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      {src && (
        <div
          className="cal-stage"
          onClick={(e) =>
            place(
              hotspotPoint(
                e.clientX,
                e.clientY,
                e.currentTarget.getBoundingClientRect(),
              ),
            )
          }
        >
          <img
            src={src}
            width={print.width}
            height={print.height}
            loading="lazy"
            decoding="async"
            alt="Source photograph for calibration"
          />
          <PhotoTargets points={points} names={names} />
        </div>
      )}
      {['x', 'y'].map((axis) => (
        <label key={axis}>
          {name} · {axis} percent
          <input
            type="number"
            min="0"
            max="100"
            step=".1"
            value={points[name]?.[axis] ?? 50}
            onChange={(e) => {
              setPoints({
                ...points,
                [name]: {
                  x: 50,
                  y: 50,
                  ...points[name],
                  [axis]: Math.min(100, Math.max(0, Number(e.target.value))),
                },
              })
              setMessage('')
            }}
          />
        </label>
      ))}
      <textarea aria-label="Hotspot JSON" readOnly value={json} />
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(json)
            setMessage('Copied.')
          } catch {
            setMessage('Select and copy the JSON above.')
          }
        }}
      >
        Copy JSON
      </button>
      <p role="status">{message}</p>
    </main>
  )
}
