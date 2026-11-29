import { preload } from 'react-dom'
import { coverSizes, coverSrc, coverSet } from '../../utils/coverImage'
import { CalendarPaper } from './CalendarPaper'
import { chapters, spreadLink } from './chapters'
import { Egg } from '../../design/Egg'
import { Kiss } from '../extras/Effects'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion'

// Match the book's CSS width so the preload and both visible layers share a file.
// Clippings are small on the desk, not full-size gallery images.
// The polaroid's 10px horizontal padding is not part of the image itself.
const clippingSizes = 'clamp(65px, calc(14vw - 10px), 195px)'
function clippingSet(name) {
  return [104, 160, 208, 308]
    .map((width) => `/media/illustrations/${name}-${width}.webp ${width}w`)
    .join(', ')
}

function CoverArt({ stamp = false }) {
  return (
    <img
      className={stamp ? 'kiss-imprint' : 'cover-texture'}
      src={coverSrc}
      srcSet={coverSet}
      sizes={coverSizes}
      width="900"
      height="1200"
      alt=""
      decoding="async"
      loading={stamp ? 'lazy' : 'eager'}
      fetchPriority={stamp ? 'auto' : 'high'}
    />
  )
}

export function Cover() {
  preload(coverSrc, {
    as: 'image',
    imageSrcSet: coverSet,
    imageSizes: coverSizes,
    fetchPriority: 'high',
  })
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const [intro, setIntro] = useState(() => {
    try {
      return (
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        !sessionStorage.getItem('ns-intro-seen')
      )
    } catch {
      return false
    }
  })
  const [opening, setOpening] = useState(false)
  function finish() {
    setIntro(false)
    try {
      sessionStorage.setItem('ns-intro-seen', '1')
    } catch {
      /* Storage is optional. */
    }
  }
  useEffect(() => {
    if (!intro) return
    const timer = setTimeout(finish, 3400)
    const skip = (e) => {
      if (e.key === 'Escape') finish()
    }
    window.addEventListener('keydown', skip)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', skip)
    }
  }, [intro])
  useEffect(() => {
    if (!opening) return
    const timer = setTimeout(
      () => navigate(spreadLink(chapters[0].id)),
      reduced ? 80 : 700,
    )
    return () => clearTimeout(timer)
  }, [opening, navigate, reduced])
  return (
    <LazyMotion features={domAnimation}>
      <section
        className={
          'cover-stage ' + (intro ? 'intro ' : '') + (opening ? 'opening' : '')
        }
      >
        <CalendarPaper cover />
        <div className="dust" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </div>
        <div className="cover-clippings" aria-hidden="true">
          <img
            className="desk-tiara"
            src="/media/illustrations/tiara-104.webp"
            srcSet={clippingSet('tiara')}
            sizes={clippingSizes}
            width="308"
            height="294"
            loading="lazy"
            decoding="async"
            alt=""
          />
          <img
            className="desk-gloss"
            src="/media/illustrations/lip-gloss-104.webp"
            srcSet={clippingSet('lip-gloss')}
            sizes={clippingSizes}
            width="309"
            height="294"
            loading="lazy"
            decoding="async"
            alt=""
          />
          <img
            className="desk-diary"
            src="/media/illustrations/diary-104.webp"
            srcSet={clippingSet('diary')}
            sizes={clippingSizes}
            width="309"
            height="294"
            loading="lazy"
            decoding="async"
            alt=""
          />
        </div>
        <m.div
          className="book-object"
          initial={
            intro ? { y: 95, rotate: -13, opacity: 0, scale: 0.86 } : false
          }
          animate={{ y: 0, rotate: -5, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 15, stiffness: 95 }}
        >
          <button
            className="cover-face"
            aria-label="Open the Burn Book"
            onClick={() => {
              finish()
              setOpening(true)
            }}
          >
            <CoverArt />
            <span className="cover-owner">North Shore High School</span>
            <span className="ransom">
              {['BURN', 'BOOK'].map((word, row) => (
                <span key={word}>
                  {[...word].map((letter, i) => (
                    <b key={i} style={{ '--i': row * 4 + i }}>
                      {letter}
                    </b>
                  ))}
                </span>
              ))}
            </span>
            <CoverArt stamp />
            <span className="cover-year">class of ’04</span>
            <span className="glint" aria-hidden="true" />
          </button>
          <Egg id="lipstick" className="cover-kiss" disabled={opening}>
            <Kiss />
          </Egg>
        </m.div>
        <button
          className="cover-action"
          onClick={() => {
            finish()
            setOpening(true)
          }}
        >
          Open the book
        </button>
      </section>
    </LazyMotion>
  )
}
