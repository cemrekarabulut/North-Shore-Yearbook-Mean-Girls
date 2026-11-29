# V27 page-turn performance

This release integrates the supplied page-turn patch into the complete v26 source. It keeps the existing page turn and the lighter crossfade used in Calm and reduced-motion mode.

- `Reader.jsx` measures the destination paper in the prep phase, saves its height and removes the measurement copy before the animation. The static faces keep their existing content when the phase changes.
- `flip-papers.css` hints that the sheet will transform and pauses animations on the hidden live leaf, including its animated decorations.
- `WeatherCanvas.jsx` stops scheduling frames while the old forecast page is covered and resumes drawing when the canvas is visible again.
- `usePageFlip.js` keeps the finished paper in view until React can replace it with the live destination. The state update uses `startTransition`.

## Checks

Chromium checks covered forward and backward turns, a direct chapter jump, and the Calm and reduced-motion branches at widths from 360 to 1280 CSS px. All eleven scenarios reached their destination. The Spring Fling crown control also worked by keyboard after the turn.

| Observed during a sampled 3D turn | v26 | v27 |
| --- | ---: | ---: |
| Desktop paper articles at 1280 px | 6 | 4 |
| Mobile paper articles at 390 px | 3 | 1–2 |
| Forecast canvas clears when turning away on desktop | 21 | 0 |
| Forecast canvas clears from its first leaf on mobile | 12 | 0 |

These counts were taken in a Chromium preview. Some frame gaps still varied across runs. No physical phone benchmark was run.

In development, open `/?flipperf=1#/?chapter=forecast` and turn a page. On browsers with the Long Tasks API, the console labels recorded main-thread tasks of 50 ms or more with the phase in which they started. The diagnostic is omitted from production builds.
