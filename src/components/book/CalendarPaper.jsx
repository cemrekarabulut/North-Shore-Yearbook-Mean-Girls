import { Egg } from '../../design/Egg'
import { useState } from 'react'
import { useBookCalendar } from '../../hooks/useCalendarMode'
const greetings = [
  'The hallways have the day off.',
  'Fresh page, freshly sharpened pencil.',
  'Save a seat for a friend.',
  'Pick a pink swatch for lunch.',
  'Rehearsal notes are on the piano.',
  'Last bell. Close the notebook.',
  'Someone left glitter in the margins.',
]
export function CalendarPaper({ cover = false, dayEgg = false, disabled }) {
  const c = useBookCalendar()
  return (
    <aside key={c.key} className={'date-slip ' + (cover ? 'compact' : '')}>
      <strong>
        {c.mode === 'october3'
          ? 'Mean Girls Day'
          : c.days + ' days until the next October 3'}
      </strong>
      {dayEgg && (
        <Egg id="oct3" className="calendar-three" disabled={disabled}>
          <span aria-hidden="true">3</span>
        </Egg>
      )}
      {cover && c.mode === 'normal' && (
        <small>Today at North Shore · {greetings[c.weekday]}</small>
      )}
    </aside>
  )
}
export function TimeMachine() {
  const c = useBookCalendar()
  return (
    <section className="machine">
      <h2>Time machine</h2>
      <label>
        Visit a date
        <input
          type="date"
          value={c.key}
          onChange={(e) => e.target.value && c.choose(e.target.value)}
        />
      </label>
      <div className="mini-actions">
        {[
          ['wednesday', 'Wednesday'],
          ['oct3', 'October 3'],
          ['2026-11-22', 'Ordinary Sunday'],
          ['', 'Real date'],
        ].map(([v, label]) => (
          <button key={label} onClick={() => c.choose(v)}>
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}
export function Confetti() {
  return (
    <span className="paper-confetti" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <i
          key={i}
          style={{
            left: i * 7 + '%',
            '--delay': (i % 4) * 0.09 + 's',
            background: ['#ec96ad', '#c39950', '#b3467d'][i % 3],
          }}
        />
      ))}
    </span>
  )
}
export function CalendarBanner() {
  const c = useBookCalendar(),
    [closed, setClosed] = useState('')
  const label =
    c.mode === 'october3'
      ? 'Mean Girls Day'
      : c.pink
        ? 'On Wednesdays we wear pink.'
        : ''
  return (
    <>
      <div className="calendar-strip">
        {c.demo && (
          <button className="demo-chip" onClick={() => c.choose('')}>
            Demo date · {c.demo} ×
          </button>
        )}
        {label && closed !== c.key + label && (
          <div className="date-banner">
            <span>{label}</span>
            <button
              aria-label="Dismiss calendar banner"
              onClick={() => setClosed(c.key + label)}
            >
              ×
            </button>
          </div>
        )}
      </div>
      {c.mode === 'october3' && <Confetti key={c.key} />}
    </>
  )
}
