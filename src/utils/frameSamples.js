// Keep the newest 120 deltas. A circular buffer avoids shifting every frame.
export function frameWindow(limit = 120) {
  const deltas = new Float64Array(limit)
  let count = 0
  let next = 0

  return {
    add(delta) {
      deltas[next] = delta
      next = (next + 1) % limit
      count = Math.min(count + 1, limit)
    },
    clear() {
      count = 0
      next = 0
    },
    values() {
      return Array.from(deltas.subarray(0, count))
    },
  }
}

export function frameStats(deltas) {
  const sorted = deltas.slice().sort((left, right) => left - right)
  const percentile = (fraction) =>
    sorted[Math.ceil(sorted.length * fraction) - 1] ?? null
  const p50 = percentile(0.5)
  const p95 = percentile(0.95)
  const total = deltas.reduce((sum, delta) => sum + delta, 0)

  return {
    samples: deltas.length,
    fps: total ? (1000 * deltas.length) / total : null,
    fpsAtP95: p95 ? 1000 / p95 : null,
    p50,
    p95,
    over33: deltas.filter((delta) => delta > 33).length,
  }
}
