# North Shore Yearbook v26

## Diagnosis

The old [layer recording](v26-frames/v25-layers.json) came from Chromium at 45% into forward, backward and mobile turns.

| Hypothesis | Result |
| --- | --- |
| H1 · Simplified still | Confirmed. Faculty still rendered a registry title and hero image. The live chalkboard, taped print, staff cards and calculator came from a different component. |
| H2 · Layer context | Confirmed in part. Old copies had world tokens, but the Faculty still computed `container-type: normal` and lacked the real article classes. The live Faculty article computed `inline-size`. |
| H3 · Overlap | Duplicate destination leaves confirmed. The old target leaf was present in both the underlayer and the rotating back. The outgoing live article was already hidden in the recorded run frame. The specific label “Staff album” from the reported screenshot did not appear in the supplied v25 source or in this reproduction. |
| H4 · Flattened backface | The recorded v25 turn already had `preserve-3d` and backface hiding in Chromium. A broken backface was not isolated. The new stage and sheet leave overflow visible and keep effects inside the faces. |
| H5 · Entrance states | The old implementation replaced the preview with a fresh live mount, which started the regular entrance styles. Initial browser comparisons recorded moving landmarks until comparison inputs and motion were held equal. |
| H6 · Resource timing | The v25 readiness budget covered print decoding and waited for the module at the end. Fonts were outside the gate. In v26, unavailable fonts exercised the fade fallback. The checked Chromium 3D captures used installed fonts and prepared photos. |

## Layer model

| Layer | Forward S → T | Backward S → T | Mobile turn |
| --- | --- | --- | --- |
| Base, z1 | S left and T right | T left and S right | No separate leaf during the physical turn |
| Front, z3 | S right | S left | S selected leaf |
| Back, z3 | T left | T right | T selected leaf |
| Shade, z4 | Inside each face | Inside each face | Inside each face |
| Commit | T live | T live | T selected live |

Jumps keep the scene cut. Lite, reduced motion and missed readiness use a short fade. The outgoing page remains visible while a destination module loads. The target has a 350 ms budget for module, world fonts and critical prints. Adjacent spreads start warming in idle time. The staged turn uses two animation-frame callbacks before starting. The animation-end handler commits the live page and removes transition layers together, with a duration watchdog for suppressed events.

## Same leaf, two modes

`LeafView` supplies the world and still context. `LeafFrame` owns each indexed article. Inert copies use the same real UI, including buttons and labels. Network, timers and motion hooks are guarded where they are used. The weather console keeps its gradient, sun and cloud art in stills and mounts its canvas only when live. Forecast dialog IDs use React's unique IDs.

The still layer handles legacy motion separately from the marked motion fixtures. Entrance landmarks marked in this release include photos and tape, Faculty chalk, group cards, Contents tickets, verdict cards, wardrobe cards and the credits reveal. Marked loops include the world ambience, winter rig, photo-orbit faces, dictionary sheen, Halloween ornaments, Spring Fling décor and Weather Studio clouds. Other legacy motion in the reader is suppressed by the central still rule. CSS outside the reader is outside this migration.

The Menu now belongs to the book frame. Its icon and label sit below the lip and inherit the chapter accent. The cover has its own safe-area anchor.

## Reproduce the checks

Run `npm run dev` and open `/?flipslow=10&flipfreeze=0.75&flipdebug=1#/?chapter=art-freaks`. Use **Turn page** to show the Faculty turn. `flipfreeze` accepts values from 0 to 1. Remove it from the URL to let the turn finish. For a backward turn start in `george-house` and choose **Previous**.

Run `node scripts/flip-check.mjs http://localhost:5173` with Playwright available separately. If needed, set `FLIP_PLAYWRIGHT` to a separately installed package's ESM entry. Set `FLIP_BROWSERS=chromium` to select one engine. The optional runner measures both leaves of every spread at 1280 and 390 px and captures 25%, 50% and 75% frames for Contents, Faculty, Forecast and Spring Fling.

## Recorded checks

- `node --test tests/*.js`: 120 passing tests. The render test compares 36 live and still initial HTML pairs, covering every leaf and filtering the inert/visibility metadata.
- Chromium: 72 opening-state landmark comparisons at 1280 and 390 px. All recorded deltas were 0 px after matching initial data and settling motion. See [landmarks.json](v26-frames/landmarks.json).
- Faculty: [v25 at 75%](v26-frames/faculty-v25-75.png), [v26 at 25%](v26-frames/faculty-v26-25.png), [50%](v26-frames/faculty-v26-50.png), [75%](v26-frames/faculty-v26-75.png), and [normal live state](v26-frames/faculty-v26-live.png). The 3D snapshots used a paused 7.5-second animation with three distinct rotation matrices.
- The recorded geometry uses matched initial component state. It does not cover every state after an interaction or a live service response. Firefox and WebKit were not available in this session.
