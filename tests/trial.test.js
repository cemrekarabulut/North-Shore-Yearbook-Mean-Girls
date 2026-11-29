import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lunchCases, trialScore } from '../src/data/lunchTrial.js'
import {
  chapters,
  resolvePage,
  spreads,
} from '../src/components/book/chapters.js'
import { judgeLook, looks } from '../src/data/fashionJury.js'
import { weatherClothes } from '../src/data/closet.js'

test('lunch trial has three credited cases and preserves the old Rulebook link', () => {
  const manifest = JSON.parse(readFileSync('src/data/film-manifest.json'))
  assert.equal(lunchCases.length, 3)
  assert.ok(lunchCases.every((item) => manifest[item.frame]?.credit))
  assert.equal(lunchCases.at(-1).id, 'regina')
  assert.equal(
    trialScore({ wednesday: 'seat', friday: 'rule', regina: 'rule' }),
    2,
  )
  assert.equal(chapters.find((item) => item.id === 'rulebook').leaves, 2)
  const index = resolvePage(new URLSearchParams('chapter=rulebook'))
  assert.equal(spreads[index - 1].title, 'Lunch Table Trial')
})

test('all ready-made outfits have short reasons and consistent jury stamps', () => {
  for (const look of looks) {
    for (const judge of judgeLook(look)) {
      assert.ok(judge.reason.length > 10 && judge.reason.length < 100)
      assert.equal(judge.approved, judge.score >= 8)
    }
  }
  assert.equal(
    judgeLook(looks.find((look) => look.id === 'pink'))[0].approved,
    true,
  )
  assert.equal(
    judgeLook(looks.find((look) => look.id === 'denim'))[0].approved,
    false,
  )
})

test('Karen gives a different recommendation when the weather changes', () => {
  assert.ok(weatherClothes('rain',12).includes('umbrella'))
  assert.ok(weatherClothes('clear',25).includes('sunglasses'))
  assert.ok(weatherClothes('snow',0).includes('mittens'))
})
