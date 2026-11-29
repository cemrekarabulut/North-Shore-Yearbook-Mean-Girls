import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { spreads } from '../src/components/book/chapters.js'

const base = process.argv[2] || 'http://localhost:5173'
const output = resolve(process.argv[3] || 'flip-check-results')
const engines = (process.env.FLIP_BROWSERS || 'chromium,firefox,webkit').split(
  ',',
)
let playwright
try {
  playwright = await import(process.env.FLIP_PLAYWRIGHT || 'playwright')
} catch {
  console.error(
    'Point FLIP_PLAYWRIGHT to a separate Playwright installation. The app itself needs no additional dependency.',
  )
  process.exit(1)
}

await mkdir(output, { recursive: true })
const report = []
const url = (id, { mode = 'live', leaf = 0, freeze } = {}) => {
  const address = new URL(base)
  if (freeze === undefined) address.searchParams.set('flipmeasure', mode)
  if (freeze !== undefined) {
    address.searchParams.set('flipfreeze', freeze)
    address.searchParams.set('flipslow', '10')
    address.searchParams.set('flipdebug', '1')
  }
  address.hash =
    '/?' + new URLSearchParams({ chapter: id, ...(leaf && { side: 'right' }) })
  return address.href
}

async function landmarks(page, id, leaf, mode) {
  await page.goto(url(id, { mode, leaf }), { waitUntil: 'domcontentloaded' })
  const article = page.locator(
    `.surface > .leaf-set > article[data-leaf-index="${leaf}"]`,
  )
  await article.waitFor({ state: 'visible' })
  return article.evaluate(async (element) => {
    await document.fonts.ready
    const rect = (node) => {
      if (!node) return null
      const { x, y, width, height } = node.getBoundingClientRect()
      return [x, y, width, height]
    }
    return {
      leaf: rect(element),
      title: rect(element.querySelector('h1,h2')),
      hero: rect(element.querySelector('figure img,.studio-host img,img')),
      card: rect(
        element.querySelector(
          '.world-card,.faculty-pins a,.contents-print,.prom-guests li',
        ),
      ),
    }
  })
}
function maxDifference(live, still) {
  return Math.max(
    ...Object.keys(live).map((key) => {
      if (!live[key] || !still[key])
        return live[key] === still[key] ? 0 : Infinity
      return Math.max(
        ...live[key].map((value, index) => Math.abs(value - still[key][index])),
      )
    }),
  )
}

for (const engine of engines) {
  const browser = await playwright[engine].launch()
  try {
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } })
      await page.addInitScript(() =>
        localStorage.setItem('ns-motion-quality', JSON.stringify('cinematic')),
      )
      // Keep comparisons on the same initial data before network responses.
      await page.route(
        /^https?:\/\/(?!localhost[:/]|127\.0\.0\.1[:/])/,
        (route) => route.abort(),
      )
      for (const spread of spreads) {
        for (const leaf of [0, 1]) {
          const live = await landmarks(page, spread.id, leaf, 'live')
          const still = await landmarks(page, spread.id, leaf, 'still')
          report.push({
            engine,
            width,
            spread: spread.id,
            leaf,
            delta: maxDifference(live, still),
          })
        }
      }
      for (const id of ['faculty', 'spring-fling', 'forecast', 'contents']) {
        const index = spreads.findIndex((spread) => spread.id === id)
        const backwards = !index
        const start = spreads[index + (backwards ? 1 : -1)].id
        for (const freeze of [0.25, 0.5, 0.75]) {
          await page.goto(
            url(start, { leaf: width < 690 && !backwards ? 1 : 0, freeze }),
          )
          // Wait for idle warm-up and font readiness before the diagnostic turn.
          await page.evaluate(async (id) => {
            const { spreads } = await import('/src/components/book/chapters.js')
            const { turnResources } =
              await import('/src/components/book/turnResources.js')
            await turnResources(
              spreads.findIndex((spread) => spread.id === id) + 1,
            )?.ready.catch(() => {})
          }, id)
          await page
            .getByRole('button', {
              name: backwards ? 'Turn previous page' : 'Turn next page',
            })
            .press('Enter')
          await page
            .locator('.flip-papers[data-phase="run"] .flipper')
            .waitFor({ state: 'attached' })
          await page.screenshot({
            path: resolve(output, `${engine}-${width}-${id}-${freeze}.png`),
          })
        }
      }
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
await writeFile(
  resolve(output, 'landmarks.json'),
  JSON.stringify(report, null, 2),
)
const failures = report.filter(({ delta }) => delta > 1)
console.log(
  `${report.length} leaf comparisons, ${failures.length} differences over 1 px`,
)
if (failures.length) process.exitCode = 1
