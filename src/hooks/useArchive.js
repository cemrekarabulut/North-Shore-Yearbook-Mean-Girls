import { useCallback, useEffect, useState } from 'react'
import { characters } from '../data/editorial'
import { loadArchive } from '../services/wikimedia'

export function useArchive(key, enabled = true) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ records: [], status: 'loading' })

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const { signal } = controller
    setState((previous) => ({ ...previous, status: 'loading' }))
    loadArchive(key, characters, signal).then(
      (result) => {
        if (!signal.aborted) setState(result)
      },
      () => {
        if (!signal.aborted) setState({ records: [], status: 'error' })
      },
    )
    return () => controller.abort()
  }, [key, attempt, enabled])

  const retry = useCallback(() => setAttempt((previous) => previous + 1), [])
  return { ...state, retry }
}
