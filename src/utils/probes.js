import { loadArchive } from '../services/wikimedia.js'
import { evanston, loadForecast } from '../services/openMeteo.js'

// One-click checks for the credits demonstration. Each probe runs the same loader
// the real page uses and reports what a reader would see:
//   ready    the live service answered
//   snapshot the live service failed and a saved copy answered
//   error    nothing answered, so the page shows its Retry slip
// `tmdbLoad` is passed in so this file stays free of Vite-only environment reads.
const probes = {
  async wikimedia({ signal }) {
    const { records, status } = await loadArchive('soundtrack', [], signal)
    if (status === 'ready')
      return { state: 'ready', detail: `Live Wikipedia returned ${records.length} soundtrack rows.` }
    if (status === 'snapshot')
      return {
        state: 'snapshot',
        detail: `Wikipedia failed, so the bundled snapshot answered with ${records.length} rows.`,
      }
    return {
      state: 'error',
      detail: 'Wikipedia and the snapshot both failed. Soundtrack shows a Retry slip.',
    }
  },
  async 'open-meteo'({ signal }) {
    try {
      const forecast = await loadForecast(evanston, signal)
      return { state: 'ready', detail: `Live forecast received for ${forecast.name}.` }
    } catch (error) {
      if (signal.aborted) throw error
      return {
        state: 'snapshot',
        detail: 'The forecast failed, so Karen’s Forecast shows its saved Evanston outlook.',
      }
    }
  },
  async tmdb({ signal, tmdbLoad }) {
    try {
      const { status } = await tmdbLoad({ signal, force: true })
      return status === 'ready'
        ? { state: 'ready', detail: 'TMDB returned fresh film data.' }
        : { state: 'snapshot', detail: 'TMDB failed, so a saved copy of the film data answered.' }
    } catch (error) {
      if (signal.aborted) throw error
      const reasons = {
        'missing-key': 'No TMDB key is configured. The ticket and call sheet stay visible and the page asks for setup.',
        unauthorized: 'TMDB rejected the key. The Reel shows a Retry slip.',
        'rate-limited': 'TMDB asked for a long wait. The Reel shows a Retry slip.',
      }
      return {
        state: 'error',
        detail: reasons[error.status] || 'TMDB failed and nothing was saved. The Reel shows a Retry slip.',
      }
    }
  },
}

export async function runProbe(id, options) {
  const started = performance.now()
  const result = await probes[id](options)
  return { ...result, ms: Math.round(performance.now() - started) }
}
