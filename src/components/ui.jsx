import { Link } from 'react-router-dom'

import { microcopy } from '../data/microcopy'
export function StateScreen({ kind, detail, retry }) {
  const [title, body] = microcopy[kind]
  return (
    <div
      className={'state-slip state-' + kind}
      role={kind === 'error' ? 'alert' : 'status'}
    >
      {kind === 'loading' && (
        <span className="turning-pencil" aria-hidden="true">
          ✎
        </span>
      )}
      <strong>{title}</strong>
      <p>{detail || body}</p>
      {retry && (
        <button className="text-link" onClick={retry}>
          Retry
        </button>
      )}
    </div>
  )
}
export function ArchiveStatus({ archive }) {
  return archive.status === 'ready' ? null : (
    <StateScreen
      kind={archive.status}
      retry={
        ['error', 'snapshot'].includes(archive.status)
          ? archive.retry
          : undefined
      }
    />
  )
}

export function PageIntro({ label, title, children }) {
  return (
    <header className="page-intro">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      {children && <p className="page-lead">{children}</p>}
    </header>
  )
}

export function MissingPage() {
  return (
    <div className="shell page-pad">
      <h1>404</h1>
      <StateScreen kind="notFound" />
      <Link className="button" to="/">
        Return to the cover
      </Link>
    </div>
  )
}
