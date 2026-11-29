import { createContext, useContext } from 'react'
import { useStill } from './stillMode'

export const LeafIndexContext = createContext(null)

// The article, container query and paper classes are shared by both modes.
export function LeafFrame({ index, className = '', children, ...props }) {
  const selected = useContext(LeafIndexContext)
  const still = useStill()
  if (selected !== null && selected !== index) return null
  return (
    <article
      {...props}
      tabIndex={still ? undefined : 0}
      data-leaf-index={index}
      data-active="false"
      className={'leaf ' + className}
    >
      {children}
    </article>
  )
}
