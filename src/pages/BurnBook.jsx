import { LazyMotion, domMax, m } from 'framer-motion'
import { useStyle } from '../components/extras/Style'
import { BurnPaper, BurnFilter } from '../components/extras/BurnPaper'
import { burnRecord, restoreNote } from '../utils/extras'
import { StateScreen } from '../components/ui'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageIntro } from '../components/ui'
import { characters } from '../data/editorial'
import { useLocalState } from '../hooks/useLocalState'
import './burn-v12.css'
import '../living-book.css'

export function BurnBook() {
  const [params] = useSearchParams()
  const [notes, setNotes] = useLocalState('ns-burn-book', [])
  const [target, setTarget] = useState(() =>
    characters.some((character) => character.id === params.get('karakter'))
      ? params.get('karakter')
      : 'film',
  )
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(null)

  const [burning, setBurning] = useState(null)
  const [undo, setUndo] = useState([])
  const timers = useRef(new Set())
  const { calm } = useStyle()
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  function later(fn, ms) {
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      fn()
    }, ms)
    timers.current.add(timer)
  }
  const selected = params.get('note')
  useEffect(() => {
    if (selected)
      document
        .getElementById('note-' + selected)
        ?.scrollIntoView({ block: 'center' })
  }, [selected])
  function save(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    const note = { id: editing || crypto.randomUUID(), target, text }
    setNotes((previous) =>
      editing
        ? previous.map((item) => (item.id === editing ? note : item))
        : [note, ...previous],
    )
    setDraft('')
    setEditing(null)
  }

  function edit(note) {
    setTarget(note.target)
    setDraft(note.text)
    setEditing(note.id)
    document.getElementById('note-draft')?.focus()
  }

  function finishBurn(id) {
    const ordered = undo.reduceRight(
      (list, item) => restoreNote(list, item),
      notes,
    )
    const record = burnRecord(ordered, id)
    if (!record) return
    setBurning(null)
    setUndo((list) => [...list, record])
    later(() => setUndo((list) => list.filter((item) => item !== record)), 6000)
    setNotes((previous) => previous.filter((note) => note.id !== id))
    if (id === editing) {
      setEditing(null)
      setDraft('')
    }
  }

  return (
    <LazyMotion features={domMax}>
    <div className="shell page-pad burn-workshop">
      <PageIntro label="Inside back cover" title="Burn Book">
        Pin a note to the film or a character. Your notes stay in this browser.
      </PageIntro>
      <div className="burn-ticket"><strong>YOUR PRIVATE SCRAPBOOK</strong><span>{notes.length} saved notes · write, keep or burn</span></div>
      <BurnFilter />
      <div className="undo-stack" aria-live="polite">
        {undo.map((record) => (
          <div key={record.note.id}>
            Note burned.{' '}
            <button
              onClick={() => {
                setNotes((list) => restoreNote(list, record))
                setUndo((list) => list.filter((item) => item !== record))
              }}
            >
              Undo
            </button>
          </div>
        ))}
      </div>
      <div className="notebook">
        <form className="note-form" onSubmit={save}>
          <div className="note-form-header">
            <strong>Pin a page</strong>
            <small>Write a note, then pin it.</small>
          </div>
          <label>
            Pin to
            <select
              value={target}
              onChange={(event) => setTarget(event.target.value)}
            >
              <option value="film">Mean Girls (2004)</option>
              {characters.map((character) => (
                <option key={character.id} value={character.id}>
                  {character.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Your note
            <textarea
              id="note-draft"
              placeholder="Spill your movie thoughts here…"
              rows="5"
              maxLength={500}
              required
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          <small className="note-counter">{draft.length}/500 characters</small>
          <div className="actions">
            <button className="button" type="submit" disabled={!draft.trim()}>
              {editing ? 'Save changes' : 'Pin note'}
            </button>
            {editing && (
              <button
                className="text-link"
                type="button"
                onClick={() => {
                  setDraft('')
                  setEditing(null)
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        <div className="notes" aria-live="polite">
          <div className="notes-header">
            <strong>Notebook stack</strong>
            <small>Your saved notes.</small>
          </div>
          {notes.length === 0 && (
            <StateScreen
              kind="empty"
              detail="No tea spilled yet. Write a note and pin it to start your collection."
            />
          )}
          {notes.map((note) => {
            const character = characters.find((item) => item.id === note.target)
            return (
              <m.article
                layout={calm ? false : 'position'}
                id={'note-' + note.id}
                className={
                  'note-paper ' +
                  (burning === note.id ? 'burning ' : '') +
                  (selected === note.id ? 'selected' : '')
                }
                onAnimationEnd={(e) => {
                  if (
                    e.target === e.currentTarget &&
                    burning === note.id &&
                    ['burn-paper', 'scorch-paper'].includes(e.animationName)
                  )
                    finishBurn(note.id)
                }}
                data-note-target={note.target} style={{ rotate: (note.id.charCodeAt(0) % 5) - 2 + 'deg' }}
                key={note.id}
              >
                {burning === note.id && <BurnPaper />}
                <h2>
                  <Link
                    to={character ? `/characters/${character.id}` : '/?p=0'}
                  >
                    {character?.name || 'Mean Girls (2004)'}
                  </Link>
                </h2>
                <p>{note.text}</p>
                <div className="actions">
                  <button
                    className="text-link"
                    type="button"
                    disabled={burning === note.id}
                    onClick={() => edit(note)}
                  >
                    Edit
                  </button>
                  <button
                    className="text-link"
                    type="button"
                    disabled={burning !== null}
                    onClick={() => setBurning(note.id)}
                  >
                    Burn it
                  </button>
                </div>
              </m.article>
            )
          })}
        </div>
      </div>
    </div>
    </LazyMotion>
  )
}
