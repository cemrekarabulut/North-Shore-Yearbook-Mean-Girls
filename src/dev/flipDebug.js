export function flipDebugOptions(params) {
  if (!import.meta.env.DEV) return { debug: false, scale: 1 }
  const outer = new URLSearchParams(window.location.search)
  const read = (name) => params.get(name) ?? outer.get(name)
  const scale = Number(read('flipslow'))
  return {
    debug: read('flipdebug') === '1',
    scale: scale >= 1 ? Math.min(scale, 20) : 1,
  }
}
