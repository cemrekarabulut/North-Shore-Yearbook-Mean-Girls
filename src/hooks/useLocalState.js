import { useStill } from '../components/book/stillMode'
import { useEffect, useState } from 'react'

export function useLocalState(key, initialValue, normalize = (value) => value) {
  const still = useStill()
  const [value, setValue] = useState(() => {
    const fallback = typeof initialValue === 'function' ? initialValue() : initialValue
    try {
      const saved = localStorage.getItem(key)
      return saved ? normalize(JSON.parse(saved)) : fallback
    } catch {
      return fallback
    }
  })
  useEffect(() => {
    if (still) return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // A private browser may deny durable storage; the current session still works.
    }
  }, [key, value, still])
  return [value, setValue]
}
