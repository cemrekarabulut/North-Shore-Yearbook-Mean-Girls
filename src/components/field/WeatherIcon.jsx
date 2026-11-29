// 4 günlük tahmindeki küçük ikonlar. Hepsi kodla çizilmiş SVG; görsel dosyası gerekmez.
const cloud = 'M7 17h9a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 6 10.5 3.3 3.3 0 0 0 7 17z'

export function WeatherIcon({ scene }) {
  const stroke = { stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', fill: 'none' }
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" className="tv-icon">
      {(scene === 'clear' || scene === 'partly cloudy') && (
        <g {...stroke} transform={scene === 'clear' ? '' : 'translate(-3 -3) scale(.8)'}>
          <circle cx="12" cy="12" r="4" fill="#ffd45e" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
        </g>
      )}
      {['partly cloudy', 'cloudy', 'rain', 'drizzle', 'snow', 'thunder', 'neutral'].includes(scene) && (
        <path d={cloud} fill="#e7eef7" {...stroke} transform={scene === 'partly cloudy' ? 'translate(2 1)' : ''} />
      )}
      {(scene === 'rain' || scene === 'drizzle') && <path d="M9 19l-1 2M13 19l-1 2M17 19l-1 2" {...stroke} stroke="#8fc3ff" />}
      {scene === 'snow' && <path d="M9 20h.01M13 21h.01M17 20h.01" {...stroke} strokeWidth="2.6" stroke="#fff" />}
      {scene === 'thunder' && <path d="M12 16l-2 3h3l-1 3" {...stroke} stroke="#ffd45e" />}
      {scene === 'fog' && <path d="M4 9h16M6 13h14M4 17h16" {...stroke} stroke="#dfe3ec" />}
    </svg>
  )
}
