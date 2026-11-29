import { profileWorlds, spreadWorlds, worldProperties } from './worlds'

// Works with the reader's existing DOM so the page-flip and pause hooks still
// see the same leaf structure during a turn.
export function World({
  as: Element = 'div',
  worldId,
  profile = false,
  ...props
}) {
  const world = (profile ? profileWorlds : spreadWorlds)[worldId]
  return (
    <Element
      {...props}
      data-world={worldId}
      data-material={world.material}
      data-world-motion={world.motion}
      style={{ ...worldProperties(world), ...props.style }}
    />
  )
}
