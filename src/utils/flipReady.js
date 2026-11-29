// The deadline only chooses the transition. Loading continues after a timeout.
export async function readyWithin(promise, ms = 350) {
  let timer
  try {
    return await Promise.race([
      promise.then(
        () => true,
        () => false,
      ),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(false), ms)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}

export function turnPhase(current, event) {
  if (event === 'prepared' && current === 'loading') return 'prep'
  if (event === 'painted' && current === 'prep') return 'run'
  if (event === 'ended' && current === 'run') return 'commit'
  return current
}
