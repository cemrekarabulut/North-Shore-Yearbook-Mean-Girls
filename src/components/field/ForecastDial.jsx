import { useRef } from 'react'
import { useDrag } from '../../hooks/useDrag'
import { clamp } from '../../utils/design'

export function ForecastDial({
  label,
  value,
  max,
  step = 1,
  status,
  disabled,
  onChange,
}) {
  const track = useRef(null)
  function choose(point) {
    const { left, width } = track.current.getBoundingClientRect()
    const raw = clamp((point - left) / width, 0, 1) * max
    onChange(clamp(Math.round(raw / step) * step, 0, max))
  }
  const drag = useDrag({
    disabled,
    snapPosition: () => ({ x: 0, y: 0 }),
    onDrop: (_, point) => choose(point.x),
  })
  return (
    <div className="forecast-control" data-local-keys="">
      <span>
        {label} · {status}
      </span>
      <div
        className="forecast-track"
        ref={track}
        onClick={(event) => {
          if (!disabled && event.target === event.currentTarget)
            choose(event.clientX)
        }}
      >
        <button
          {...drag}
          type="button"
          role="slider"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={status}
          disabled={disabled}
          className="forecast-knob"
          style={{ '--stop': (value / max) * 100 + '%' }}
          onKeyDown={(event) => {
            const direction = {
              ArrowLeft: -1,
              ArrowDown: -1,
              ArrowRight: 1,
              ArrowUp: 1,
            }[event.key]
            if (!direction && !['Home', 'End'].includes(event.key)) return
            event.preventDefault()
            onChange(
              event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? max
                  : clamp(value + step * direction, 0, max),
            )
          }}
        >
          <span aria-hidden="true">●</span>
        </button>
      </div>
    </div>
  )
}
