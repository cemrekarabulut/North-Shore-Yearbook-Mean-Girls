import { useEffect, useState } from 'react'

export function useVisibleMinute(enabled) {
  const [minute, setMinute] = useState(() => Date.now())
  useEffect(() => {
    if (!enabled) return
    let timer
    function tick() {
      clearTimeout(timer)
      if (document.hidden) return
      const now = Date.now()
      setMinute(now)
      timer = setTimeout(tick, 60000 - (now % 60000))
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      document.removeEventListener('visibilitychange', tick)
      clearTimeout(timer)
    }
  }, [enabled])
  return minute
}
