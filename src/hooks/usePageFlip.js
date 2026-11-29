import { useStyle } from '../components/extras/Style'
import { isTyping, navigationKind } from '../utils/extras'
import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useSearchParams } from 'react-router-dom'
import { spreads, resolvePage } from '../components/book/chapters'
import { turnResources } from '../components/book/turnResources'
import { readyWithin, turnPhase } from '../utils/flipReady'
import { flipDebugOptions } from '../dev/flipDebug'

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
  const { debug, perf, scale, freeze } = flipDebugOptions(params)
  const single = useSinglePage()
  const page = resolvePage(params)
  const side = single && params.get('side') === 'right' ? 1 : 0
  const position = page * 2 + side
  const intended = useRef(null)
  const { calm } = useStyle()
  const [shown, setShown] = useState(position)
  const [flip, setFlip] = useState(null)
  const shownRef = useRef(shown)
  shownRef.current = shown

  useLayoutEffect(() => {
    const from = shownRef.current
    const kind = navigationKind(from, position, single, intended.current)
    intended.current = null
    if (from === position || position < 2 || from < 2) {
      setShown(position)
      setFlip(null)
      return
    }

    const transition = {
      kind: calm ? 'fade' : kind,
      from,
      to: position,
      forward: position > from,
      stage: 'loading',
    }
    let cancelled = false
    setFlip(transition)
    const resources = turnResources(page)
    async function prepare() {
      const ready = await readyWithin(resources.ready)
      // Keep the outgoing leaf in view if the destination module is delayed.
      await resources.module.catch(() => {})
      if (!cancelled)
        setFlip({
          ...transition,
          kind: ready ? transition.kind : 'fade',
          readiness: ready ? 'ready' : 'deadline',
          stage: turnPhase(transition.stage, 'prepared'),
        })
    }
    prepare()
    return () => {
      cancelled = true
    }
  }, [position, single, calm])

  useLayoutEffect(() => {
    if (flip?.stage !== 'prep') return
    let second
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() =>
        setFlip((current) =>
          current === flip
            ? { ...current, stage: turnPhase(current.stage, 'painted') }
            : current,
        ),
      )
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [flip])

  function finish() {
    if (freeze !== null || turnPhase(flip?.stage, 'ended') !== 'commit') return
    if (import.meta.env.DEV) window.dispatchEvent(new Event('ns:flip-commit'))
    // Keep the finished paper visible until the live destination can commit.
    startTransition(() => {
      setShown(flip.to)
      setFlip(null)
    })
  }

  useEffect(() => {
    if (!import.meta.env.DEV || !perf) return
    let active = true
    let stop
    import('../dev/flipPerf').then(({ watchTurns }) => {
      if (active) stop = watchTurns()
    })
    return () => {
      active = false
      stop?.()
    }
  }, [perf])

  useEffect(() => {
    if (flip?.stage !== 'run' || freeze !== null) return
    const duration = { flip: 750, cut: 620, fade: 150 }[flip.kind] ?? 150
    // An animation can be dropped when a tab is hidden or the media query changes.
    const timer = setTimeout(finish, duration * scale + 100)
    return () => clearTimeout(timer)
  }, [flip, scale, freeze])

  useEffect(() => {
    if (flip || shown < 2) return
    const warm = () => {
      const current = Math.floor(shown / 2)
      for (const neighbour of [current - 1, current + 1])
        turnResources(neighbour)?.ready.catch(() => {})
    }
    const idle = typeof requestIdleCallback === 'function'
    const handle = idle
      ? requestIdleCallback(warm, { timeout: 1000 })
      : setTimeout(warm, 100)
    return () => (idle ? cancelIdleCallback(handle) : clearTimeout(handle))
  }, [shown, flip])

  function turn(step) {
    if (flip) return
    const target = single ? position + step : (page + step) * 2
    if (target < 2) {
      setParams({})
      return
    }
    if (Math.floor(target / 2) > spreads.length) return
    intended.current = target
    const destination = spreads[Math.floor(target / 2) - 1]
    setParams({
      chapter: destination.id,
      part: String(destination.part),
      p: String(Math.floor(target / 2)),
      ...(import.meta.env.DEV && params.get('layout') === '1'
        ? { layout: '1' }
        : {}),
      ...(freeze !== null ? { flipfreeze: String(freeze) } : {}),
      ...(perf ? { flipperf: '1' } : {}),
      ...(debug ? { flipdebug: '1' } : {}),
      ...(scale > 1 ? { flipslow: String(scale) } : {}),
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

  return {
    page,
    side,
    shownPage: Math.floor(shown / 2),
    shownSide: shown % 2,
    single,
    flip,
    turn,
    debug,
    scale,
    freeze,
    finish,
  }
}
