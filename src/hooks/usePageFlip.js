import { useReducedMotion } from './useReducedMotion'
import { useStyle } from '../components/extras/Style'
import { navigationKind, isTyping } from '../utils/extras'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { spreads, resolvePage } from '../components/book/chapters'

function useSinglePage() {
  const [single, setSingle] = useState(
    () => matchMedia('(max-width: 690px)').matches,
  )
  useEffect(() => {
    const media = matchMedia('(max-width: 690px)')
    const change = () => setSingle(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  return single
}

export function usePageFlip() {
  const [params, setParams] = useSearchParams()
  const single = useSinglePage()
  const page = resolvePage(params)
  const side = single && params.get('side') === 'right' ? 1 : 0
  const position = page * 2 + side
  const last = useRef(position)
  const intended = useRef(null)
  const reduced = useReducedMotion()
  const { calm } = useStyle()
  const [flip, setFlip] = useState(null)

  // Retain the outgoing leaf until the physical sheet reaches the other side.
  useLayoutEffect(() => {
    const from = last.current
    last.current = position
    if (from === position) return
    const kind = navigationKind(from, position, single, intended.current)
    intended.current = null
    if (kind === 'none' || (kind === 'cut' && reduced)) {
      setFlip(null)
      return
    }
    setFlip({ kind, from, to: position, forward: position > from })
    const timer = setTimeout(
      () => setFlip(null),
      kind === 'cut' ? (calm ? 150 : 620) : reduced ? 120 : 750,
    )
    return () => clearTimeout(timer)
  }, [position])

  function turn(step) {
    if (flip?.kind === 'flip') return
    const target = single ? position + step : (page + step) * 2
    if (target < 2) {
      setParams({})
      return
    }
    if (Math.floor(target / 2) > spreads.length) return
    intended.current = target
    setParams({
      chapter: spreads[Math.floor(target / 2) - 1].id,
      part: String(spreads[Math.floor(target / 2) - 1].part),
      p: String(Math.floor(target / 2)),
      ...(import.meta.env.DEV && params.get('layout') === '1' ? { layout: '1' } : {}),
      ...(single && target % 2 ? { side: 'right' } : {}),
    })
  }

  useEffect(() => {
    function onKey(event) {
      if (
        !page ||
        event.defaultPrevented ||
        isTyping(event.target) ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        /INPUT|SELECT|TEXTAREA|VIDEO/.test(event.target.tagName)
      )
        return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        turn(event.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return { page, side, single, flip, turn }
}
