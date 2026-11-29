import { Egg } from '../../design/Egg'
import { useState } from 'react'
import './party.css'
import { BookTitle } from '../extras/Title'
import { MediaSlot } from '../book/MediaSlot'
import { SceneLeaf } from './SceneShell'
import { Clip } from './Clip'
import { Doodle } from '../../design/ornaments'

const costumes = [
  [
    'Cady Heron',
    'halloween/arrival',
    'Cady dresses for a scare. Her bridal veil and false teeth make a very different entrance from the other guests.',
  ],
  [
    'Regina George',
    'halloween/regina',
    'White bunny ears frame Regina’s face. Cady will see her with Aaron before the night is over.',
  ],
  [
    'Karen Smith',
    'halloween/karen-mouse',
    'Karen adds mouse ears to her party outfit. When Cady asks about the costume, Karen points out the ears.',
  ],
  [
    'Gretchen Wieners',
    'halloween/gretchen-costume',
    'A pointed headband and glossy black sleeves catch the light. Gretchen holds a red cup as Cady joins the girls.',
  ],
]
export default function Halloween() {
  const [index, select] = useState(2)
  const [name, frame, description] = costumes[index]
  return (
    <>
      <SceneLeaf index={0} theme="night" className="halloween-party">
        <p className="field-kicker">October 31 · Party invitation</p>
        <div className="haunted-margin" data-loop="" aria-hidden="true">
          <Doodle name="candle" />
          <Doodle name="spider" />
          <Doodle name="skull" />
        </div>
        <BookTitle as="h1">Halloween Party</BookTitle>
        <MediaSlot
          id="halloween/arrival"
          priority
          caption="Cady’s surprise entrance"
        />
        <MediaSlot id="halloween/party-wide" caption="The costume party" />
      </SceneLeaf>
      <SceneLeaf index={1} theme="night" className="halloween-party">
        <BookTitle as="h2">Costume snapshots</BookTitle>
        <div className="party-contact">
          <MediaSlot key={frame} id={frame} caption={name} annotated />
        </div>
        <div className="photo-tabs">
          {costumes.map(([label], i) => (
            <button
              key={label}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              {label.split(' ')[0]}
            </button>
          ))}
        </div>
        <p className="costume-summary">
          {description.split(/(?<=[.!?])\s/)[0]}
        </p>
        {index === 2 && (
          <div className="mouse-costume-note">
            <Egg id="mouse" className="mouse-ears">
              <svg
                viewBox="0 0 30 28"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="7" cy="9" r="5" />
                <circle cx="23" cy="9" r="5" />
                <path d="M5 24a10 10 0 0 1 20 0" />
              </svg>
            </Egg>
            <q>I'm a mouse, duh.</q>
          </div>
        )}
        <Clip video="ei__hV1R7jo" title="Halloween Party" />
      </SceneLeaf>
    </>
  )
}
