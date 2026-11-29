import { useEffect, useRef, useState } from 'react'
import { createField, stepField, drawField } from './weather-canvas'

// TV ekranının içindeki tek <canvas>. Davranış kuralları:
// - devicePixelRatio en çok 2
// - ekran görünür değilken (IntersectionObserver) veya sekme gizliyken döngü iptal
// - reduced-motion veya still (sayfa çevirme kopyası): tek statik kare
// - unmount olunca her şey temizlenir
function ActiveSky({ layers, lite = false, reduced = false }) {
  const canvas = useRef(null)
  // layers bir nesne; effect'in gereksiz yeniden başlamaması için anahtarını kullanırız.
  const key = JSON.stringify(layers) + lite + reduced

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d')
    if (!ctx) return
    const surface = el.closest('.surface')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0,
      h = 0,
      field = null,
      raf = 0,
      last = 0,
      visible = true
    let turning = surface?.hasAttribute('data-paper-phase') ?? false
    let needsResize = true

    function resize() {
      if (turning) {
        needsResize = true
        return
      }
      needsResize = false
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height) return
      w = box.width
      h = box.height
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      field = createField(layers, w, h, lite)
      // Statik kare: bir kez adımla ve çiz; döngü gerekmez.
      if (reduced) {
        stepField(field, 0.016, w, h, layers.windy)
        drawField(ctx, field, layers, w, h)
      }
    }
    function frame(now) {
      raf = 0
      if (!field || turning || surface?.hasAttribute('data-paper-phase')) return
      const dt = Math.min((now - last) / 1000 || 0.016, 0.05)
      last = now
      stepField(field, dt, w, h, layers.windy)
      drawField(ctx, field, layers, w, h)
      raf = requestAnimationFrame(frame)
    }
    const animated = !reduced
    function sync() {
      const shouldRun = animated && visible && !document.hidden && !turning
      if (shouldRun && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
      if (!shouldRun && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    // Stop scheduling frames entirely until the outgoing leaf is visible again.
    const turnObserver =
      surface &&
      new MutationObserver(() => {
        turning = surface.hasAttribute('data-paper-phase')
        if (!turning && needsResize) resize()
        sync()
      })
    turnObserver?.observe(surface, {
      attributes: true,
      attributeFilter: ['data-paper-phase'],
    })
    resize()
    const sizeObserver = new ResizeObserver(() => {
      resize()
      sync()
    })
    sizeObserver.observe(el)
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    viewObserver.observe(el)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      if (raf) cancelAnimationFrame(raf)
      turnObserver?.disconnect()
      sizeObserver.disconnect()
      viewObserver.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return <canvas ref={canvas} className="tv-canvas" aria-hidden="true" />
}

// The studio gradient and cloud art are present before hydration and in stills.
export function WeatherCanvas({ still, ...props }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    if (!still) setMounted(true)
  }, [still])
  return !still && mounted ? <ActiveSky {...props} /> : null
}
