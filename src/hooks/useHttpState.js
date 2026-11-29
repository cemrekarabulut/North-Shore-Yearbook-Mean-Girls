import { useSyncExternalStore } from 'react'
import { getSnapshot, subscribe } from '../services/http'

// Live view of the request log and any active outtakes.
export function useHttpState() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
