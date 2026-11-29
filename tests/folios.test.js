import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'
import { spreads } from '../src/components/book/chapters.js'
import { facesFor } from '../src/utils/flipFaces.js'

test('paper previews and call-sheet states render without client services', async (t) => {
  // Use the existing Vite JSX transform to render production components from Node.
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  t.after(() => vite.close())
  const [{ StillLeaf }, { CastCallSheet }] = await Promise.all([
    vite.ssrLoadModule('/src/components/book/StillLeaf.jsx'),
    vite.ssrLoadModule('/src/pages/CastDetail.jsx'),
  ])
  await t.test('every still is one inert article with no live widgets', () => {
    for (const spread of spreads) {
      for (const face of facesFor(null, spread, 'jump').under) {
        const html = renderToStaticMarkup(
          createElement(StillLeaf, { face, role: 'under', debug: true }),
        )
        assert.equal((html.match(/<article/g) || []).length, 1)
        assert.match(
          html,
          new RegExp('data-leaf-index="' + face.leafIndex + '"'),
        )
        assert.doesNotMatch(
          html,
          /<(canvas|iframe|audio|button|input|dialog)(\s|>)/,
        )
        for (const image of html.matchAll(/<img[^>]+>/g)) {
          assert.match(image[0], /width="\d+"/)
          assert.match(image[0], /height="\d+"/)
        }
      }
    }
  })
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
