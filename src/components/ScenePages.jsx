import { useStill } from './book/stillMode'
import { Egg } from '../design/Egg'
import { BookTitle } from './extras/Title'
import { useContext, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { SceneLeaf } from './scenes/SceneShell'
import { MediaSlot } from './book/MediaSlot'
import { QualityContext } from './groups/Quality'
import './scenes/winter.css'
import { cameraSizes } from '../data/printBudget'

function Rig() {
  const { quality } = useContext(QualityContext)
  return (
    <div className="winter-rig" data-loop="" aria-hidden="true">
      <i className="velvet wing-left" />
      <i className="velvet wing-right" />
      <i className="follow-spot" />
      <div className="pine-wire">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ '--n': i }} />
        ))}
      </div>
      <i className="bauble" />
      <i className="candy-hook" />
      <i className="wrapped-gift" />
      {Array.from({ length: quality === 'lite' ? 4 : 16 }, (_, i) => (
        <i
          key={i}
          className="snow-grain"
          style={{
            left: ((i * 23 + 3) % 100) + '%',
            '--n': i,
            '--size': (i % 3) + 2 + 'px',
          }}
        />
      ))}
    </div>
  )
}
function Leaf({ index, children, leafRef, variant = '' }) {
  return (
    <SceneLeaf
      index={index}
      theme="winter"
      className={'winter-leaf ' + variant}
      leafRef={leafRef}
    >
      <Rig />
      {children}
    </SceneLeaf>
  )
}
function Print({ id, caption, annotated = false }) {
  const guarded = id !== 'stage'
  return (
    <MediaSlot
      id={'winter/' + id}
      caption={caption}
      annotated={annotated}
      priority
      sizes={guarded ? cameraSizes : undefined}
      className={guarded ? 'camera-print' : ''}
    />
  )
}
export function ScenePages() {
  const still = useStill()
  const { ringBell } = useOutletContext()
  const [cue, setCue] = useState(0)
  const frames = ['audience', 'track-stops', 'cady-singing', 'audience-joins']
  return (
    <>
      <Leaf index={0}>
        <p className="ticket-line">North Shore High · Auditorium</p>
        <BookTitle as="h1">Winter Talent Show</BookTitle>
        <Print
          id="stage"
          caption="The Plastics take the stage in matching Santa costumes."
        />
        <div className="admit-stub">
          <div>
            <small>EVENING PERFORMANCE</small>
            <strong>Jingle Bell Rock</strong>
          </div>
          <span>ADMIT ONE</span>
        </div>
        <Egg
          id="bell"
          className="stage-bell stage-egg"
          onClick={ringBell}
          
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4ZM10 20a2 2 0 0 0 4 0" />
          </svg>
          <span aria-hidden="true">Stage bell</span>
        </Egg>
      </Leaf>
      <Leaf index={1} variant="viewfinder">
        <BookTitle as="h2">Through Mom’s lens</BookTitle>
        <div className="cam-shell">
          <span>● REC · {cue + 1}/4</span>
          <Print
            id={frames[cue]}
            caption={
              [
                'June films the show',
                'The music stops',
                'Cady keeps singing',
                'The audience joins in',
              ][cue]
            }
          />
          <button onClick={() => setCue((v) => (v + 1) % 4)}>
            Next frame ▷
          </button>
        </div>
        <Print id="costumes" annotated caption="Four matching Santa outfits" />
        <p>The music stops, but Cady sings and the audience joins her.</p>
      </Leaf>
    </>
  )
}
