import { useEffect, useState } from 'react'
import { evanston, loadForecast } from '../../services/openMeteo'
import snapshot from '../../data/evanston-snapshot.json'
import { temperature, weatherCodeToScene } from '../../data/forecast'

export function SkyCompare({ current, unit, still }) {
  const [on, setOn] = useState(false)
  const [split, setSplit] = useState(50)
  const [reference, setReference] = useState(snapshot)
  useEffect(() => {
    if (!on || still) return
    const controller = new AbortController()
    loadForecast(evanston, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setReference(result)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [on, still])
  function panel(data) {
    const sky = weatherCodeToScene(data.current?.weather_code)
    return (
      <div data-sky={sky.replaceAll(' ', '-')}>
        <strong>{data.name}</strong>
        <span>
          {temperature(data.current.temperature_2m, unit)}°{unit} · {sky}
        </span>
      </div>
    )
  }
  return (
    <div className="sky-compare">
      <button aria-expanded={on} onClick={() => setOn((value) => !value)}>
        Compare skies
      </button>
      {on && (
        <div data-local-keys>
          <div className="sky-split" style={{ '--sky-split': split + '%' }}>
            {panel(reference)}
            {panel(current)}
          </div>
          <label>
            Move the divider
            <input
              type="range"
              min="25"
              max="75"
              value={split}
              onChange={(event) => setSplit(Number(event.target.value))}
            />
          </label>
        </div>
      )}
    </div>
  )
}
