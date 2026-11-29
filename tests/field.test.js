import test from 'node:test'
import assert from 'node:assert/strict'
import { getGateVerdict, shardPath } from '../src/utils/field.js'
import {
  weatherCodeToScene,
  temperature,
  voices,
  outfit,
} from '../src/data/forecast.js'
import { wardrobe } from '../src/data/outfitRules.js'
import { isTyping } from '../src/utils/extras.js'
import { spreads, bookmarks } from '../src/components/book/chapters.js'
test('the calendar gate selects different film frames and unambiguous verdicts', () => {
  const yes = getGateVerdict({ pink: true }),
    no = getGateVerdict({ pink: false })
  assert.match(yes.frame, /lunch-invite/)
  assert.match(no.frame, /lunch-refusal/)
  assert.equal(no.verdict, "You can't sit with us!")
})
test('WMO codes, including freezing rain, snow showers and unknowns, drive real wardrobe items', () => {
  for (const [code, scene] of [
    [0, 'clear'],
    [2, 'partly cloudy'],
    [3, 'cloudy'],
    [48, 'fog'],
    [56, 'drizzle'],
    [67, 'rain'],
    [86, 'snow'],
    [99, 'thunder'],
    [null, 'neutral'],
    [180, 'neutral'],
  ]) {
    assert.equal(weatherCodeToScene(code), scene)
    assert.equal(voices[scene].length, 3)
    assert.ok(wardrobe.includes(outfit(scene, 15)[0]))
  }
  assert.equal(temperature(0, 'F'), 32)
  assert.equal(temperature(15, 'C'), 15)
  assert.equal(temperature(-40, 'F'), -40)
})
test('the crown has eight stable, distinct destinations', () => {
  const endpoints = Array.from({ length: 8 }, (_, i) => shardPath(i))
  assert.deepEqual(endpoints[3], shardPath(3))
  assert.equal(new Set(endpoints.map((p) => p.x + ',' + p.y)).size, 8)
})
test('local controls reserve arrow keys; Forecast and Spring Fling have bookmarks', () => {
  assert.ok(
    isTyping({ closest: (selector) => selector.includes('[data-local-keys]') }),
  )
  assert.equal(isTyping({ closest: () => null }), false)
  for (const id of ['forecast', 'spring-fling']) {
    assert.ok(bookmarks.some(([, url]) => url.includes('chapter=' + id)))
    assert.equal(spreads.filter((s) => s.id === id).length, 1)
  }
})
import { skyLayers, particleCount, demoOverride, WIND_FAST } from '../src/data/forecast.js'
import { clothes, weatherClothes, togglePiece } from '../src/data/closet.js'
const allScenes = ['clear', 'partly cloudy', 'cloudy', 'fog', 'drizzle', 'rain', 'snow', 'thunder', 'neutral']
test('weather recommendations only name garments in the shared closet', () => {
  assert.equal(Object.keys(clothes).length,14)
  for (const scene of allScenes) for (const c of [-5,3,15,25]) {
    const ids = weatherClothes(scene,c)
    assert.equal(ids.length,3)
    assert.ok(ids.every(id => clothes[id]))
  }
  assert.ok(weatherClothes('rain',15).includes('raincoat'))
  assert.deepEqual(togglePiece(togglePiece(['tee'],'tote'),'tote'),['tee'])
})
test('sky layers pick one clear look per scene, day or night, and flag fast wind', () => {
  assert.equal(skyLayers('clear', true).sun, true)
  assert.equal(skyLayers('clear', false).moon, true)
  assert.equal(skyLayers('clear', false).sun, false)
  assert.equal(skyLayers('rain', false).stars, false)
  assert.equal(skyLayers('thunder').flash, true)
  assert.equal(skyLayers('snow').precip, 'snow')
  assert.equal(skyLayers('fog').fog, true)
  assert.equal(skyLayers('cloudy', true, WIND_FAST).windy, true)
  assert.equal(skyLayers('cloudy', true, WIND_FAST - 1).windy, false)
  assert.equal(particleCount('rain'), 80)
  assert.equal(particleCount('rain', true), 40)
  assert.equal(particleCount('snow'), 70)
})
test('demo parameters only override what they name', () => {
  assert.equal(demoOverride(new URLSearchParams('')), null)
  assert.deepEqual(demoOverride(new URLSearchParams('demoWeather=snow&demoNight=1&demoWind=40')), { weather_code: 73, is_day: 0, wind_speed_10m: 40 })
  for (const scene of allScenes.filter((s) => s !== 'neutral'))
    assert.equal(weatherCodeToScene(demoOverride(new URLSearchParams('demoWeather=' + scene)).weather_code), scene)
})
import { createField, stepField } from '../src/components/field/weather-canvas.js'
test('weather particles are created per scene, halve in lite mode, and stay inside the screen while stepping', () => {
  const rain = skyLayers('rain'), snow = skyLayers('snow'), night = skyLayers('clear', false)
  assert.equal(createField(rain, 300, 200).drops.length, 80)
  assert.equal(createField(skyLayers('drizzle'), 300, 200).drops.length, 40)
  assert.equal(createField(rain, 300, 200, true).drops.length, 40)
  assert.equal(createField(snow, 300, 200).flakes.length, 70)
  assert.equal(createField(night, 300, 200).stars.length, 40)
  assert.equal(createField(skyLayers('clear'), 300, 200).drops.length, 0)
  const f = createField(snow, 300, 200)
  for (let i = 0; i < 400; i++) stepField(f, 0.05, 300, 200, i % 2 === 0)
  assert.ok(f.flakes.every((p) => p.y >= -6 && p.y <= 206 && p.x >= -6 && p.x <= 306))
  const r = createField(rain, 300, 200)
  for (let i = 0; i < 400; i++) stepField(r, 0.05, 300, 200)
  assert.ok(r.rings.length <= 12)
})
