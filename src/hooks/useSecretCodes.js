import { useEffect, useRef, useState } from 'react'
import { useLocalState } from './useLocalState'
import { isTyping, matchCode, newBuffer } from '../utils/extras'
import { markFound, migrateFound } from '../utils/eggs'
export function useSecretCodes(wednesday, october) {
  const [found, setFound] = useLocalState('ns-secret-discoveries', [], migrateFound)
  const [effect, setEffect] = useState(null)
  const latest = useRef(null)
  const foundRef = useRef(found)
  const sequence = useRef(0)
  function discover(code, { typed = false } = {}) {
    const previous = foundRef.current
    const next = markFound(previous, code)
    if (next !== previous) {
      foundRef.current = next
      setFound(next)
    }
    // A typed code still performs its action even after collection.
    if (next !== previous || typed)
      setEffect({ code, id: ++sequence.current, isNew: next !== previous })
    if (typed && code === 'wednesday') wednesday()
    if (typed && code === 'oct3') october()
  }
  latest.current = discover
  useEffect(() => {
    let buffer = newBuffer
    const reset = () => {
      buffer = newBuffer
    }
    function handle(e) {
      if (
        e.repeat ||
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        isTyping(e.target)
      ) {
        reset()
        return
      }
      const result = matchCode(buffer, e.key, Date.now())
      buffer = result.buffer
      if (result.code) latest.current(result.code, { typed: true })
    }
    window.addEventListener('keydown', handle, true)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('keydown', handle, true)
      window.removeEventListener('blur', reset)
    }
  }, [])
  useEffect(() => {
    if (!effect) return
    const timer = setTimeout(() => setEffect(null), 1950)
    return () => clearTimeout(timer)
  }, [effect])
  return { found, effect, discover }
}
