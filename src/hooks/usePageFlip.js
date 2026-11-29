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
import { preloadLeaf } from '../components/book/leafLoaders'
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
  const { debug, scale } = flipDebugOptions(params)
  const single = useSinglePage()
  const page = resolvePage(params)
  const side = single && params.get('side') === 'right' ? 1 : 0
  const position = page * 2 + side
  const intended = useRef(null)
  const destinationModule = useRef(null)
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
      stage: 'prepare',
    }
    let cancelled = false
    setFlip(transition)
    // Load the module without mounting its components. Image decoding cannot hold
    // the paper turn past its own short budget.
    destinationModule.current = preloadLeaf(page)?.catch(() => {})
    const prints = import('../utils/decodePrints').then(
      ({ decodeChapterPrints }) => decodeChapterPrints(spreads[page - 1]),
    )
    prints.catch(() => {})
    let prepareTimer
    Promise.race([
      prints,
      new Promise((resolve) => {
        prepareTimer = setTimeout(resolve, 300)
      }),
    ])
      .catch(() => {})
      .then(() => {
        clearTimeout(prepareTimer)
        if (!cancelled) setFlip({ ...transition, stage: 'start' })
      })
    return () => {
      cancelled = true
      clearTimeout(prepareTimer)
    }
  }, [position, single])

  useLayoutEffect(() => {
    if (flip?.stage !== 'start') return
    let second
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        setFlip((current) =>
          current === flip ? { ...current, stage: 'run' } : current,
        )
      })
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [flip])

  useEffect(() => {
    if (flip?.stage !== 'run') return
    const duration = { flip: 750, cut: 620, fade: 150 }[flip.kind] ?? 150
    let cancelled = false
    const timer = setTimeout(async () => {
      // If the target bundle is still arriving, keep the finished paper in
      // place until React can display the live target without a loading card.
      await destinationModule.current
      if (cancelled) return
      startTransition(() => {
        setShown(flip.to)
        setFlip({ ...flip, stage: 'reveal' })
      })
    }, duration * scale)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [flip, scale])

  useEffect(() => {
    if (flip?.stage !== 'reveal') return
    const timer = setTimeout(() => setFlip(null), calm ? 24 : 170)
    return () => clearTimeout(timer)
  }, [flip, calm])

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
  }
}
