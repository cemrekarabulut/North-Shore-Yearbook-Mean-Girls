const leaf = (spread, leafIndex) =>
  spread && {
    spreadId: spread.id,
    leafIndex,
    key: spread.id + ':' + (spread.part ?? 0) + ':' + leafIndex,
    spread,
  }

// Spread IDs stay separate from positions. A jump has destination paper only.
export function facesFor(
  from,
  to,
  direction,
  { single = false, fromLeaf = 0, toLeaf = 0 } = {},
) {
  const destination = (single ? [toLeaf] : [0, 1])
    .map((index) => leaf(to, index))
    .filter(Boolean)
  if (!from || !to || direction === 'jump') {
    return { stationary: null, front: null, back: null, under: destination }
  }
  const forward = direction === 'forward'
  const frontIndex = single ? fromLeaf : Number(forward)
  const backIndex = single ? toLeaf : Number(!forward)
  return {
    stationary: single ? null : leaf(from, 1 - frontIndex),
    front: leaf(from, frontIndex),
    back: leaf(to, backIndex),
    under: destination,
  }
}
