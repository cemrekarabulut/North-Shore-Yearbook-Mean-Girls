import { createContext, useContext } from 'react'

export const LeafIndexContext = createContext(null)

// The article, container query and paper classes are shared by both modes.
export function LeafFrame({ index, className = '', children, ...props }) {
  const selected = useContext(LeafIndexContext)
  if (selected !== null && selected !== index) return null
  return (
    <article
      {...props}
      data-leaf-index={index}
      data-active="false"
      className={'leaf ' + className}
    >
      {children}
    </article>
  )
}
