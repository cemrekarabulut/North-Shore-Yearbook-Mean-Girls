import { useEffect, useState } from 'react'
import { loadActorDetails } from '../services/wikiActors'

const pending = { status: 'loading', article: null }

export function useActorDetails(actor, creditTitle) {
  const [data, setData] = useState(pending)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setData(pending)
    loadActorDetails(actor, controller.signal, attempt > 0, creditTitle).then(
      (result) => {
        if (!controller.signal.aborted) setData(result)
      },
      () => {
        if (!controller.signal.aborted)
          setData({ status: 'error', article: null })
      },
    )
    return () => controller.abort()
  }, [actor, attempt, creditTitle])
  return { ...data, retry: () => setAttempt((value) => value + 1) }
}
