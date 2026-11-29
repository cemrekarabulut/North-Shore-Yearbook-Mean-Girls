import { useEffect, useRef, useState } from 'react'
import { watchPerformance } from './perfReport'
import './perf-hud.css'

const format = (value, digits = 1) =>
  value == null ? '—' : value.toFixed(digits)

export default function PerfHud() {
  const monitor = useRef(null)
  const [report, setReport] = useState(null)
  const [notice, setNotice] = useState('')
  const [copiedJson, setCopiedJson] = useState('')
  const [manualCopy, setManualCopy] = useState(false)
  const fallback = useRef(null)

  useEffect(() => {
    monitor.current = watchPerformance(setReport)
    return () => monitor.current?.stop()
  }, [])

  useEffect(() => {
    if (manualCopy) fallback.current?.select()
  }, [manualCopy, copiedJson])

  async function copyReport() {
    if (!monitor.current) return
    const json = JSON.stringify(monitor.current.exportReport(), null, 2)
    setCopiedJson(json)
    try {
      await navigator.clipboard.writeText(json)
      setManualCopy(false)
      setNotice('Report copied.')
    } catch {
      setManualCopy(true)
      setNotice('Clipboard unavailable. Copy the selected report.')
    }
  }

  function reset() {
    monitor.current?.reset()
    setCopiedJson('')
    setManualCopy(false)
    setNotice('Measurements reset.')
  }

  const current = report?.current
  return (
    <aside className="perf-hud" aria-label="Performance HUD">
      <details open>
        <summary>Performance HUD</summary>
        {current ? (
          <div className="perf-hud-body">
            <p>
              <strong>{current.spread}</strong> · {current.phase} ·{' '}
              {report.quality}
            </p>
            <dl className="perf-hud-metrics">
              <dt>FPS (mean / at p95)</dt>
              <dd>
                {format(current.frames.fps)} / {format(current.frames.fpsAtP95)}
              </dd>
              <dt>Frame p50 / p95</dt>
              <dd>
                {format(current.frames.p50)} / {format(current.frames.p95)} ms
              </dd>
              <dt>Frames over 33 ms</dt>
              <dd>
                {current.frames.over33} / {current.frames.samples}
              </dd>
              <dt>Long tasks / long frames</dt>
              <dd>
                {current.longTasks ?? '—'} /{' '}
                {current.longAnimationFrames ?? '—'}
              </dd>
              <dt>Layout shift / largest</dt>
              <dd>
                {format(current.cls, 4)} / {format(current.maxShift, 4)}
              </dd>
              <dt>Non-compositor / running</dt>
              <dd>
                {current.animations?.nonCompositor ?? '—'} /{' '}
                {current.animations?.running ?? '—'}
              </dd>
              <dt>Completed images / RGBA</dt>
              <dd>
                {current.images?.count ?? '—'} /{' '}
                {format(
                  current.images && current.images.rgbaBytes / 1048576,
                  2,
                )}{' '}
                MiB
              </dd>
            </dl>
            <details>
              <summary>Animation offenders</summary>
              {current.animations?.top.length ? (
                <ol>
                  {current.animations.top.map(
                    ({ name, selector, iterations, properties }, i) => (
                      <li key={i}>
                        <strong>{name}</strong> · {iterations} ·{' '}
                        {properties.join(', ')}
                        <code>{selector}</code>
                      </li>
                    ),
                  )}
                </ol>
              ) : (
                <p>No visible CSS offenders in the latest sample.</p>
              )}
            </details>
            <details>
              <summary>Recent long frames and layout shifts</summary>
              <ul>
                {current.entries.map(({ phase, duration, type }, i) => (
                  <li key={'entry-' + i}>
                    {phase} · {type} · {format(duration)} ms
                  </li>
                ))}
                {current.shifts.map(({ value, phase, sources }, i) => (
                  <li key={'shift-' + i}>
                    {phase} · shift {format(value, 4)}
                    {sources.map((selector, index) => (
                      <code key={index}>
                        {selector ?? '(node unavailable)'}
                      </code>
                    ))}
                  </li>
                ))}
              </ul>
            </details>
            <div className="perf-hud-actions">
              <button type="button" onClick={copyReport}>
                Copy report
              </button>
              <button type="button" onClick={reset}>
                Reset
              </button>
              <span role="status">{notice}</span>
            </div>
            {copiedJson && (
              <details open={manualCopy}>
                <summary>Report JSON</summary>
                <textarea
                  aria-label="JSON performance report"
                  ref={fallback}
                  rows={5}
                  readOnly
                  value={copiedJson}
                />
              </details>
            )}
          </div>
        ) : (
          <p>Collecting measurements…</p>
        )}
      </details>
    </aside>
  )
}
