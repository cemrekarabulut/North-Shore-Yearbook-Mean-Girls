# Lighthouse refinement

Baseline user measurement on the local production cover: Performance 98, Accessibility 100, Best Practices 100, SEO 92. This is not a new measurement and does not cover all routes.

- Added a real public/robots.txt and excluded it from the Vercel SPA fallback.
- Re-generated responsive cover images from the original with WebP quality 75 and added a 768px variant. Decorative images were compressed without changing their dimensions. Original cover source remains in photo-inbox.
- Lazy-loaded the optional commentary dock. Motion animations remain; scene cuts use the existing lightweight animation features, and note layout animations use domMax on their own route.
- Improved Film Reel filter label contrast and 1/2/4-column responsive layout.
- Added tests for crawler routing and cover assets. No fabricated Lighthouse scores.

## Retest on Windows

1. Copy your own `.env.local` privately from your previous project (rotate the previously exposed credential first). Never upload it or a built `dist` folder containing the credential. Run `npm ci`.
2. Run `npm test`, `npm run build`, `npm run preview`.
3. Visit http://localhost:4173/robots.txt and verify it shows only User-agent: * and Allow: /.
4. Run Lighthouse on the cover in a fresh browser profile or InPrivate window, desktop and mobile, then test the Film Reel and character listing separately. Scores can vary with device, network, date, and cache. Expand any remaining failing audits to identify their URLs; do not remove working features merely to satisfy an unused-code estimate.
5. Export actual Lighthouse JSON (the report menu) to `reports/lighthouse.json`, run `npm run build` again so Test Screening displays the genuine result, and repeat against the deployed URL before submitting.

This update was unit-tested; a fresh build and browser audit must be run on a machine with compatible Vite dependencies. No API token, node_modules or old dist is included in the distribution.

## v5 refinement
The user's v4 desktop cover audit showed 99/100/100/100. It identified cover-640.webp, tiara.webp and lip-gloss.webp, a font dependency chain and estimated unused JavaScript.

- New 500 and 550 px cover variants and quality 66 WebP compression, generated from the master. The image selection still matches the book's CSS size. Three desk clippings now have responsive derivatives (104/160/208/308 px), with sizes accounting for their horizontal padding. Original clipping images remain available.
- Preload the four locally installed WOFF2 fonts identified in the audit, using Vite-managed asset URLs. Check the built HTML and Network panel to verify these requests are resolved and not duplicated.
- Split the reader rendering module from the cover entry with React.lazy and Suspense. Keep page-flip state in Home so existing navigation semantics remain intact. Other routes remain lazy. The unused-JS diagnostic can still report framework and interaction code not exercised by the cover audit; it is not a reason to delete working functionality.
- Three additional regression tests, 69/69 passed locally. Production build, font preload resolution, visual regression and a new Lighthouse score still require verification on the user's installed environment. Do not report estimated savings as new Lighthouse results.
