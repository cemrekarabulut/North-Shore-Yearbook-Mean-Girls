const compositor = new Set([
  'transform',
  'opacity',
  'translate',
  'rotate',
  'scale',
])
const frameMetadata = new Set([
  'offset',
  'computedOffset',
  'easing',
  'composite',
])
const hud = '.perf-hud'

export function inPerfHud(node) {
  const element = node instanceof Element ? node : node?.parentElement
  return Boolean(element?.closest(hud))
}

export function sourceSelector(node) {
  const element = node instanceof Element ? node : node?.parentElement
  if (!element) return null

  const segments = []
  for (let item = element; item; item = item.parentElement) {
    if (item.id) {
      segments.unshift('#' + CSS.escape(item.id))
      break
    }

    let segment = CSS.escape(item.localName)
    const name = item.classList[0]
    if (name) segment += '.' + CSS.escape(name)
    const siblings = item.parentElement?.children
    const matchingType = Array.from(siblings ?? []).filter(
      (sibling) => sibling.localName === item.localName,
    )
    if (matchingType.length > 1)
      segment += ':nth-of-type(' + (matchingType.indexOf(item) + 1) + ')'
    segments.unshift(segment)
  }
  return segments.join(' > ')
}

function onScreen(element) {
  if (!(element instanceof Element) || inPerfHud(element)) return false
  if (
    element.checkVisibility &&
    !element.checkVisibility({
      checkOpacity: true,
      checkVisibilityCSS: true,
      contentVisibilityAuto: true,
    })
  )
    return false

  const box = element.getBoundingClientRect()
  return (
    box.width > 0 &&
    box.height > 0 &&
    box.right > 0 &&
    box.bottom > 0 &&
    box.left < document.documentElement.clientWidth &&
    box.top < document.documentElement.clientHeight
  )
}

export function animationInventory() {
  let running = 0
  const offenders = []

  for (const animation of document.getAnimations()) {
    if (animation.playState !== 'running') continue
    const effect = animation.effect
    const target = effect?.target
    // Some browsers expose a CSSPseudoElement, others expose its originating element.
    const element = target?.element ?? target
    if (!onScreen(element)) continue
    running += 1
    if (!(animation instanceof CSSAnimation) || !effect?.getKeyframes) continue

    const properties = new Set(
      effect
        .getKeyframes()
        .flatMap(Object.keys)
        .filter(
          (property) =>
            !frameMetadata.has(property) && !compositor.has(property),
        ),
    )
    if (!properties.size) continue

    const { iterations } = effect.getTiming()
    const pseudo = effect.pseudoElement ?? target.type ?? ''
    offenders.push({
      selector: sourceSelector(element) + pseudo,
      name: animation.animationName,
      iterations: Number.isFinite(iterations) ? iterations : 'infinite',
      properties: Array.from(properties).sort(),
    })
  }

  // Infinite offenders recur, so show them ahead of one-shot effects.
  offenders.sort(
    (left, right) =>
      Number(right.iterations === 'infinite') -
        Number(left.iterations === 'infinite') ||
      right.properties.length - left.properties.length,
  )

  return {
    running,
    nonCompositor: offenders.length,
    nonCompositorLoops: offenders.filter(
      ({ iterations }) => iterations === 'infinite',
    ).length,
    top: offenders.slice(0, 10),
  }
}

export function imageInventory() {
  // Browsers do not expose decoded bitmap allocation. Completed images with
  // natural dimensions are the proxy, and repeated DOM images are counted.
  const images = Array.from(document.images)
    .filter((img) => img.complete && img.naturalWidth && img.naturalHeight)
    .map((img) => ({
      src: img.currentSrc || img.src,
      width: img.naturalWidth,
      height: img.naturalHeight,
    }))
  const rgbaBytes = images.reduce(
    (sum, { width, height }) => sum + width * height * 4,
    0,
  )
  return { count: images.length, rgbaBytes, images }
}
