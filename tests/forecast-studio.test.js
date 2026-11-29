import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cachedForecast,
  cacheKey,
  CACHE_TTL,
  deriveScene,
  forecastReducer,
  initialForecast,
  liveView,
  localToEpoch,
  minutesAtPlace,
  phaseFor,
} from '../src/utils/forecastStudio.js'
import { weatherCodeToScene } from '../src/data/forecast.js'

const izmir = { name: 'İzmir', latitude: 38.42, longitude: 27.14 }
const chicago = { name: 'Chicago', latitude: 41.88, longitude: -87.63 }
const day = '2026-01-16'
const sameInstant = Date.parse(day + 'T11:00:00Z')

function fixture(timezone, utcOffset, weather_code, is_day) {
  return {
    timezone,
    utcOffset,
    current: { weather_code, is_day, temperature_2m: 9 },
    days: { time: [day], sunrise: [day + 'T07:20'], sunset: [day + 'T18:10'] },
  }
}

test('İzmir can be sunny while Chicago is snowy and dark at the same instant', () => {
  const a = deriveScene(
    fixture('Europe/Istanbul', 10800, 0, 1),
    liveView,
    sameInstant,
  )
  const b = deriveScene(
    fixture('America/Chicago', -21600, 73, 0),
    liveView,
    sameInstant,
  )
  assert.deepEqual([a.weather, a.phase, a.minutes], ['clear', 'day', 840])
  assert.deepEqual([b.weather, b.phase, b.minutes], ['snow', 'night', 300])
  assert.equal(b.particles.precip, 'snow')
  assert.equal(weatherCodeToScene(1), 'clear')
  assert.equal(weatherCodeToScene(2), 'partly cloudy')
  assert.equal(minutesAtPlace(sameInstant, undefined, 10800), 840)
})

test('solar phase gradually changes on either side of the horizon', () => {
  const rise = localToEpoch(day + 'T07:20', 10800)
  const set = localToEpoch(day + 'T18:10', 10800)
  assert.equal(new Date(rise).toISOString(), '2026-01-16T04:20:00.000Z')
  assert.deepEqual(phaseFor(rise, rise, set, 1), {
    phase: 'dawn',
    darkness: 0.5,
  })
  assert.deepEqual(phaseFor(set, rise, set, 1), {
    phase: 'dusk',
    darkness: 0.5,
  })
  assert.ok(
    phaseFor(rise - 900000, rise, set, 0).darkness >
      phaseFor(rise + 900000, rise, set, 1).darkness,
  )
})

test('selecting a city clears previews and in-flight responses from the previous place', () => {
  let state = initialForecast(izmir)
  const send = (action) => {
    state = forecastReducer(state, action)
  }
  const live = fixture('Europe/Istanbul', 10800, 0, 1)
  send({ type: 'SELECT_PLACE', place: izmir, request: 1 })
  send({ type: 'DATA_LOADED', request: 1, data: live })
  send({ type: 'PREVIEW_WEATHER', value: 'snow' })
  send({ type: 'PREVIEW_TIME', value: 22 * 60 })
  assert.equal(deriveScene(state.live, state.view, sameInstant).phase, 'night')
  send({ type: 'RETURN_TO_LIVE' })
  assert.equal(
    deriveScene(state.live, state.view, sameInstant).weather,
    'clear',
  )
  send({ type: 'PREVIEW_WEATHER', value: 'snow' })
  send({ type: 'SELECT_PLACE', place: chicago, request: 2 })
  assert.equal(state.live, null)
  assert.equal(state.view.mode, 'live')
  assert.equal(
    deriveScene(state.live, state.view, sameInstant).weather,
    'neutral',
  )
  send({ type: 'DATA_LOADED', request: 1, data: live })
  assert.equal(state.status, 'loading')
  send({ type: 'DATA_FAILED', request: 1, cached: live })
  assert.equal(state.status, 'loading')
  send({
    type: 'DATA_LOADED',
    request: 2,
    data: fixture('America/Chicago', -21600, 73, 0),
  })
  assert.equal(state.status, 'ready')
})

test('short-lived snapshots are isolated by coordinates and unit', () => {
  const key = cacheKey(izmir, 'C')
  assert.notEqual(key, cacheKey(chicago, 'C'))
  assert.notEqual(key, cacheKey(izmir, 'F'))
  const cached = { [key]: { saved: 10000 } }
  assert.equal(cachedForecast(cached, izmir, 'C', 10500).saved, 10000)
  assert.equal(cachedForecast(cached, izmir, 'C', 10000 + CACHE_TTL), null)
  assert.equal(
    cachedForecast(cached, { ...izmir, private: true }, 'C', 10500),
    null,
  )
})
