import { useStill } from '../book/stillMode'
import { Closet } from '../field/Closet'
import { useId, useRef, useState } from 'react'
import { BookTitle } from '../extras/Title'
import { SceneLeaf } from '../scenes/SceneShell'
import { MediaSlot } from './MediaSlot'
import { lunchCases, trialScore } from '../../data/lunchTrial'
import './lunch-trial.css'
import { useDrag } from '../../hooks/useDrag'
import { pointInRect } from '../../utils/design'
import { HintNote } from '../../design/HintNote'

function VerdictStamp({ id, glyph, label, choice, disabled, stamp, board }) {
  const drag = useDrag({
    disabled,
    snapPosition: () => ({ x: 0, y: 0 }),
    onActivate: () => stamp(id),
    onDrop: (_, point) => {
      if (
        board.current &&
        pointInRect(point, board.current.getBoundingClientRect())
      )
        stamp(id)
    },
  })
  return (
    <button
      {...drag}
      type="button"
      aria-label={label}
      aria-pressed={choice === id}
      disabled={disabled}
    >
      <b aria-hidden="true">{glyph}</b> {label}
    </button>
  )
}

export function Rulebook() {
  const still = useStill()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const board = useRef(null)
  const hint = useId()
  const current = lunchCases[index]
  const choice = answers[current.id]
  const done = Object.keys(answers).length === lunchCases.length

  function stamp(value) {
    if (!still && !choice && ['seat', 'rule'].includes(value))
      setAnswers((previous) => ({ ...previous, [current.id]: value }))
  }

  return (
    <>
      <SceneLeaf index={0} theme="rules" className="trial-case">
        <BookTitle>Lunch Table Trial</BookTitle>
        <div className="trial-counter" role="group" aria-label="Case files">
          {lunchCases.map((item, i) => (
            <button
              key={item.id}
              aria-label={item.title}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              
            >
              {i + 1}
              {answers[item.id] && ' · ✓'}
            </button>
          ))}
        </div>
        <MediaSlot id={current.frame} caption={current.title} />
        <h2>{current.title}</h2>
        <p className="trial-prompt">{current.prompt}</p>
        <HintNote id={hint} tone="yellow" rotate={1}>
          Read the case. Stamp “Save a seat” or “Rule broken.”
        </HintNote>
        <div
          className="trial-stamps"
          role="group"
          aria-label="Stamp your verdict"
          aria-describedby={hint}
          data-local-keys
        >
          {[
            ['seat', 'Save a seat', '✓'],
            ['rule', 'Rule broken', '×'],
          ].map(([id, label, glyph]) => (
            <VerdictStamp
              key={id}
              id={id}
              glyph={glyph}
              label={label}
              choice={choice}
              disabled={!!choice}
              stamp={stamp}
              board={board}
            />
          ))}
        </div>
        {choice && (
          <>
            <p className="trial-note" role="status">
              {current.explanation}
            </p>
            {!done && (
              <button
                type="button"
                
                onClick={() =>
                  setIndex(lunchCases.findIndex((item) => !answers[item.id]))
                }
              >
                Next case
              </button>
            )}
          </>
        )}
      </SceneLeaf>
      <SceneLeaf index={1} theme="rules" className="trial-board">
        <BookTitle as="h2">The lunch table</BookTitle>
        <Closet
          recommended={current.clothes}
          pink={current.id === 'wednesday'}
          fixed
        />
        <div className="trial-placemat">
          <div
            className="trial-table"
            aria-hidden="true"
            key={current.id}
            data-seat={choice ? current.answer : 'waiting'}
            data-local-keys
            ref={board}
          >
            <i />
            <i />
            <i />
            <i className="trial-chair" />
            <span className="trial-tray" />
          </div>
        </div>
        <p className="trial-outcome" role="status">
          {choice
            ? current.answer === choice
              ? 'Verdict confirmed'
              : 'Check the rule card'
            : 'The table is waiting for your verdict.'}
        </p>
        {done && (
          <div className="trial-result">
            <strong>
              {trialScore(answers)} / {lunchCases.length}
            </strong>
            <button
              
              onClick={() => {
                setAnswers({})
                setIndex(0)
              }}
            >
              Replay
            </button>
          </div>
        )}
      </SceneLeaf>
    </>
  )
}
