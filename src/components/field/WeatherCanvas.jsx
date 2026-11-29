import { useEffect, useRef, useState } from 'react'
import { useActiveLeaf } from '../book/stillMode'
import { createField, stepField, drawField } from './weather-canvas'

function ActiveSky({ layers, lite = false, reduced = false }) {
  const canvas = useRef(null)
  const active = useActiveLeaf(0)
  const key = JSON.stringify(layers)

  useEffect(() => {
    if (!active) return
    const element = canvas.current
    const ctx = element.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = 0
    let height = 0
    let field
    let frame = 0
    let last

    const leaf = element.closest('.leaf')
    function draw(now) {
      if (leaf?.dataset.active !== 'true') return
      const delta =
        last === undefined ? 0.016 : Math.min((now - last) / 1000, 0.05)
      last = now
      stepField(field, delta, width, height, layers.windy)
      drawField(ctx, field, layers, width, height)
      if (!reduced) frame = requestAnimationFrame(draw)
    }

    const size = new ResizeObserver(([{ contentRect }]) => {
      const { width: nextWidth, height: nextHeight } = contentRect
      if (!nextWidth || !nextHeight) return
      cancelAnimationFrame(frame)
      width = nextWidth
      height = nextHeight
      element.width = Math.round(width * dpr)
      element.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      field = createField(layers, width, height, lite)
      last = undefined
      frame = requestAnimationFrame(draw)
    })
    size.observe(element)

    // The activity flag covers page turns, offscreen leaves and hidden tabs.
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
    }
    // The weather state recreates an equivalent layers object when the clock updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, key, lite, reduced])

  return <canvas ref={canvas} className="tv-canvas" aria-hidden="true" />
}

// Static paper faces keep the CSS sky art and never mount a canvas.
export function WeatherCanvas({ still, ...props }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    if (!still) setMounted(true)
  }, [still])
  return still || !mounted ? null : <ActiveSky {...props} />
}
