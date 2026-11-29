import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { allowedWidth, printBudget } from '../src/data/printBudget.js'

test('every viewfinder image has a variant for the maximum display size at DPR 2', () => {
  const prints = JSON.parse(
    readFileSync(new URL('../src/data/film-manifest.json', import.meta.url)),
  )
  for (const [id, widths] of Object.entries(printBudget)) {
    const native = Math.max(...prints[id].variants.map(({ width }) => width))
    assert.ok(Math.max(...widths) <= allowedWidth(native, 2), id)
  }
})
