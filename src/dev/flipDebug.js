export function flipDebugOptions(params) {
  if (!import.meta.env.DEV)
    return { debug: false, perf: false, scale: 1, freeze: null }
  const outer = new URLSearchParams(window.location.search)
  const read = (name) => params.get(name) ?? outer.get(name)
  const scale = Number(read('flipslow'))
  const frame = read('flipfreeze')
  const freeze =
    frame !== null && frame.trim() && Number.isFinite(Number(frame))
      ? Math.min(1, Math.max(0, Number(frame)))
      : null
  return {
    freeze,
    debug: read('flipdebug') === '1',
    perf: read('flipperf') === '1',
    scale: scale >= 1 ? Math.min(scale, 20) : 1,
  }
}
