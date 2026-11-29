import { useEffect } from 'react'

// Explicit imports allow Vite to split the Latin subset by character.
const loadFont = {
  'regina-george': () => import('@fontsource/great-vibes/latin-400.css'),
  'cady-heron': () => import('@fontsource/patrick-hand/latin-400.css'),
  'gretchen-wieners': () => import('@fontsource/gaegu/latin-400.css'),
  'karen-smith': () => import('@fontsource/mali/latin-400.css'),
  'damian-leigh': () => import('@fontsource/kaushan-script/latin-400.css'),
  'aaron-samuels': () => import('@fontsource/gochi-hand/latin-400.css'),
  'sharon-norbury': () => import('@fontsource/handlee/latin-400.css'),
  'ron-duvall': () => import('@fontsource/special-elite/latin-400.css'),
  'kylie-george': () => import('@fontsource/gloria-hallelujah/latin-400.css'),
  'june-george': () => import('@fontsource/satisfy/latin-400.css'),
  jason: () => import('@fontsource/covered-by-your-grace/latin-400.css'),
  'kevin-gnapoor': () =>
    import('@fontsource/nothing-you-could-do/latin-400.css'),
}

export function useProfileFont(id) {
  useEffect(() => {
    // Permanent Marker is already used in the main book for Janis's margins.
    loadFont[id]?.().catch(() => {
      // Each World declares a local fallback for offline readers.
    })
  }, [id])
}
