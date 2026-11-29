import { useEffect, useId, useRef, useState } from 'react'
import { useLocalState } from '../../hooks/useLocalState'
import { evanston, searchCities } from '../../services/openMeteo'

export function ChangeLocation({ select, disabled }) {
  const sheetId = useId()
  const titleId = useId()
  const dialog = useRef(null)
  const trigger = useRef(null)
  const generation = useRef(0)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [places, setPlaces] = useState([])
  const [message, setMessage] = useState('')
  const [lookup, retry] = useState(0)
  const [saved, save] = useLocalState('ns-recent-cities', [])
  const recent = Array.isArray(saved)
    ? saved
        .filter(
          (p) =>
            p?.name &&
            Number.isFinite(p.latitude) &&
            Number.isFinite(p.longitude),
        )
        .slice(0, 3)
    : []

  useEffect(() => {
    const name = query.trim()
    if (!open || name.length < 2) return
    const controller = new AbortController()
    const id = ++generation.current
    const timer = setTimeout(async () => {
      setMessage('Searching cities…')
      try {
        const results = await searchCities(name, controller.signal)
        if (id !== generation.current || controller.signal.aborted) return
        setPlaces(results)
        setMessage(results.length ? '' : 'No matching cities.')
      } catch {
        if (id === generation.current && !controller.signal.aborted)
          setMessage('City search unavailable.')
      }
    }, 300)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [open, query, lookup])
  useEffect(
    () => () => {
      generation.current++
    },
    [],
  )

  function choose(place) {
    if (!place.private)
      save([place, ...recent.filter((p) => p.name !== place.name)].slice(0, 3))
    select(place)
    dialog.current?.close()
  }

  function locate() {
    if (!navigator.geolocation) {
      setMessage('Location unavailable. Search for a city instead.')
      return
    }
    const id = ++generation.current
    setMessage('Waiting for location permission…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id === generation.current)
          choose({
            name: 'Current location',
            latitude: coords.latitude,
            longitude: coords.longitude,
            private: true,
          })
      },
      () => {
        if (id === generation.current)
          setMessage('Location unavailable. Search for a city instead.')
      },
      { timeout: 10000 },
    )
  }

  return (
    <>
      <button
        className="change-location"
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={sheetId}
        disabled={disabled}
        onClick={() => {
          dialog.current.showModal()
          setOpen(true)
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M12 21s7-5 7-12a7 7 0 0 0-14 0c0 7 7 12 7 12Z" />
          <circle cx="12" cy="9" r="2.5" />
        </svg>
        Change location
      </button>
      <dialog
        className="location-sheet"
        id={sheetId}
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => {
          generation.current++
          setOpen(false)
          setPlaces([])
          setQuery('')
          setMessage('')
          trigger.current?.focus()
        }}
      >
        <header>
          <h2 id={titleId}>Change location</h2>
          <button
            type="button"
            onClick={() => dialog.current.close()}
            aria-label="Close location picker"
          >
            ×
          </button>
        </header>
        <label>
          Find a city
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => {
              generation.current++
              setPlaces([])
              setMessage('')
              setQuery(event.target.value)
            }}
          />
        </label>
        {message && <p role="status">{message}</p>}
        {message === 'City search unavailable.' && (
          <button type="button" onClick={() => retry((n) => n + 1)}>
            Try again
          </button>
        )}
        {!!places.length && (
          <ul className="location-list" aria-label="Matching cities">
            {places.map((place) => (
              <li key={place.latitude + ',' + place.longitude}>
                <button type="button" onClick={() => choose(place)}>
                  {place.name}
                </button>
              </li>
            ))}
          </ul>
        )}
        {query.length < 2 && (
          <div className="location-recent">
            <h3>Places</h3>
            {recent.some((p) => p.name === evanston.name) || (
              <button type="button" onClick={() => choose(evanston)}>
                {evanston.name}
              </button>
            )}
            {recent.map((place) => (
              <button
                type="button"
                key={place.name}
                onClick={() => choose(place)}
              >
                {place.name}
              </button>
            ))}
          </div>
        )}
        <button className="locate-button" type="button" onClick={locate}>
          Use my location
        </button>
        <small>
          Coordinates are sent to Open-Meteo for this forecast and aren’t saved.
        </small>
      </dialog>
    </>
  )
}
