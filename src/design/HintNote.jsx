import './hint-note.css'

export function HintNote({
  id,
  tone = 'pink',
  rotate = -2,
  heart = true,
  arrow = true,
  children,
}) {
  return (
    <div className="hint-reserve">
      <aside
        id={id}
        role="note"
        className="hint-note"
        data-tone={tone}
        style={{ '--hint-angle': Math.min(3, Math.max(-3, rotate)) + 'deg' }}
      >
        {heart && (
          <svg className="hint-heart" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 21 3.4 12.5C-2 6.2 6.6.5 12 6c5.5-5.6 14 0 8.6 6.5Z"
              fill="#a23d68"
            />
            <path
              d="M5 8q1-2 3-1"
              fill="none"
              stroke="#fff4ed"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        )}
        {children}
      </aside>
      {arrow && (
        <svg className="hint-arrow" viewBox="0 0 60 43" aria-hidden="true">
          <path
            pathLength="1"
            d="M4 9q27-19 35 24m-11-6 12 8 8-12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  )
}
