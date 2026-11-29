import { useStill } from '../book/stillMode'
import { useState } from 'react'
export function Clip({ video, title, source = 'Paramount Movies' }) {
  const still = useStill()
  const [playing, setPlaying] = useState(false)
  return (
    <section className="clip-insert" aria-label={title + ' clip'}>
      <button
        type="button"
        aria-expanded={playing}
        onClick={() => setPlaying(!playing)}
      >
        {playing ? 'Close film clip' : 'Play film clip ▷'}
      </button>
      {playing && !still && (
        <iframe
          src={'https://www.youtube-nocookie.com/embed/' + video}
          title={title}
          loading="lazy"
          allowFullScreen
        />
      )}
      <a
        href={'https://www.youtube.com/watch?v=' + video}
        target="_blank"
        rel="noreferrer"
      >
        {source} on YouTube ↗
      </a>
    </section>
  )
}
