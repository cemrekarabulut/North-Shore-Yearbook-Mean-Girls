import { skyLayers, weatherCodeToScene } from '../data/forecast.js'

export const liveView = { mode: 'live' }
export const CACHE_TTL = 15 * 60 * 1000
const minutesInDay = 24 * 60
const twilight = 45 * 60 * 1000

export function cacheKey(place, unit) {
  return [
    place.latitude.toFixed(2),
    place.longitude.toFixed(2),
    unit.toLowerCase(),
  ].join(',')
}

export function cachedForecast(cache, place, unit, now = Date.now()) {
  if (place.private) return null
  const entry = cache?.[cacheKey(place, unit)]
  return entry && now >= entry.saved && now - entry.saved < CACHE_TTL
    ? entry
    : null
}

export function initialForecast(place) {
  return { status: 'idle', place, live: null, view: liveView, request: 0 }
}

export function forecastReducer(state, action) {
  switch (action.type) {
    case 'SELECT_PLACE':
      return {
        status: 'loading',
        place: action.place,
        live: null,
        view: liveView,
        request: action.request,
      }
    case 'DATA_LOADED':
      return action.request === state.request
        ? { ...state, status: 'ready', live: action.data }
        : state
    case 'DATA_FAILED':
      return action.request === state.request
        ? { ...state, status: 'error', live: action.cached || null }
        : state
    case 'PREVIEW_WEATHER':
    case 'PREVIEW_TIME': {
      if (!state.live) return state
      const field = action.type === 'PREVIEW_WEATHER' ? 'weather' : 'time'
      return {
        ...state,
        view: { ...state.view, mode: 'preview', [field]: action.value },
      }
    }
    case 'RETURN_TO_LIVE':
      return { ...state, view: liveView }
    default:
      return state
  }
}

// Open-Meteo's default ISO timestamps are local values without a suffix.
export function localToEpoch(time, offset) {
  return time && Number.isFinite(offset)
    ? Date.parse(time + 'Z') - offset * 1000
    : NaN
}

export function minutesAtPlace(now, timezone, fallbackOffset = 0) {
  try {
    if (timezone) {
      const values = new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        hourCycle: 'h23',
        hour: '2-digit',
        minute: '2-digit',
      }).formatToParts(now)
      const hour = Number(values.find((part) => part.type === 'hour').value)
      const minute = Number(values.find((part) => part.type === 'minute').value)
      return hour * 60 + minute
    }
  } catch {}
  const fixed = new Date(now + fallbackOffset * 1000)
  return fixed.getUTCHours() * 60 + fixed.getUTCMinutes()
}

export function phaseFor(now, sunrise, sunset, isDay) {
  const mix = (value) => Math.min(1, Math.max(0, value))
  if (Number.isFinite(sunrise) && Number.isFinite(sunset)) {
    if (Math.abs(now - sunrise) < twilight)
      return {
        phase: 'dawn',
        darkness: 1 - mix((now - sunrise + twilight) / (2 * twilight)),
      }
    if (Math.abs(now - sunset) < twilight)
      return {
        phase: 'dusk',
        darkness: mix((now - sunset + twilight) / (2 * twilight)),
      }
    isDay = now >= sunrise && now < sunset
  }
  return isDay ? { phase: 'day', darkness: 0 } : { phase: 'night', darkness: 1 }
}

const skies = {
  clear: ['#517faf', '#c6e3fa'],
  'partly cloudy': ['#6684aa', '#dedceb'],
  cloudy: ['#7784a0', '#dddce7'],
  fog: ['#78899e', '#e0e8ea'],
  drizzle: ['#435979', '#91a0b9'],
  rain: ['#374463', '#73849d'],
  snow: ['#7186a4', '#edf1f9'],
  thunder: ['#292d49', '#61718e'],
  neutral: ['#657283', '#ccd1db'],
}
export const weatherStops = Object.keys(skies).filter(
  (key) => key !== 'neutral',
)

export function deriveScene(live, view, nowAtPlace = Date.now()) {
  if (!live)
    return {
      weather: 'neutral',
      phase: 'idle',
      minutes: 720,
      darkness: 0,
      skyGradient: 'linear-gradient(#657283, #ccd1db)',
      stars: false,
      particles: skyLayers('neutral'),
    }

  const offset = live.utcOffset ?? 0
  const localMinute = minutesAtPlace(nowAtPlace, live.timezone, offset)
  const minutes =
    view.mode === 'preview' ? (view.time ?? localMinute) : localMinute
  const weather =
    view.mode === 'preview' && view.weather
      ? view.weather
      : weatherCodeToScene(live.current.weather_code)
  const midnight =
    Math.floor((nowAtPlace + offset * 1000) / 86400000) * 86400000 -
    offset * 1000
  const dayKey = new Date(midnight + offset * 1000).toISOString().slice(0, 10)
  const day = live.days.time.indexOf(dayKey)
  const sunrise = localToEpoch(live.days.sunrise?.[day], live.utcOffset)
  const sunset = localToEpoch(live.days.sunset?.[day], live.utcOffset)
  const previewTime = view.mode === 'preview' && view.time !== undefined
  const instant = previewTime ? midnight + minutes * 60000 : nowAtPlace
  const fallbackDay =
    previewTime || day < 0 || !Number.isFinite(live.current.is_day)
      ? minutes >= 360 && minutes < 1140
      : !!live.current.is_day
  const { phase, darkness } = phaseFor(instant, sunrise, sunset, fallbackDay)
  const particles = skyLayers(
    weather,
    darkness < 0.6,
    live.current.wind_speed_10m,
  )
  const colors = skies[weather] || skies.neutral
  return {
    weather,
    phase,
    darkness,
    minutes: minutes % minutesInDay,
    particles,
    stars: particles.stars,
    skyGradient: 'linear-gradient(' + colors.join(', ') + ')',
  }
}

export function clockLabel(minutes) {
  return (
    String(Math.floor(minutes / 60)).padStart(2, '0') +
    ':' +
    String(minutes % 60).padStart(2, '0')
  )
}
