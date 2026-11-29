export function BurnPaper() {
  return (
    <div className="burn-fx" aria-hidden="true">
      <span className="fire-front" />
      <i className="smoke" />
      {Array.from({ length: 8 }, (_, i) => (
        <i className={i % 2 ? 'ash' : 'spark'} style={{ '--n': i }} key={i} />
      ))}
    </div>
  )
}
export function BurnFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="burn-filter">
      <defs>
        <filter id="ragged-fire">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".06"
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="10" />
        </filter>
      </defs>
    </svg>
  )
}
