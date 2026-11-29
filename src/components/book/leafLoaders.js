import { lazy } from 'react'
import { spreads } from './chapters.js'

// Share each promise between early route discovery and React.lazy.
function preloadLazy(load) {
  let promise
  let loaded
  const start = () =>
    promise ||= load().then((module) => {
      loaded = module.default
      return module
    })
  const Component = lazy(start)
  Component.preload = start
  Component.peek = () => loaded
  return Component
}
function preloadNamed(load, name) {
  return preloadLazy(() => load().then(module => ({ default: module[name] })))
}

const GroupSpread = preloadNamed(
  () => import('../groups/GroupSpread'),
  'GroupSpread',
)
const Rulebook = preloadNamed(() => import('./Rulebook'), 'Rulebook')
const FriendshipGraph = preloadNamed(
  () => import('./FriendshipGraph'),
  'FriendshipGraph',
)
const ScenePages = preloadNamed(() => import('../ScenePages'), 'ScenePages')
const WednesdayWardrobe = preloadNamed(
  () => import('./WednesdayWardrobe'),
  'WednesdayWardrobe',
)

const leafRenderers = {
  'film-reel': preloadLazy(() => import('./FilmReel')),
  forecast: preloadLazy(() => import('../field/Forecast')),
  'spring-fling': preloadLazy(() => import('../field/Spring')),
  rulebook: Rulebook,
  friendship: FriendshipGraph,
  'winter-show': ScenePages,
  halloween: preloadLazy(() => import('../scenes/Halloween')),
  'lunch-table': preloadLazy(() => import('../scenes/LunchTable')),
  'passing-notes': WednesdayWardrobe,
  'end-credits': preloadLazy(() => import('./EndCredits')),
  'back-pocket': preloadLazy(() => import('./Pocket')),
  contents: preloadLazy(() => import('./Contents')),
}

export function rendererForSpread(spread) {
  return spread?.group ? GroupSpread : spread?.moment ? ScenePages : leafRenderers[spread?.id]
}
export function rendererFor(page) {
  return rendererForSpread(spreads[page - 1])
}
export function preloadLeaf(page) {
  return rendererFor(page)?.preload()
}
