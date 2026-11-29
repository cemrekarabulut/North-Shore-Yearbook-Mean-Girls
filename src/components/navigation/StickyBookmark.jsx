import { contrastRatio } from '../../utils/design'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { profileWorlds, spreadWorlds } from '../../design/worlds'
import './bookmark.css'

const NavSheet = lazy(() => import('./NavSheet'))

// Annex pages borrow the palette of the book world they belong to.
const annexWorld = {
  characters: 'plastics',
  credits: 'end-credits',
  cast: 'end-credits',
  soundtrack: 'winter-show',
  glossary: 'passing-notes',
  search: 'contents',
  reel: 'film-reel',
  quiz: 'rulebook',
  'burn-book': 'back-pocket',
}

function hintVisit() {
  try {
    if (localStorage.getItem('ns-menu-used') === 'yes') return false
    const count = Number(localStorage.getItem('ns-menu-visits')) || 0
    localStorage.setItem('ns-menu-visits', String(count + 1))
    return count < 3
  } catch {
    return false
  }
}

export function StickyBookmark({ chapter, pathname, search }) {
  const modal = useRef(null)
  const trigger = useRef(null)
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(() => {
    try {
      return localStorage.getItem('ns-menu-used') === 'yes'
    } catch {
      return false
    }
  })
  const [hint, setHint] = useState(false)
  const profile = profileWorlds[pathname.split('/')[2]]
  const annex = annexWorld[pathname.split('/')[1]]
  const themed =
    profile || spreadWorlds[chapter || annex] || spreadWorlds.contents
  const accent = themed.palette.accent
  const bookmarkInk =
    contrastRatio('#000000', accent) >= contrastRatio('#ffffff', accent)
      ? '#000000'
      : '#ffffff'
  useEffect(() => {
    if (!hintVisit()) return
    let idle
    function restart() {
      clearTimeout(idle)
      idle = setTimeout(() => setHint(true), 6000)
    }
    setHint(true)
    restart()
    const interaction = () => {
      setHint(false)
      restart()
    }
    for (const event of ['pointerdown', 'keydown'])
      window.addEventListener(event, interaction, { passive: true })
    return () => {
      clearTimeout(idle)
      for (const event of ['pointerdown', 'keydown'])
        window.removeEventListener(event, interaction)
    }
  }, [])
  useEffect(() => {
    modal.current?.close()
  }, [pathname, search])
  function show() {
    modal.current.showModal()
    setOpen(true)
    setUsed(true)
    try {
      localStorage.setItem('ns-menu-used', 'yes')
    } catch {}
  }
  return (
    <div
      className="bookmark-dock"
      style={{ '--bookmark': accent, '--bookmark-ink': bookmarkInk }}
      data-used={used}
    >
      <button
        className="sticky-bookmark"
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="yearbook-menu"
        aria-describedby={hint && !used ? 'bookmark-hint' : undefined}
        onClick={show}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M8 5h13M8 12h13M8 19h13M3 5h2M3 12h2M3 19h2" />
        </svg>
        <span>Menu</span>
      </button>
      {hint && !used && (
        <span id="bookmark-hint" className="bookmark-hint">
          Tap to jump to any page
        </span>
      )}
      <dialog
        id="yearbook-menu"
        ref={modal}
        className="nav-sheet"
        aria-labelledby="menu-title"
        onClose={() => {
          setOpen(false)
          trigger.current?.focus()
        }}
      >
        <header>
          <h2 id="menu-title">Jump to a page</h2>
          <button
            type="button"
            autoFocus
            onClick={() => modal.current.close()}
            aria-label="Close menu"
          >
            ×
          </button>
        </header>
        {open && (
          <Suspense fallback={<p role="status">Opening the index…</p>}>
            <NavSheet
              chapter={chapter}
              pathname={pathname}
              close={() => modal.current.close()}
            />
          </Suspense>
        )}
      </dialog>
    </div>
  )
}
