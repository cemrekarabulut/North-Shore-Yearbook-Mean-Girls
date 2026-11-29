import { useStill } from '../book/stillMode'
import { Closet } from '../field/Closet'
import './fashion-jury.css'
import { useState, useEffect, useRef } from 'react'
import { SceneLeaf } from '../scenes/SceneShell'
import { looks, judgeLook } from '../../data/fashionJury'
import { MediaSlot } from './MediaSlot'
import { BookTitle } from '../extras/Title'
import { useStyle } from '../extras/Style'

const asset = (id) =>
  import.meta.env.BASE_URL + 'media/fashion-jury/' + id + '.webp'
const portraits = {
  regina: 'regina-george',
  gretchen: 'gretchen-wieners',
  cady: 'cady-heron',
  karen: 'karen-smith',
}

export function WednesdayWardrobe() {
  const still = useStill()
  const { calm } = useStyle()
  const [index, setIndex] = useState(0)
  const [rated, setRated] = useState(false)
  const [reveal, setReveal] = useState(0)
  const [snapshot, setSnapshot] = useState(false)
  const didChoose = useRef(false)
  const look = looks[index]
  const jury = judgeLook(look)
  const show = rated ? (calm ? jury.length : reveal) : 0

  useEffect(() => {
    if (!rated || calm || still || reveal >= 4) return
    const timer = setTimeout(() => setReveal((n) => n + 1), 280)
    return () => clearTimeout(timer)
  }, [rated, calm, still, reveal])

  function choose(next) {
    didChoose.current = true
    setIndex((next + looks.length) % looks.length)
    setRated(false)
    setReveal(0)
    setSnapshot(false)
  }

  return (
    <>
      <SceneLeaf index={0} theme="pink" className="jury-room">
        <BookTitle>The Fitting Room</BookTitle>
        <div
          className="jury-stage"
          style={{ backgroundImage: 'url(' + asset('room') + ')' }}
        >
          <div className="jury-mirror" key={look.id}>
            <img
              src={asset(look.id)}
              alt={look.name + ' full outfit'}
              width="650"
              height="950"
            />
            {didChoose.current && !calm && !still && (
              <div className="jury-curtain is-changing" aria-hidden="true">
                <i />
                <i />
              </div>
            )}
          </div>
        </div>
        <div className="jury-picker">
          <button
            onClick={() => choose(index - 1)}
            aria-label="Previous outfit"
            
          >
            ‹
          </button>
          <strong>{look.name}</strong>
          <button
            onClick={() => choose(index + 1)}
            aria-label="Next outfit"
            
          >
            ›
          </button>
        </div>
        <div
          className="jury-swatches"
          role="group"
          aria-label="Ready-made outfits"
        >
          {looks.map((item, i) => (
            <button
              key={item.id}
              title={item.name}
              aria-label={item.name}
              aria-pressed={i === index}
              onClick={() => choose(i)}
              
            >
              <img
                src={asset(item.id)}
                alt=""
                loading="lazy"
                width="65"
                height="95"
              />
            </button>
          ))}
        </div>
        <Closet fixed recommended={look.pieces} pink={look.color === 'pink'} />
        <button
          className="jury-rate"
          onClick={() => {
            setReveal(0)
            setRated(true)
            setSnapshot(false)
          }}
          disabled={rated && show < jury.length}
        >
          Rate this outfit
        </button>
      </SceneLeaf>
      <SceneLeaf index={1} theme="pink" className="jury-panel">
        <BookTitle as="h2">The Fashion Jury</BookTitle>
        <div className="jury-judges">
          {jury.map((judge, i) => (
            <div className={'jury-judge judge-' + judge.id} data-enter="" key={judge.id}>
              <MediaSlot
                id={portraits[judge.id] + '/portrait'}
                caption={judge.name}
                sizes="100px"
              />
              <div className="jury-note">
                <strong>{judge.name}</strong>
                {i < show ? (
                  <>
                    <span>{judge.reason}</span>
                    <b className="jury-stamp" data-approved={judge.approved}>
                      {judge.approved ? 'Approved' : 'Pass'} · {judge.score}/10
                    </b>
                  </>
                ) : (
                  <span>{judge.criteria}</span>
                )}
              </div>
            </div>
          ))}
        </div>
        {rated && show === jury.length && (
          <div className="jury-final">
            <strong role="status">
              {jury.reduce((total, judge) => total + judge.score, 0)} / 40
            </strong>
            <button
              type="button"
              aria-expanded={snapshot}
              onClick={() => setSnapshot((value) => !value)}
            >
              Look card
            </button>
          </div>
        )}
        {snapshot && (
          <div className="jury-keepsake">
            <img src={asset(look.id)} alt={look.name} width="90" height="130" />
            <div>
              <strong>{look.name}</strong>
              <button onClick={() => window.print()}>Print look card</button>
            </div>
          </div>
        )}
      </SceneLeaf>
    </>
  )
}
