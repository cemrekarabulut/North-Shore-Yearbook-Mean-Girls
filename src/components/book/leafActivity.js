// One observer pair per live spread. Turning copies never start these observers.
export function createLeafActivity() {
  const listeners = new Set()
  let visibleIndices = new Set()
  let enabled = true
  let sync = () => {}

  return {
    isActive(index) {
      return index === undefined
        ? visibleIndices.size > 0
        : visibleIndices.has(index)
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    setEnabled(value) {
      enabled = value
      sync()
    },
    observe(root) {
      const document = root.ownerDocument
      const leaves = new Map()
      sync = () => {
        const visible = new Set()
        for (const [leaf, inView] of leaves) {
          const active = enabled && !document.hidden && inView
          const flag = String(active)
          if (leaf.dataset.active !== flag) leaf.dataset.active = flag
          if (active && leaf.dataset.leafIndex !== undefined)
            visible.add(Number(leaf.dataset.leafIndex))
        }
        const changed =
          visible.size !== visibleIndices.size ||
          [...visible].some((index) => !visibleIndices.has(index))
        if (!changed) return
        visibleIndices = visible
        listeners.forEach((listener) => listener())
      }

      const view = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (leaves.has(entry.target))
            leaves.set(
              entry.target,
              entry.isIntersecting && entry.intersectionRatio > 0,
            )
        }
        sync()
      })
      const size = new ResizeObserver((entries) => {
        for (const { target, contentRect } of entries) {
          const { width, height } = contentRect
          if (!width || !height) continue
          if (target.dataset.active !== 'true' && target.dataset.measured)
            continue
          // Intrinsic sizes exclude the padding and border already on the leaf.
          target.style.setProperty('--leaf-width', width + 'px')
          target.style.setProperty('--leaf-height', height + 'px')
          target.dataset.measured = 'true'
        }
      })

      function track() {
        for (const leaf of leaves.keys()) {
          if (leaf.parentElement === root) continue
          view.unobserve(leaf)
          size.unobserve(leaf)
          leaves.delete(leaf)
        }
        for (const leaf of root.children) {
          if (!leaf.classList.contains('leaf') || leaves.has(leaf)) continue
          leaves.set(leaf, false)
          view.observe(leaf)
          size.observe(leaf)
        }
        sync()
      }

      track()
      // Suspense replaces the loading article with the real leaves in this root.
      const children = new MutationObserver(track)
      children.observe(root, { childList: true })
      document.addEventListener('visibilitychange', sync)

      return () => {
        children.disconnect()
        view.disconnect()
        size.disconnect()
        document.removeEventListener('visibilitychange', sync)
        visibleIndices = new Set()
        sync = () => {}
      }
    },
  }
}
