export const flipZ = { base: 1, flipper: 3, shade: 4 }

const leaf = (spread, leafIndex) =>
  spread && {
    spreadId: spread.id,
    leafIndex,
    mode: 'still',
    key: spread.id + ':' + (spread.part ?? 0) + ':' + leafIndex,
    spread,
  }

// Base slots are disjoint from the sheet. A cut only shows the destination.
export function facesFor(
  from,
  to,
  direction,
  { single = false, fromLeaf = 0, toLeaf = 0 } = {},
) {
  const atRest = !from || !to || direction === 'jump'
  if (atRest || single) {
    return {
      base: (single ? (atRest ? [toLeaf] : []) : [0, 1])
        .map((index) => leaf(to, index))
        .filter(Boolean),
      front: atRest ? null : leaf(from, fromLeaf),
      back: atRest ? null : leaf(to, toLeaf),
    }
  }
  const forward = direction === 'forward'
  return {
    base: forward ? [leaf(from, 0), leaf(to, 1)] : [leaf(to, 0), leaf(from, 1)],
    front: leaf(from, Number(forward)),
    back: leaf(to, Number(!forward)),
  }
}
