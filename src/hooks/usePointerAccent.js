import { useStill } from '../components/book/stillMode'
import { useEffect, useRef } from 'react'
import { useStyle } from '../components/extras/Style'

// Keep cosmetic motion outside React's render cycle. Only the latest pointer
// location in each frame matters.
export function usePointerAccent(variable, amplitude) {
  const still = useStill()
  const { calm } = useStyle()
  const frame = useRef(null)
  const pending = useRef(null)

  function cancel() {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
  }
  useEffect(() => cancel, [])

  return {
    onPointerMove(event) {
      const leaf = event.currentTarget
      if (
        still || calm ||
        event.pointerType !== 'mouse' ||
        leaf.dataset.active !== 'true'
      )
        return
      pending.current = { leaf, x: event.clientX }
      if (frame.current !== null) return
      frame.current = requestAnimationFrame(() => {
        frame.current = null
        const { leaf: current, x } = pending.current
        if (current.dataset.active !== 'true') return
        const bounds = current.getBoundingClientRect()
        if (bounds.width)
          current.style.setProperty(
            variable,
            ((x - bounds.left) / bounds.width - 0.5) * amplitude + 'px',
          )
      })
    },
    onPointerLeave(event) {
      cancel()
      event.currentTarget.style.removeProperty(variable)
    },
  }
}
