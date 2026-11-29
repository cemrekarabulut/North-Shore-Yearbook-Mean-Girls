import { useStill } from '../components/book/stillMode'
import { useEffect, useRef } from 'react'
import { dragOffset } from '../utils/design'

const point = (event) => ({ x: event.clientX, y: event.clientY })
const startAtZero = { x: 0, y: 0 }
const keepPosition = (position) => position

// A draggable control opts in with {...dragProps}. CSS handles the visual
// lift. Pass snapPosition to settle on a stop and onDrop to commit the result.
export function useDrag({
  disabled = false,
  snapPosition = keepPosition,
  onDrop,
  onActivate,
} = {}) {
  const still = useStill()
  const position = useRef(startAtZero)
  const gesture = useRef(null)
  const frame = useRef(null)
  const pending = useRef(null)
  const dragClick = useRef(false)

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
    },
    [],
  )

  function paint(element, offset) {
    element.style.setProperty('--drag-x', offset.x + 'px')
    element.style.setProperty('--drag-y', offset.y + 'px')
  }

  function onPointerDown(event) {
    if (still || disabled || gesture.current || event.button !== 0) return
    event.stopPropagation()
    const element = event.currentTarget
    dragClick.current = false
    element.setPointerCapture(event.pointerId)
    element.dataset.dragging = 'true'
    gesture.current = {
      id: event.pointerId,
      start: point(event),
      origin: position.current,
    }
  }

  function onPointerMove(event) {
    const active = gesture.current
    if (active?.id !== event.pointerId) return
    event.stopPropagation()
    const element = event.currentTarget
    pending.current = dragOffset(active.origin, active.start, point(event))
    if (frame.current !== null) return
    frame.current = requestAnimationFrame(() => {
      frame.current = null
      paint(element, pending.current)
    })
  }

  function finish(event, cancelled) {
    const active = gesture.current
    if (active?.id !== event.pointerId) return
    event.stopPropagation()
    gesture.current = null
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    const element = event.currentTarget
    delete element.dataset.dragging

    const pointer = point(event)
    const offset = dragOffset(active.origin, active.start, pointer)
    position.current = cancelled ? active.origin : snapPosition(offset, pointer)
    paint(element, position.current)
    if (!cancelled) {
      dragClick.current =
        Math.hypot(pointer.x - active.start.x, pointer.y - active.start.y) > 4
      if (dragClick.current) onDrop?.(position.current, pointer)
    }
    // Pointerup and pointercancel release capture automatically.
  }

  return {
    'data-paper-drag': disabled ? undefined : '',
    onClick: (event) => {
      if (!still && !disabled && (event.detail === 0 || !dragClick.current))
        onActivate?.(event)
      dragClick.current = false
    },
    onPointerDown,
    onPointerMove,
    onPointerUp: (event) => finish(event, disabled),
    onPointerCancel: (event) => finish(event, true),
    onLostPointerCapture: (event) => finish(event, true),
  }
}
