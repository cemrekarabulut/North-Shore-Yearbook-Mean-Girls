import { useStill } from '../components/book/stillMode'
import { useSyncExternalStore } from 'react'
const query = '(prefers-reduced-motion: reduce)'
function subscribe(change) {
  const media = matchMedia(query)
  media.addEventListener('change', change)
  return () => media.removeEventListener('change', change)
}
export function useReducedMotion() {
  const still = useStill()
  return useSyncExternalStore(still ? () => () => {} : subscribe, () => matchMedia(query).matches, () => false)
}
