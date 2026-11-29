import { resolvePage, spreads } from '../components/book/chapters'
import { frameStats, frameWindow } from '../utils/frameSamples'
import {
  animationInventory,
  imageInventory,
  inPerfHud,
  sourceSelector,
} from './perfInventory'

function requestedSpread() {
  const [route, search] = location.hash.slice(1).split('?')
  if (route && route !== '/') return route
  const spread = spreads[resolvePage(new URLSearchParams(search)) - 1]
  return spread ? spread.id + ':' + spread.part : 'cover'
}

function visibleSpread(surface) {
  const leaf = surface?.querySelector(':scope > .leaf-set')
  return leaf
    ? leaf.dataset.chapter + ':' + leaf.dataset.part
    : requestedSpread()
}

function measurement() {
  return {
    frames: frameWindow(),
    counts: { longtask: 0, 'long-animation-frame': 0 },
    entries: [],
    shifts: [],
    cls: 0,
    maxShift: 0,
    animations: null,
    peakNonCompositor: 0,
    peakNonCompositorLoops: 0,
    images: null,
  }
}

function remember(list, item) {
  list.push(item)
  if (list.length > 80) list.shift()
}

export function watchPerformance(onChange) {
  const available = new Set(globalThis.PerformanceObserver?.supportedEntryTypes)
  const support = {
    'long-animation-frame': available.has('long-animation-frame'),
    longtask: available.has('longtask'),
    'layout-shift': available.has('layout-shift'),
  }
  const observers = []
  let sessionStart = 0
  let spreadsSeen = new Map()
  let turns = []
  let turn
  let frame = 0
  let previousFrame = null
  let inspectionTimer
  let afterCommit = false
  let points = []
  let view

  function mark(spread, phase, scope, at = performance.now()) {
    if (view?.spread === spread && view.phase === phase && view.scope === scope)
      return
    view = { spread, phase, scope, at }
    points.push(view)
    if (turn?.data === scope) turn.phaseTimes[phase] = at - sessionStart
  }

  function idle(spread, at) {
    if (!spreadsSeen.has(spread)) spreadsSeen.set(spread, measurement())
    mark(spread, 'idle', spreadsSeen.get(spread), at)
  }

  function surfaceState() {
    const surface = document.querySelector('.spread.surface')
    const spread = visibleSpread(surface)
    const opening = surface?.dataset.opening === 'true'
    return { surface, spread, opening }
  }

  function updatePhase() {
    const { surface, spread, opening } = surfaceState()
    if (opening) {
      afterCommit = false
      const destination = requestedSpread()
      if (!turn || turn.to !== destination) {
        turn = {
          from: spread,
          to: destination,
          kind: null,
          direction: null,
          phaseTimes: {},
          completedAt: null,
          data: measurement(),
        }
        turns.push(turn)
      }

      if (surface.dataset.paperPhase === 'run') {
        turn.kind = surface.dataset.paperTurn ?? null
        turn.direction =
          surface.querySelector('.flip-papers')?.dataset.direction ?? null
        if (view.phase === 'flip-prep') {
          // Inspect once the rotating sheet is painted. Do not read layout on each frame.
          clearTimeout(inspectionTimer)
          inspectionTimer = setTimeout(inspect, 100)
        }
      }

      const phase =
        surface.dataset.paperPhase === 'run' ? 'flip-run' : 'flip-prep'
      if (view.phase !== 'flip-commit' || view.scope !== turn.data)
        mark(spread, phase, turn.data)
      return
    }

    if (turn) {
      // Let the first painted frame of the destination belong to the commit.
      afterCommit = true
      return
    }
    idle(spread)
  }

  function beginCommit() {
    if (turn && view.phase !== 'flip-commit')
      mark(turn.to, 'flip-commit', turn.data)
  }

  function sample(timestamp) {
    if (
      !document.hidden &&
      previousFrame !== null &&
      timestamp > previousFrame
    ) {
      const previous = points.findLast(({ at }) => at <= previousFrame)
      previous?.scope.frames.add(timestamp - previousFrame)
    }
    previousFrame = document.hidden ? null : timestamp

    if (afterCommit) {
      afterCommit = false
      const { spread } = surfaceState()
      if (turn) {
        turn.to = spread
        turn.completedAt = performance.now() - sessionStart
      }
      turn = undefined
      idle(spread)
    }

    frame = window.requestAnimationFrame(sample)
  }

  function capture(entries) {
    for (const entry of entries) {
      if (entry.startTime < sessionStart) continue
      const { phase, scope } =
        points.findLast(({ at }) => at <= entry.startTime) ?? points[0]
      const at = entry.startTime - sessionStart

      if (entry.entryType === 'layout-shift') {
        if (entry.hadRecentInput) continue
        const sources = (entry.sources ?? []).map(({ node }) => node)
        if (sources.length && sources.every(inPerfHud)) continue
        scope.cls += entry.value
        scope.maxShift = Math.max(scope.maxShift, entry.value)
        remember(scope.shifts, {
          at,
          phase,
          value: entry.value,
          sources: sources
            .filter((node) => !inPerfHud(node))
            .map(sourceSelector),
        })
        continue
      }

      scope.counts[entry.entryType] += 1
      remember(scope.entries, {
        at,
        phase,
        type: entry.entryType,
        duration: entry.duration,
        ...(entry.blockingDuration === undefined
          ? {}
          : { blocking: entry.blockingDuration }),
      })
    }
  }

  function inspect() {
    if (document.hidden) return
    const scope = view.scope
    scope.animations = animationInventory()
    scope.peakNonCompositor = Math.max(
      scope.peakNonCompositor,
      scope.animations.nonCompositor,
    )
    scope.peakNonCompositorLoops = Math.max(
      scope.peakNonCompositorLoops,
      scope.animations.nonCompositorLoops,
    )
    scope.images = imageInventory()
  }

  function summary(scope, detailed = false) {
    return {
      frames: frameStats(scope.frames.values()),
      longTasks: support.longtask ? scope.counts.longtask : null,
      longAnimationFrames: support['long-animation-frame']
        ? scope.counts['long-animation-frame']
        : null,
      cls: support['layout-shift'] ? scope.cls : null,
      maxShift: support['layout-shift'] ? scope.maxShift : null,
      animations: scope.animations,
      peakNonCompositor: scope.peakNonCompositor,
      peakNonCompositorLoops: scope.peakNonCompositorLoops,
      ...(detailed
        ? {
            entries: scope.entries.slice(),
            shifts: scope.shifts.slice(),
            images: scope.images,
          }
        : {
            entries: scope.entries.slice(-5),
            shifts: scope.shifts.slice(-5),
            images: scope.images && {
              count: scope.images.count,
              rgbaBytes: scope.images.rgbaBytes,
            },
          }),
    }
  }

  function read(detailed) {
    observers.forEach((observer) => capture(observer.takeRecords()))
    return {
      support,
      viewport: {
        width: innerWidth,
        height: innerHeight,
        dpr: devicePixelRatio,
      },
      quality: document.querySelector('.desk')?.dataset.quality ?? null,
      current: {
        spread: view.spread,
        phase: view.phase,
        ...summary(view.scope),
      },
      ...(detailed && {
        spreads: Object.fromEntries(
          Array.from(spreadsSeen, ([spread, scope]) => [
            spread,
            summary(scope, true),
          ]),
        ),
        turns: turns.map(({ data, ...info }) => ({
          ...info,
          ...summary(data, true),
        })),
      }),
    }
  }

  function refresh() {
    inspect()
    const report = read(false)
    onChange(report)
    return report
  }

  function reset() {
    observers.forEach((observer) => observer.takeRecords())
    sessionStart = performance.now()
    points = []
    view = undefined
    previousFrame = null
    spreadsSeen = new Map()
    turns = []
    turn = undefined
    afterCommit = false
    clearTimeout(inspectionTimer)
    idle(surfaceState().spread, sessionStart)
    updatePhase()
    refresh()
  }

  idle(requestedSpread(), 0)
  const observer = new MutationObserver(updatePhase)
  observer.observe(document.getElementById('root'), {
    subtree: true,
    attributes: true,
    attributeFilter: [
      'data-opening',
      'data-paper-phase',
      'data-chapter',
      'data-part',
    ],
    childList: true,
  })
  window.addEventListener('hashchange', updatePhase)
  window.addEventListener('ns:flip-commit', beginCommit)
  const forgetHiddenDelta = () => {
    previousFrame = null
  }
  document.addEventListener('visibilitychange', forgetHiddenDelta)

  for (const [type, supported] of Object.entries(support)) {
    if (!supported) continue
    const observer = new PerformanceObserver((list) =>
      capture(list.getEntries()),
    )
    observer.observe({ type, buffered: true })
    observers.push(observer)
  }

  updatePhase()
  frame = window.requestAnimationFrame(sample)
  const interval = setInterval(() => {
    if (!document.hidden) refresh()
  }, 800)
  refresh()

  return {
    exportReport() {
      return read(true)
    },
    reset,
    stop() {
      clearInterval(interval)
      clearTimeout(inspectionTimer)
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      observers.forEach((observer) => observer.disconnect())
      window.removeEventListener('hashchange', updatePhase)
      window.removeEventListener('ns:flip-commit', beginCommit)
      document.removeEventListener('visibilitychange', forgetHiddenDelta)
    },
  }
}
