import { useCallback, useEffect, useState } from 'react'
import { createTmdbClient } from '../services/tmdb.js'
import { recordCache, trackedFetch } from '../services/http.js'

// Exported so the credits demonstration can run the same loader as the Film Reel.
export const tmdbClient = createTmdbClient({
  token: import.meta.env.VITE_TMDB_TOKEN,
  apiKey: import.meta.env.VITE_TMDB_API_KEY,
  fetcher: trackedFetch('tmdb'),
  report: (outcome, path) => recordCache('tmdb', '/3/' + path, outcome),
})

export function useTmdb({ enabled = true } = {}) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({
    status: enabled ? 'loading' : 'idle',
    data: null,
  })
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    setState({ status: 'loading', data: null })
    tmdbClient
      .load({ signal: controller.signal, force: attempt > 0 })
      .then((result) => {
        if (!controller.signal.aborted) setState(result)
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ status: error.status || 'error', data: null })
      })
    return () => controller.abort()
  }, [enabled, attempt])
  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
