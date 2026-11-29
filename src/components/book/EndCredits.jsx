import { useActiveLeaf, useStill } from '../book/stillMode'
import { LeafFrame } from '../book/LeafFrame'
import { useEffect, useRef, useState } from 'react'
import { useStyle } from '../extras/Style'
import { TmdbCredit } from '../reel/TmdbCredit'
import './end-credits.css'
import { CreditExtras } from './CreditExtras'

const credits = [
  [
    'Wikipedia & Wikimedia · CC BY-SA',
    'https://creativecommons.org/licenses/by-sa/4.0/',
  ],
  ['JustWatch · Viewing availability', 'https://www.justwatch.com/'],
  ['Open-Meteo · Weather', 'https://open-meteo.com/'],
  [
    'Paramount Movies · Film and clips',
    'https://www.youtube.com/@ParamountMovies',
  ],
  ['Movieclips · Selected clip sources', 'https://www.youtube.com/@MOVIECLIPS'],
]

export default function EndCredits() {
  const still = useStill()
  const visible = useActiveLeaf(0)
  const { calm, found, collectPostCredit } = useStyle()
  const [paused, setPaused] = useState(false)
  const [opened, setOpened] = useState(false)
  const [ended, setEnded] = useState(false)
  const roll = useRef(null)
  useEffect(() => {
    if (still || calm || paused || ended || !visible) return
    const node = roll.current
    const timer = setInterval(() => {
      if (
        !node ||
        document.hidden ||
        node.matches(':focus-within, :hover') ||
        !node.clientHeight
      )
        return
      if (node.scrollTop + node.clientHeight + 1 >= node.scrollHeight)
        setEnded(true)
      else node.scrollTop += 1
    }, 38)
    return () => clearInterval(timer)
  }, [still, calm, paused, ended, visible])
  return (
    <>
      <LeafFrame index={0} className="credits-screen">
        <h1>End credits</h1>
        <div
          className="credits-roll"
          ref={roll}
          tabIndex={0}
          aria-label="Credits roll"
          onPointerDown={() => setPaused(true)}
          onKeyDown={() => setPaused(true)}
        >
          <ul>
            {credits.map(([name, url]) => (
              <li key={url}>
                <a href={url}>{name}</a>
              </li>
            ))}
          </ul>
          <TmdbCredit />
          <p>
            Independent Mean Girls fan project. Film and clips belong to their
            rights holders.
          </p>
        </div>
        {!calm && (
          <button
            type="button"
            
            onClick={() => {
              if (ended) {
                roll.current.scrollTop = 0
                setEnded(false)
                setPaused(false)
              } else setPaused((value) => !value)
            }}
          >
            {ended ? 'Roll again' : paused ? 'Resume credits' : 'Pause credits'}
          </button>
        )}
      </LeafFrame>
      <LeafFrame index={1} className="credits-after">
        <h2>Behind the film strip</h2>
        <CreditExtras still={still} />
        <button
          type="button"
          className="credits-ticket-button"
          
          aria-expanded={opened}
          onClick={() => {
            setOpened((value) => !value)
            collectPostCredit()
          }}
        >
          <span aria-hidden="true">✦</span>{' '}
          {found.includes('post-credits')
            ? 'Reopen the ticket'
            : 'Peel the ticket'}
        </button>
        {opened && (
          <aside className="credits-reveal" data-enter="" role="status">
            <strong>Reserved for tomorrow</strong>
            <p>
              The yearbook crew is still picking glitter out of the cafeteria
              carpet.
            </p>
          </aside>
        )}
        <p className="the-end">THE END.</p>
      </LeafFrame>
    </>
  )
}
