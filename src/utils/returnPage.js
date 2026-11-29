// Keep only internal book URLs; never redirect to an external address.
export function bookReturn(pathname, search, page, previous) {
  return pathname === '/' && page > 0 ? '/' + search : previous
}
export function safeBookReturn(value, fallback) {
  return typeof value === 'string' && /^\/\?[^#]*$/.test(value) ? value : fallback
}
