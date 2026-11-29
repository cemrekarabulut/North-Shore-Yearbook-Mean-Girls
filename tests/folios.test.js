import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { createServer } from 'vite'
import { spreads } from '../src/components/book/chapters.js'

test('paper previews and call-sheet states render without client services', async (t) => {
  // Use the existing Vite JSX transform to render production components from Node.
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  t.after(() => vite.close())
  const [
    { LeafView },
    { CastCallSheet },
    { preloadLeaf },
    { StyleContext },
    { QualityContext },
    { CalendarContext },
  ] = await Promise.all([
    vite.ssrLoadModule('/src/components/book/Leaves.jsx'),
    vite.ssrLoadModule('/src/pages/CastDetail.jsx'),
    vite.ssrLoadModule('/src/components/book/leafLoaders.js'),
    vite.ssrLoadModule('/src/components/extras/Style.jsx'),
    vite.ssrLoadModule('/src/components/groups/Quality.jsx'),
    vite.ssrLoadModule('/src/hooks/useCalendarMode.js'),
  ])
  await t.test(
    'all 36 live and still leaves have identical initial markup',
    async () => {
      const h = createElement
      const calendar = { key: '2004-10-03', mode: 'ordinary', days: 0 }
      const style = { calm: false, pink: false, found: [] }
      const clean = (html) =>
        html.replace(/ (?:data-still|inert|aria-hidden)="[^"]*"/g, '')
      for (const [n, spread] of spreads.entries()) {
        const renderer = (await preloadLeaf(n + 1)).default
        for (const leaf of [0, 1]) {
          const render = (mode) =>
            renderToStaticMarkup(
              h(
                MemoryRouter,
                null,
                h(
                  StyleContext.Provider,
                  { value: style },
                  h(
                    QualityContext.Provider,
                    { value: { quality: 'cinematic' } },
                    h(
                      CalendarContext.Provider,
                      { value: calendar },
                      h(
                        Routes,
                        null,
                        h(
                          Route,
                          { element: h(Outlet, { context: {} }) },
                          h(Route, {
                            index: true,
                            element: h(LeafView, {
                              spread,
                              leaf,
                              mode,
                              renderer,
                            }),
                          }),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            )
          const still = render('still')
          assert.equal((still.match(/<article/g) || []).length, 1, spread.id)
          assert.doesNotMatch(still, /<(?:canvas|iframe|audio)(?:\s|>)/)
          assert.equal(
            clean(still),
            clean(render('live')),
            spread.id + ':' + leaf,
          )
        }
      }
    },
  )
  const actor = {
    name: 'Rachel McAdams',
    roles: [{ id: 'regina-george', name: 'Regina George' }],
  }
  const render = (status, article = null) =>
    renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(CastCallSheet, {
          actor,
          status,
          article,
          retry: () => {},
          backTo: '/credits?q=rachel&show=12',
        }),
      ),
    )
  await t.test(
    'loading, error and missing article preserve the local cast information',
    () => {
      const loading = render('loading')
      assert.match(loading, /aria-busy="true"/)
      assert.match(loading, /cast-photo-slot.*data-loading="true"/)
      assert.match(loading, /href="\/characters\/regina-george"/)
      const error = render('error')
      assert.match(error, /role="alert"/)
      assert.match(error, /Retry/)
      assert.match(error, /credits\?q=rachel&amp;show=12/)
      assert.doesNotMatch(render('missing'), /Read on Wikipedia/)
    },
  )
})
