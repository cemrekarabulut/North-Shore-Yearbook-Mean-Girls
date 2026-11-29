import { useRef } from 'react'

// Create audio only after a reader chooses to enable it.
export function usePaperSound() {
  const audio = useRef(null)
  function enable() {
    if (!window.AudioContext) return false
    audio.current ||= new AudioContext()
    void audio.current.resume().catch(() => {})
    return true
  }

  function play() {
    const context = audio.current
    if (!context || context.state !== 'running') return
    const count = Math.floor(context.sampleRate * 0.13)
    const buffer = context.createBuffer(1, count, context.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let i = 0; i < count; i += 1) {
      samples[i] = (Math.random() * 2 - 1) * (1 - i / count) ** 2 * 0.12
    }
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1900
    source.buffer = buffer
    source.connect(filter).connect(context.destination)
    source.start()
  }
  function chime() {
    const context = audio.current
    if (!context || context.state !== 'running') return
    for (const frequency of [988, 1482, 2470]) {
      const tone = context.createOscillator()
      const gain = context.createGain()
      tone.frequency.value = frequency
      gain.gain.setValueAtTime(0.035, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.65)
      tone.connect(gain).connect(context.destination)
      tone.start()
      tone.stop(context.currentTime + 0.7)
    }
  }
  return { enable, play, chime }
}
