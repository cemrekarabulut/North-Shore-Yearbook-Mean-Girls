import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { sources } from '../../data/sources'
import {
  clearFaults,
  getSnapshot,
  setFault,
  trackedFetch,
} from '../../services/http'
import { runProbe } from '../../utils/probes'
import { StateScreen } from '../ui'

function MakingOf({ still }) {
  const [build, setBuild] = useState(null)
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (still) return
    const controller = new AbortController()
    fail(false)
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(5000),
    ])
    trackedFetch('build-info')(
      import.meta.env.BASE_URL + 'media/build-info.json',
      { signal },
    )
      .then((response) => {
        if (!response.ok) throw Error('Build info unavailable')
        return response.json()
      })
      .then((report) => {
        if (!controller.signal.aborted) setBuild(report)
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true)
      })
    return () => controller.abort()
  }, [still, attempt])
  return (
    <section className="credit-card credit-build">
      <h3>Making of</h3>
      {build ? (
        <>
          <ul className="credit-stack">
            {Object.entries(build.stacks).map(([name, version]) => (
              <li key={name}>
                {name} {version.replace(/^\^/, '')}
              </li>
            ))}
          </ul>
          <p>
            {build.tests.passed}/{build.tests.total} tests passing
            {build.bundle
              ? ' · ' + build.bundle.initialJs.gzipKb + ' kB initial JS (gzip)'
              : ''}
          </p>
        </>
      ) : failed ? (
        <p>
          Build figures unavailable.{' '}
          <button type="button" onClick={() => retry((n) => n + 1)}>
            Retry
          </button>
        </p>
      ) : (
        <p role="status">Loading build figures…</p>
      )}
    </section>
  )
}

function Bloopers({ still }) {
  const [result, setResult] = useState(null)
  const active = useRef(null)
  useEffect(
    () => () => {
      if (active.current) {
        active.current.abort()
        active.current = null
        clearFaults()
      }
    },
    [],
  )
  async function play() {
    if (active.current || still) return
    const controller = new AbortController()
    const before = getSnapshot().log.at(-1)?.id || 0
    active.current = controller
    setResult({ state: 'loading' })
    setFault('open-meteo', 'offline')
    try {
      const report = await runProbe('open-meteo', { signal: controller.signal })
      if (!controller.signal.aborted) {
        const entry = getSnapshot().log.find(
          (item) =>
            item.id > before && item.service === 'open-meteo' && item.injected,
        )
        setResult({ ...report, failed: entry?.outcome === 'network-error' })
      }
    } catch {
      if (!controller.signal.aborted)
        setResult({
          state: 'error',
          detail: 'The demonstration could not run.',
        })
    } finally {
      if (active.current === controller) {
        clearFaults()
        active.current = null
      }
    }
  }
  const loading = result?.state === 'loading'
  return (
    <section className="credit-card">
      <h3>Bloopers</h3>
      <button type="button" onClick={play} disabled={loading}>
        Simulate a failed forecast
      </button>
      {loading ? (
        <StateScreen kind="loading" detail="Calling the weather service…" />
      ) : (
        result && (
          <p role="status">
            {result.failed ? 'Simulated network error. ' : ''}
            {result.detail}
          </p>
        )
      )}
    </section>
  )
}

export function CreditExtras({ still }) {
  return (
    <>
      <MakingOf still={still} />
      <section className="credit-card">
        <h3>Data sources</h3>
        <ul className="credit-data">
          {sources.map(({ id, name, usedBy }) => (
            <li key={id}>
              <strong>{name}</strong>{' '}
              {usedBy.map(([label, link]) => (
                <Link key={link} to={link}>
                  {label}
                </Link>
              ))}
            </li>
          ))}
        </ul>
      </section>
      <Bloopers still={still} />
    </>
  )
}
