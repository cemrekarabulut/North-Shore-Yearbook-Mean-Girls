import { createContext, useContext, useEffect } from 'react'
import { useLocalState } from '../../hooks/useLocalState'
import { soundPreference } from '../../utils/preferences'

export const StyleContext = createContext(null)
export const useStyle = () => useContext(StyleContext)

export function usePreferences() {
  const [sound, setSound] = useLocalState('ns-sound-v2', () => {
    try {
      return soundPreference(JSON.parse(localStorage.getItem('ns-style-v1')))
    } catch {
      return false
    }
  })
  useEffect(() => {
    try {
      for (const key of ['ns-style-v1', 'ns-stickers', 'ns-sticker-collection-v1', 'ns-pink-by-day'])
        localStorage.removeItem(key)
    } catch {}
  }, [])
  return { sound: sound === true, setSound }
}

export function SoundButton({ sound, toggle }) {
  return (
    <button type="button" className="sound-button" aria-label="Paper sounds"
      title={sound ? 'Turn sound off' : 'Turn sound on'} aria-pressed={sound} onClick={toggle}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        <path d={sound ? 'M16 8q5 4 0 8m3-11q8 7 0 14' : 'm17 9 5 6m0-6-5 6'} />
      </svg>
    </button>
  )
}
