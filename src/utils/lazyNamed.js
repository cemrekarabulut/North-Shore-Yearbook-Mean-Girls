import { lazy } from 'react'

// React.lazy expects a default export. Keep existing named components reusable.
export function lazyNamed(load, name) {
  return lazy(() => load().then((module) => ({ default: module[name] })))
}
