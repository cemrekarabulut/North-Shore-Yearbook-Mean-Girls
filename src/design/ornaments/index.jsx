import sprite from '../symbols.svg?url&no-inline'

function Symbol({ name, className = '' }) {
  return (
    <svg
      className={'paper-symbol ' + className}
      aria-hidden="true"
      focusable="false"
    >
      <use href={sprite + '#' + name} />
    </svg>
  )
}

export function Tape({ angle = -3 }) {
  return (
    <span
      className="paper-tape"
      style={{ '--paper-angle': angle + 'deg' }}
      aria-hidden="true"
    />
  )
}
export function Pin() {
  return <Symbol name="pin" className="paper-pin" />
}
export function PaperNote({ children, tear }) {
  return (
    <aside className="paper-note paper-cut world-hand" data-tear={tear}>
      {children}
    </aside>
  )
}
export function Polaroid({ children, angle = 0 }) {
  return (
    <figure
      className="paper-polaroid"
      style={{ '--paper-angle': angle + 'deg' }}
    >
      {children}
    </figure>
  )
}
export function Sticker({ children }) {
  return <span className="paper-sticker world-hand">{children}</span>
}
export function Stamp({ children }) {
  return <strong className="paper-stamp world-hand">{children}</strong>
}
export function FilmStrip({ children, label }) {
  return (
    <ol className="paper-film-strip" aria-label={label}>
      {children}
    </ol>
  )
}
export function Doodle({ name }) {
  return <Symbol name={name} className="paper-doodle" />
}
export function Sparkle() {
  return <Symbol name="star" className="paper-sparkle" />
}
