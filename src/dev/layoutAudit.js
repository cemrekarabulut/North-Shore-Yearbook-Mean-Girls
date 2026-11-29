// Use the union of occupied vertical bands so nested or overlapping art counts once.
export function occupiedRatio(bands, height) {
  if (height <= 0) return 0
  let total = 0
  let edge = 0
  for (const [start, end] of [...bands].sort((a, b) => a[0] - b[0])) {
    const top = Math.max(0, start, edge)
    const bottom = Math.min(height, end)
    if (bottom <= top) continue
    total += bottom - top
    edge = bottom
  }
  return Math.round((100 * total) / height)
}
export function measureLeaf(leaf) {
  const bounds = leaf.getBoundingClientRect()
  const style = getComputedStyle(leaf)
  const padding = parseFloat(style.paddingTop) || 0
  const root = bounds.top + padding
  const contentHeight =
    leaf.clientHeight - padding - (parseFloat(style.paddingBottom) || 0)
  // A grid used only for placement does not occupy the empty space between cards.
  function visibleItems(container) {
    return [...container.children].flatMap((element) => {
      if (
        element.matches('[aria-hidden=true], [hidden], .scene-weather') ||
        !element.getClientRects().length
      )
        return []
      return element.hasAttribute('data-audit-stack')
        ? visibleItems(element)
        : [element]
    })
  }
  const children = visibleItems(leaf)
  const bands = children.map((child) => {
    const rect = child.getBoundingClientRect()
    return [rect.top - root, rect.bottom - root]
  })
  const wordText = [
    ...leaf.querySelectorAll('p, blockquote, figcaption, dd, li'),
  ]
    .filter(
      (element) =>
        element.getClientRects().length &&
        !element.closest('[aria-hidden=true], .sr-only') &&
        !element.querySelector('p, blockquote, figcaption, dd, li'),
    )
    .map((element) => {
      const copy = element.cloneNode(true)
      copy
        .querySelectorAll('.film-credit, [aria-hidden="true"]')
        .forEach((node) => node.remove())
      return copy.textContent.trim()
    })
    .join(' ')
  const words = (wordText.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || [])
    .length
  return {
    fill: occupiedRatio(bands, contentHeight),
    words,
    overflow: leaf.scrollWidth > leaf.clientWidth + 2,
  }
}

export function auditFlags({ fill, words, overflow }) {
  return [
    ...(fill < 45 ? ['low fill'] : []),
    ...(fill > 85 ? ['high fill'] : []),
    ...(words > 35 ? ['text dense'] : []),
    ...(overflow ? ['horizontal spill'] : []),
  ]
}
