import { trackedFetch } from './http.js'

const send = trackedFetch('open-meteo')
export const evanston = {
  name: 'Evanston, Illinois',
  latitude: 42.0451,
  longitude: -87.6877,
}
async function request(url, params, signal) {
  const response = await send(url + '?' + new URLSearchParams(params), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8500)]),
  })
  if (!response.ok) throw Error('Weather request failed')
  return response.json()
}
export async function searchCities(name, signal) {
  const data = await request(
    'https://geocoding-api.open-meteo.com/v1/search',
    { name, count: 5, language: 'en' },
    signal,
  )
  return (data.results || []).map((p) => ({
    name: [p.name, p.admin1, p.country].filter(Boolean).join(', '),
    latitude: p.latitude,
    longitude: p.longitude,
  }))
}
export async function loadForecast(place, signal) {
  const data = await request(
    'https://api.open-meteo.com/v1/forecast',
    {
      latitude: place.latitude,
      longitude: place.longitude,
      current: 'temperature_2m,weather_code,wind_speed_10m,is_day',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset',
      timezone: 'auto',
      forecast_days: 4,
    },
    signal,
  )
  if (
    !Number.isFinite(data.current?.temperature_2m) ||
    !data.daily?.time?.length
  )
    throw Error('Incomplete forecast')
  return {
    name: place.name,
    current: data.current,
    days: data.daily,
    timezone: data.timezone,
    utcOffset: data.utc_offset_seconds,
    saved: Date.now(),
  }
}
