# v23 release walkthrough

| Reported issue | What the v22 code did | v23 change |
|---|---|---|
| Faculty empty leaf | The calculator and the two staff cards took up very different amounts of vertical space. | A chalkboard, two taped portraits and a compact calculator balance the leaves. |
| Lunch Table | The token accepted a drop or a table click, but the hint said only “Drag Cady’s seat.” | A post-it names both ways to seat Cady. |
| Lunch Table Trial | The case copy and buttons were present without a sentence connecting the two. | A post-it names the goal and both verdicts. |
| Forecast and city | Choose called only `choose(city)`. The effect fetched coordinates, then `scene = preview ?? liveScene` and `hour = sun ?? current.time` picked old preview values first. TvSet used a fixed 06:00–19:00 daylight window. There was also one name-matched cache and a development weather override. | City selection resets preview and clears the displayed forecast. Request generations reject stale responses. Timezone and solar events drive the clock and phase. |
| Mom’s camera | Three cues advertised a 150 px image to `srcset` even though they appeared at up to 429 CSS px. | Responsive sizes advertise the new print width and the print is capped at the actual image budget. |
| Duplicate Pocket destinations | Two links opened `/burn-book`; one passed a sticker query, while the sticker board always mounted on the notes page. | My notes keeps editing, burning and undo. Existing sticker links land on the notes form. |
| Bonus navigation | A DVD hub linked to another menu and multiple debug and editorial pages. | Engineering evidence is behind the credits. Old URLs redirect. |
| Style panel | Five toggles were behind one dialog. | Only the spine sound icon and Back Pocket time and motion controls remain. |
| Bookmarks | A plain text button next to other spine links opened a long flat list. | The hanging Menu ribbon opens five labelled groups with a current-page marker. |

## Old control decisions

| Item | Decision | Reason |
|---|---|---|
| Play Movie | Fold | The cover and Contents already open the book. |
| Scene Selections | Fold | The Menu and Contents both identify each spread. |
| Outtakes | Fold | The Bloopers demo makes a real loader’s failure path visible. |
| Director’s Commentary | Delete | Credits identify the services without placing a second layer over the book. |
| Screenplay Mode | Delete | The book already exposes sequential DOM content, links and keyboard navigation. |
| Test Screening | Fold | Actual build numbers appear under Making of. |
| Making Of | Fold | A short section beside Data sources supplies the technical context. |
| Paper sounds | Keep | The spine icon makes the single sound setting visible. |
| Wednesday pink | Fold | The calendar and Time Machine drive this automatically. |
| Ransom-note titles | Delete | Printed titles have a consistent reading order and hierarchy. |
| Cursor and touch trails | Delete | The page designs already give visible feedback. |
| Director’s commentary switch | Delete | The panel was retired. |
| Annotation voice | Keep fixed | Each chapter’s writer remains consistent. |
| Motion quality | Keep | Full and Calm remain in Back Pocket. |

Sticker assets were referenced from the placed-sticker board and the photo discovery strip. The retired feature also touched the Notes page, Pocket collection, cover/Contents hints and secret awards, the Konami entry, global and scoped CSS, local storage, tests and README. The motion and photo calibration code still uses independent decorative and photographic elements.

## Shared pieces and implementation order

1. Clean the retired features and keep the surviving destinations and saved notes.
2. Implement the ribbon in `src/components/navigation/StickyBookmark.jsx`, its dialog contents in `NavSheet.jsx` and its shared registry in `src/data/navigation.js`.
3. Share the lunch note in `src/design/HintNote.jsx` and `hint-note.css`.
4. Move Forecast derivation into `src/utils/forecastStudio.js`. Give the dials and location dialog their own components.
5. Recompose Faculty and measure left and right leaves.
6. Audit manifest print widths in `scripts/image-audit.mjs` and enforce the responsive cap in `FilmImage.jsx`.
7. Add engineering evidence and Bloopers to End Credits, then verify the whole book.

## Through Mom’s lens

The widths below are Chromium measurements in CSS px at viewports of 360, 768 and 1280 px. The original and largest prepared widths are in source pixels. The camera initially loaded a 192 px variant for several 429 px displays at 1280 px / 1×. After updating `sizes`, all five checked prints selected a 400 px variant on desktop. At 2×, the display cap uses half the largest prepared width.

| Film frame | Original / largest export | v22 display at 360 / 768 / 1280 | v23 display at 360 / 768 / 1280 | Fits at 2× |
|---|---:|---:|---:|---|
| Audience | 1392 / 1392 | 231 / 252 / 429 | 231 / 252 / 379 | Yes |
| Track stops | 847 / 847 | 231 / 252 / 429 | 246 / 252 / 379 | Yes |
| Cady sings | 1920 / 1600 | 231 / 252 / 429 | 246 / 252 / 379 | Yes |
| Audience joins | 1920 / 1600 | 231 / 252 / 429 | 246 / 252 / 379 | Yes |
| Costume print | 1920 / 1600 | 260 / 280 / 437 | 275 / 280 / 379 | Yes |

The image audit can ingest measured widths. Its default non-camera estimates flag where the general layout could request a larger display than the original supports. The shared CSS cap limits rendered film images even in those locations. No frames were upscaled.

## Production checks

- `npm run build` passed. The separate `node --test tests/*.js` run passed **102 of 102** tests. `npm run images:audit` passed its Winter Show budget checks.
- Vite’s main JavaScript chunk measures **99.06 kB gzip** (v22: 100.94 kB). The main CSS measures **20.06 kB gzip** (v22: 21.46 kB). Making of computes the HTML-initiated JavaScript download at **96.7 KiB gzip** and counts **49 JavaScript chunks**, including the lazy routes.
- Package manifests and lockfile are byte-for-byte unchanged. Locally bundled source photos are retained so the prepared asset set remains reproducible.
