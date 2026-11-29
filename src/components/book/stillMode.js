import { createContext, useContext, useSyncExternalStore } from 'react'

export const StillContext = createContext(false)
export const LeafActivityContext = createContext(null)

export function useStill() {
  return useContext(StillContext)
}

const noSubscription = () => () => {}

export function useActiveLeaf(index) {
  const activity = useContext(LeafActivityContext)
  return useSyncExternalStore(
    activity?.subscribe ?? noSubscription,
    () => activity?.isActive(index) ?? false,
    () => false,
  )
}
