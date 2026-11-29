import { useLayoutEffect, useRef } from 'react'

// Observe the whole installation once. Its individual pieces use --i for the
// stagger, so mounting many ornaments does not create many timers.
export function useArrival({ enabled = true, worldId } = {}) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element || !enabled || typeof IntersectionObserver === 'undefined')
      return
    element.dataset.arrival = 'waiting'
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      element.dataset.arrival = 'ready'
      observer.disconnect()
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      delete element.dataset.arrival
    }
  }, [enabled, worldId])
  return ref
}
