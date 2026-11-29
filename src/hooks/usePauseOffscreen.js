import { useEffect, useRef } from 'react'
export function usePauseOffscreen(page, route) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver) return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        entry.target.dataset.paused = String(!entry.isIntersecting)
    })
    const selector = '.leaf-set > article,.profile-folio,.cover-stage,.dictionary-index'
    const root = ref.current
    function observeTree(node) {
      if (node.nodeType !== 1) return
      if (node.matches(selector) && !node.closest('[data-still]')) observer.observe(node)
      node.querySelectorAll(selector).forEach(el => { if (!el.closest('[data-still]')) observer.observe(el) })
    }
    observeTree(root)
    // Lazy spreads replace their loading leaf after the route has settled.
    const changes = new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes) observeTree(node)
    })
    changes.observe(root, { subtree: true, childList: true })
    return () => {
      changes.disconnect()
      observer.disconnect()
    }
  }, [page, route])
  return ref
}
