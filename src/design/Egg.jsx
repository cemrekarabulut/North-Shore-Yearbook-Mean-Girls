import { eggs } from '../data/eggs'
import { useStyle } from '../components/extras/Style'
import './eggs.css'

export function Egg({
  id,
  children,
  className = '',
  type = 'button',
  onClick,
  disabled,
}) {
  const { found, discoverSecret, activeSecret } = useStyle()
  const index = eggs.findIndex((egg) => egg.id === id)
  const { label } = eggs[index]
  return (
    <button
      type={type}
      className={'yearbook-egg ' + className}
      aria-label={label}
      disabled={disabled}
      data-egg={id}
      data-found={found.includes(id)}
      data-reward={activeSecret === id}
      style={{
        '--egg-delay': -(index * 1.37) + 's',
        '--egg-period': 10 + (index % 5) + 's',
      }}
      onClick={
        type === 'button'
          ? () => {
              discoverSecret(id)
              onClick?.()
            }
          : undefined
      }
    >
      {children}
    </button>
  )
}
