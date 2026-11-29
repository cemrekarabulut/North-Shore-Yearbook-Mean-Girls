import { motionQuality } from '../../utils/reading'
import { createContext, useContext } from 'react'
import { useLocalState } from '../../hooks/useLocalState'
export const QualityContext = createContext(null)
export function useMotionQuality() {
  const [saved, set] = useLocalState('ns-motion-quality', null)
  const quality = motionQuality(saved, {
    small: matchMedia('(max-width: 690px)').matches,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: navigator.connection?.saveData,
    cores: navigator.hardwareConcurrency,
    memory: navigator.deviceMemory,
  })
  return { quality, set }
}
export function QualitySwitch() {
  const { quality, set } = useContext(QualityContext)
  return (
    <fieldset className="quality-switch">
      <legend>Page motion</legend>
      {['cinematic', 'lite'].map((mode) => (
        <button
          type="button"
          aria-pressed={quality === mode}
          key={mode}
          onClick={() => set(mode)}
        >
          {mode === 'lite' ? 'Calm' : 'Full'}
        </button>
      ))}
    </fieldset>
  )
}
