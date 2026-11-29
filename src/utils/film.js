export const plasticsNames = ['Regina', 'Gretchen', 'Karen', 'Cady']
export function filmKey(id) {
  if (id === 'plastics') return 'plastics/group'
  if (id.startsWith('character-')) return id.slice(10) + '/portrait'
  return id
}
export function findPrint(records, id) {
  const item = records[filmKey(id)]
  return item?.credit && item.variants?.length ? item : null
}
export function hotspotPoint(x, y, rect) {
  if (rect.width <= 0 || rect.height <= 0) return null
  const percent = (value, origin, length) =>
    Math.round(
      Math.max(0, Math.min(100, (100 * (value - origin)) / length)) * 100,
    ) / 100
  return {
    x: percent(x, rect.left, rect.width),
    y: percent(y, rect.top, rect.height),
  }
}
export function srcSet(print) {
  return print.variants.map((v) => v.src + ' ' + v.width + 'w').join(', ')
}

// Match the paper's padding and the width of the actual printed image.
export const printSizes = '(max-width:690px) calc(92vw - 64px), (max-width:1200px) calc(40vw - 28px), 420px'
export const heroSizes = '(max-width:690px) calc(82vw - 54px), (max-width:1200px) calc(36vw - 30px), 375px'
export const portraitSizes = '(max-width:690px) calc(22vw - 15px), (max-width:1200px) calc(10vw - 12px), 100px'
export const lunchSizes = '(max-width:690px) calc(43vw - 32px), (max-width:1200px) calc(20vw - 24px), 200px'
