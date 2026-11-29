// Long tasks arrive after completion. Use their start time to tag the phase.
export function watchTurns() {
  if (
    !globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask')
  ) {
    console.info('[flipperf] longtask API unavailable in this browser')
    return
  }

  const points = [{ at: 0, phase: 'idle' }]
  const phases = new MutationObserver(() => {
    const phase =
      document.querySelector('.surface')?.dataset.paperPhase || 'idle'
    if (phase !== points.at(-1).phase) {
      points.push({ at: performance.now(), phase })
      if (points.length > 64) points.shift()
    }
  })
  phases.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['data-paper-phase'],
  })

  const tasks = new PerformanceObserver((list) => {
    for (const task of list.getEntries()) {
      const phase =
        points.findLast(({ at }) => at <= task.startTime)?.phase ?? 'idle'
      console.warn(
        `[flipperf] ${Math.round(task.duration)} ms long task, phase: ${phase}`,
      )
    }
  })
  tasks.observe({ type: 'longtask', buffered: false })
  console.info('[flipperf] watching long tasks (50 ms+) during page turns')

  return () => {
    phases.disconnect()
    tasks.disconnect()
  }
}
