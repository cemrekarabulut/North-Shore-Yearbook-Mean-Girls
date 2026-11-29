import { StateScreen } from './ui'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { StyleContext, SoundButton, usePreferences } from './extras/Style'
import { SecretEffect } from './extras/Effects'
import { useSecretCodes } from '../hooks/useSecretCodes'
import { secretCount } from '../utils/eggs'
import { QualityContext, useMotionQuality } from './groups/Quality'
import { usePauseOffscreen } from '../hooks/usePauseOffscreen'
import { usePaperSound } from '../hooks/usePaperSound'
import { Suspense, useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { CalendarContext, useCalendarMode } from '../hooks/useCalendarMode'
import { CalendarBanner } from './book/CalendarPaper'
import { StickyBookmark } from './navigation/StickyBookmark'
import { resolvePage, spreads, spreadLink } from './book/chapters'

import { bookReturn, safeBookReturn } from '../utils/returnPage'
import './return-page.css'

export function Layout() {
  const { pathname, search } = useLocation()
  const deskRef = usePauseOffscreen(search, pathname)
  const page = resolvePage(new URLSearchParams(search))
  const cover = pathname === '/' && !page
  const lastBook = useRef(spreadLink('contents'))
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('ns-last-book-page')
      lastBook.current = bookReturn(
        pathname,
        search,
        page,
        safeBookReturn(saved, lastBook.current),
      )
      sessionStorage.setItem('ns-last-book-page', lastBook.current)
    } catch {
      lastBook.current = bookReturn(pathname, search, page, lastBook.current)
    }
  }, [pathname, search, page])
  // Read synchronously for direct annex visits, including after refresh.
  let returnTo = lastBook.current
  try {
    returnTo = safeBookReturn(
      sessionStorage.getItem('ns-last-book-page'),
      returnTo,
    )
  } catch {}
  const currentChapter = pathname === '/' && spreads[page - 1]?.id
  const content = useRef(null)
  const calendar = useCalendarMode(),
    pink = calendar.pink
  const motion = useMotionQuality()
  const prefs = usePreferences(),
    sound = prefs.sound
  const reduced = useReducedMotion()
  const paper = usePaperSound()
  const lastLeaf = useRef(search)
  useEffect(() => {
    if (sound && pathname === '/' && lastLeaf.current !== search) paper.play()
    lastLeaf.current = search
  }, [pathname, search, sound, paper])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname, search])
  const secrets = useSecretCodes(
    () => calendar.choose('wednesday'),
    () => calendar.choose('oct3'),
  )
  function toggleSound() {
    if (sound) prefs.setSound(false)
    else if (paper.enable()) prefs.setSound(true)
  }
  useEffect(() => {
    if (!sound) return
    const resume = () => paper.enable()
    window.addEventListener('pointerdown', resume, { once: true })
    window.addEventListener('keydown', resume, { once: true })
    return () => {
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('keydown', resume)
    }
  }, [sound])
  const style = {
    ...prefs,
    collectPostCredit: () => secrets.discover('post-credits'),
    pink,
    enableAudio: paper.enable,
    calm: reduced || motion.quality === 'lite',
    found: secrets.found,
    activeSecret: secrets.effect?.code,
    discoverSecret: secrets.discover,
  }
  return (
    <StyleContext.Provider value={style}>
      <QualityContext.Provider value={motion}>
        <CalendarContext.Provider value={calendar}>
          <div
            ref={deskRef}
            style={{ '--dpr': window.devicePixelRatio || 1 }}
            className="desk"
            data-cover={cover}
            data-quality={motion.quality}
            data-wednesday={pink}
            data-calendar={calendar.mode}
          >
            <a
              className="book-skip"
              href="#book-content"
              onClick={(event) => {
                event.preventDefault()
                content.current?.focus()
              }}
            >
              Skip to book content
            </a>
            <CalendarBanner />
            <SecretEffect
              effect={secrets.effect}
              count={secretCount(secrets.found)}
              calm={style.calm}
            />
            {cover ? (
              <main className="cover-book-frame" id="book-content" ref={content} tabIndex={-1}>
                <StickyBookmark chapter={currentChapter} pathname={pathname} search={search} />
                <h1 className="sr-only">North Shore Yearbook</h1>
                <Outlet
                  context={{ ringBell: sound ? paper.chime : undefined }}
                />
              </main>
            ) : (
              <div className="volume book-frame" data-book={pathname === '/' ? '' : undefined}>
                <StickyBookmark chapter={currentChapter} pathname={pathname} search={search} />
                <div className="spine-label">
                  <Link className="book-spine-ribbon" to="/">
                    Burn Book
                  </Link>
                  <SoundButton sound={sound} toggle={toggleSound} />
                </div>
                <main id="book-content" ref={content} tabIndex={-1}>
                  {pathname === '/' ? (
                    <Outlet
                      context={{ ringBell: sound ? paper.chime : undefined }}
                    />
                  ) : (
                    <div className="annex-page">
                      <nav
                        className="return-ribbon"
                        aria-label="Return to reading"
                      >
                        <Link to={returnTo}>← Return to your book page</Link>
                        <Link to={spreadLink('contents')}>Contents</Link>
                      </nav>
                      <Suspense
                        fallback={
                          <StateScreen
                            kind="loading"
                            detail="Opening the directory page…"
                          />
                        }
                      >
                        <Outlet
                          context={{
                            ringBell: sound ? paper.chime : undefined,
                          }}
                        />
                      </Suspense>
                    </div>
                  )}
                </main>
              </div>
            )}
          </div>
        </CalendarContext.Provider>
      </QualityContext.Provider>
    </StyleContext.Provider>
  )
}
