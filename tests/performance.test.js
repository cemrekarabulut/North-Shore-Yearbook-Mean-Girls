import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

// Crawlers must receive the actual plain-text file rather than the SPA HTML.
test('robots.txt exists and the SPA fallback excludes crawler and asset files', () => {
  const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8')
  assert.equal(robots.trim(), 'User-agent: *\nAllow: /')
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
  const pattern = new RegExp('^' + config.rewrites[0].source + '$')
  for (const path of ['/robots.txt', '/favicon.svg', '/assets/main.js', '/media/cover/cover-640.webp']) {
    assert.equal(pattern.test(path), false, path)
  }
  assert.equal(pattern.test('/characters'), true)
})

test('the responsive book cover has every advertised image size', () => {
  for (const width of [320, 480, 500, 550, 640, 768, 900]) {
    assert.ok(existsSync(new URL(`../public/media/cover/cover-${width}.webp`, import.meta.url)))
  }
})


test('decorative cover images offer smaller responsive files', () => {
  const cover = readFileSync(new URL('../src/components/book/Cover.jsx', import.meta.url), 'utf8')
  for (const name of ['tiara', 'lip-gloss', 'diary']) {
    const original = readFileSync(new URL(`../public/media/illustrations/${name}.webp`, import.meta.url))
    for (const width of [104, 160, 208, 308]) {
      const image = readFileSync(new URL(`../public/media/illustrations/${name}-${width}.webp`, import.meta.url))
      assert.ok(image.length < original.length, `${name}-${width}`)
    }
    assert.ok(cover.includes(`srcSet={clippingSet('${name}')}`))
  }
})

test('cover entry defers reader rendering while retaining navigation state', () => {
  const home = readFileSync(new URL('../src/pages/Home.jsx', import.meta.url), 'utf8')
  assert.ok(home.includes("lazy(() => import('./Reader'))"))
  assert.ok(home.indexOf('usePageFlip()') < home.indexOf('if (!flipState.page)'))
  assert.ok(home.includes('<Suspense'))
})

test('critical local fonts have matching crossorigin WOFF2 preload links', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
  for (const [name, weight] of [['caveat', 600], ['dm-sans', 400], ['dm-serif-text', 400], ['barlow-condensed', 700]]) {
    assert.ok(css.includes(`@fontsource/${name}/latin-${weight}.css`))
    assert.ok(html.includes(`rel="preload" as="font" type="font/woff2" crossorigin href="/node_modules/@fontsource/${name}/files/${name}-latin-${weight}-normal.woff2"`))
  }
})

test('direct book links start the chapter and reader downloads in parallel', () => {
  const home = readFileSync(new URL('../src/pages/Home.jsx', import.meta.url), 'utf8')
  const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8')
  const loader = readFileSync(new URL('../src/components/book/leafLoaders.js', import.meta.url), 'utf8')
  assert.ok(home.includes("Promise.all([import('./Reader'), preloadLeaf(page)])"))
  assert.ok(main.includes('if (page) preloadReader(page)'))
  assert.ok(loader.includes('promise ||= load()'))
})

test('interior layout is anchored and initial direct links do not animate a page turn', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
  const layout = readFileSync(new URL('../src/components/Layout.jsx', import.meta.url), 'utf8')
  const flip = readFileSync(new URL('../src/hooks/usePageFlip.js', import.meta.url), 'utf8')
  assert.ok(layout.includes('data-cover={cover}'))
  assert.ok(css.includes(".desk[data-cover='false'] { align-content: start; }"))
  assert.ok(flip.includes('const [shown, setShown] = useState(position)'))
})

test('responsive film prints retain dimensions, priority controls and valid files', () => {
  const slot = readFileSync(new URL('../src/components/book/FilmImage.jsx', import.meta.url), 'utf8')
  assert.ok(!slot.includes('ResizeObserver'))
  assert.ok(slot.includes('width={full.width}'))
  assert.ok(slot.includes('height={full.height}'))
  assert.ok(slot.includes('sizes={sizes}'))
  const manifest = JSON.parse(readFileSync(new URL('../src/data/film-manifest.json', import.meta.url)))
  for (const photo of Object.values(manifest)) {
    for (const variant of photo.variants) {
      assert.equal(readFileSync(new URL('../public' + variant.src, import.meta.url)).length, variant.bytes)
    }
  }
  assert.ok(manifest['lunch-invite/01'].variants.some(v => v.width === 256))
})


test('Wednesday paper tint does not override dark scene or group ink', () => {
  const css = readFileSync(new URL('../src/book-extras.css', import.meta.url), 'utf8')
  assert.ok(css.includes(".leaf:not(.world):not(.film-world)"))
  const winter = readFileSync(new URL('../src/components/scenes/winter.css', import.meta.url), 'utf8')
  assert.ok(winter.includes(".winter-leaf:not(.atelier):not(.cue-desk) { color: #fff3d9; }"))
})

test('direct chapter image hints use existing responsive film files', () => {
  const hints = readFileSync(new URL('../src/utils/earlyPrints.js', import.meta.url), 'utf8')
  for (const path of hints.matchAll(/\/media\/film\/optimized\/[^\s",]+\.webp/g)) {
    assert.ok(existsSync(new URL('../public' + path[0], import.meta.url)), path[0])
  }
  const group = readFileSync(new URL('../src/components/groups/GroupSpread.jsx', import.meta.url), 'utf8')
  assert.ok(group.includes('sizes={heroSizes}'))
  assert.ok(group.includes('priority'))
})

test('reader avoids eager cover animation runtime and DVD styles are route-scoped', () => {
  const home = readFileSync(new URL('../src/pages/Home.jsx', import.meta.url), 'utf8')
  const effects = readFileSync(new URL('../src/components/extras/Effects.jsx', import.meta.url), 'utf8')
  assert.ok(home.includes("lazy(() => import('../components/book/Cover')"))
  assert.ok(!effects.includes('framer-motion'))
})
