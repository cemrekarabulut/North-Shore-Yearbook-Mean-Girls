export function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value))
}

// In a tie, keep the first stop so mouse and keyboard select the same target.
export function snap(value, stops) {
  return stops.reduce(
    (nearest, stop) =>
      Math.abs(stop - value) < Math.abs(nearest - value) ? stop : nearest,
    stops[0] ?? value,
  )
}

export function seededRandom(seed) {
  let state = seed >>> 0
  return () => {
    // Small deterministic generator for paper angles and decorative motion.
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function paperAngle(index) {
  // Mix the index before the first sample so neighbouring elements vary.
  const random = seededRandom(Math.imul(index + 1, 2654435761))
  return Math.round((random() * 6 - 3) * 10) / 10
}

export function bezierPoint(start, controlA, controlB, end, progress) {
  const t = clamp(progress, 0, 1)
  const u = 1 - t
  function coordinate(axis) {
    return (
      u ** 3 * start[axis] +
      3 * u ** 2 * t * controlA[axis] +
      3 * u * t ** 2 * controlB[axis] +
      t ** 3 * end[axis]
    )
  }
  return { x: coordinate('x'), y: coordinate('y') }
}

// WCAG relative luminance for the six-digit hex colours in the world registry.
function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((pair) => {
      const channel = parseInt(pair, 16) / 255
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4
    })
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

export function contrastRatio(a, b) {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

// Origin is the element's settled position. Start and pointer are viewport coordinates.
export function dragOffset(origin, start, pointer) {
  return {
    x: origin.x + pointer.x - start.x,
    y: origin.y + pointer.y - start.y,
  }
}

// Drop zones are measured at release time so scrolling and resizing stay safe.
export function pointInRect(point, rect) {
  return point.x >= rect.left && point.x <= rect.right &&
    point.y >= rect.top && point.y <= rect.bottom
}
