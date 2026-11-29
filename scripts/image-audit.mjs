import { readFile } from 'node:fs/promises'
import {
  allowedWidth,
  estimatedWidths,
  printBreakpoints,
  printBudget,
} from '../src/data/printBudget.js'

const portraitFile = new URL('../src/data/film-manifest.json', import.meta.url)
const manifest = JSON.parse(await readFile(portraitFile, 'utf8'))
const input = process.argv.find((value) => value.startsWith('--measurements='))
const measurements = input
  ? JSON.parse(await readFile(input.slice('--measurements='.length), 'utf8'))
  : []
const dpr =
  Number(
    process.argv.find((value) => value.startsWith('--dpr='))?.split('=')[1],
  ) || 2
let invalid = false

console.log(
  '| Frame | Largest export | CSS px at 360 / 768 / 1280 | at ' + dpr + '× |',
)
console.log('|---|---:|---:|---|')
for (const [id, print] of Object.entries(manifest)) {
  const width = Math.max(...print.variants.map((variant) => variant.width))
  const sizes = printBreakpoints.map((viewport, index) => {
    const measured = measurements.filter(
      (row) => row.id === id && row.width === viewport,
    )
    return measured.length
      ? Math.max(...measured.map(({ css }) => css))
      : estimatedWidths(id)[index]
  })
  const soft = sizes.some((size) => size > allowedWidth(width, dpr))
  if (Object.hasOwn(printBudget, id) && soft) invalid = true
  console.log(
    '| ' +
      id +
      ' | ' +
      width +
      ' | ' +
      sizes.join(' / ') +
      ' | ' +
      (soft ? 'Check display size' : 'Fits') +
      ' |',
  )
}
if (process.argv.includes('--strict') && invalid) process.exitCode = 1
