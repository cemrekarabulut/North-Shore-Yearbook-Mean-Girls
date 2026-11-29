import { LeafFrame } from '../book/LeafFrame'
import { useContext, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { QualityContext } from '../groups/Quality'
import './scenes.css'
import { usePointerAccent } from '../../hooks/usePointerAccent'

// Only advance a guided tour while its actual spread is on screen.
export function useTour(count, still, seconds = 5) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { quality } = useContext(QualityContext)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const active = playing && !still && !reduced && quality !== 'lite'
  useEffect(() => {
    if (!active) return
    const timer = setInterval(() => {
      const leaves = ref.current?.parentElement?.children
      if (
        document.hidden ||
        !leaves ||
        !Array.from(leaves).some(
          (el) => el.dataset.paused !== 'true' && el.getClientRects().length,
        )
      )
        return
      setIndex((n) => (n + 1) % count)
    }, seconds * 1000)
    return () => clearInterval(timer)
  }, [active, count, seconds])
  function select(n) {
    setIndex(n)
    setPlaying(false)
  }
  return {
    ref,
    index,
    active,
    select,
    toggle: () => setPlaying((p) => !p),
    automatic: !reduced && quality !== 'lite',
  }
}
export function SceneLeaf({ index, theme, children, leafRef, className = '' }) {
  const accent = usePointerAccent('--drift', 10)
  return (
    <LeafFrame
      index={index}
      ref={leafRef}
      className={'feature-leaf film-world ' + className}
      data-scene={theme}
      {...accent}
    >
      <div className="scene-weather" data-loop="" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      {children}
    </LeafFrame>
  )
}
