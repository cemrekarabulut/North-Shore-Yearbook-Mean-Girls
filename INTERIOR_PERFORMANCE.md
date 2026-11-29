# Interior-page performance (Reel Edition v6)

Based on the v5 Lighthouse reports for Spring Fling, both Lunch Table leaves, both Forecast leaves and the Fitting Room. Those reports showed 77–84 performance, with the other three categories at 100. They did not provide detailed CLS attribution or all timing metrics, so the changes address likely shared causes rather than claiming a measured new score.

- Interior desk is top-aligned so late content does not recenter navigation. Cover retains its centered layout.
- Reader and chapter module requests start in parallel on direct chapter links; cover keeps deferred reader loading. Initial direct navigation does not replay the transition from the cover; actual page turns retain their animations.
- MediaSlot now relies on intrinsic dimensions, responsive CSS and sizes rather than per-image ResizeObserver/clientWidth updates. First lunch print and weather host receive eager priority. Small/medium WebP variants are encoded at quality 76 (high-resolution exports retain 84); 256/400px variants improve candidate selection. Originals remain intact. To regenerate film prints only: `python scripts/images.py --film-only` (requires Pillow).
- Forecast reserves four cards during loading, and shows matching saved data with an explicit status; the live request still runs. Location-specific cached results are not reused just because their generic display name matches.
- Regression checks: 72 Node tests passed, 99 JS/JSX source files parsed without syntax errors. Build and browser audits must be run locally; npm offline cache was incomplete. Do not interpret source-based tests as visual or network verification.

## Repeatable verification

1. Copy your own `.env.local` (do not commit it). `npm ci`, `npm test`, `npm run build`, `npm run preview`.
2. In the same browser/device mode, test the root and the exact chapter URLs using Navigation mode, without browser extensions. Repeat each measurement 2–3 times. Compare FCP, LCP, TBT, CLS and score, not only warnings. Test visible left and right leaves, mobile and desktop.
3. Check page turns, keyboard arrows, bookmarks, photo annotations and all forecast loading, error, retry and ready states. Test a city search and weather location only with permission.
4. Export new Lighthouse JSON separately from earlier versions. Use `reports/lighthouse.json` for the actual report intended for Test Screening; label the audited route when presenting it. Rebuild after saving.

Lighthouse render-blocking and unused JavaScript diagnostics may remain: React and animation libraries are still required for the project. No claim of 100 for interior pages is made without measurement.
