# North Shore Yearbook

**SE 3355 Web Programming midterm project by Cemre Karabulut.**

An interactive *Mean Girls* (2004) wiki presented as a Burn Book. Browse the Characters, Cast & Credits and Soundtrack directories, search the yearbook, and open character or actor details. The book shows two leaves on wide screens and one on narrow screens.

Built with React 19, Vite, Tailwind CSS, React Router and Framer Motion.

## Run locally

Use Node.js 22.12 or newer.

```sh
git clone https://github.com/cemrekarabulut/North-Shore-Yearbook-Mean-Girls.git
cd North-Shore-Yearbook-Mean-Girls
npm ci
npm run dev
```

Open the local URL printed by Vite.

`npm test` runs the Node tests. `npm run build` checks them, generates the Making of data, and writes the deployable app into `dist/`. `npm run preview` serves that production build locally.

## Deploy on Vercel

Import this repository as a Vite project. The build command is `npm run build`, and the output directory is `dist`. For live Film Reel data, configure either `VITE_TMDB_TOKEN` or `VITE_TMDB_API_KEY` in the project environment. Set `VITE_SITE_URL` to the production URL when it is available.

## Open the book

- **Menu** hangs from the upper edge. It groups all chapters and directory links. Use Tab to reach it, Enter to open it, and Esc to return focus to the ribbon. The cover, Contents and page-turn controls also remain available.
- **Contents** groups chapters as film prints. The Class Index links to both profiles and their group spreads. The quiz and dictionary have their own cover cards above the three assignment directories. Cast and track counts appear only on a successful live catalog response.
- **The Plastics Dictionary** has A–Z thumb tabs, category pills, a daily entry and a Random word button. Search, sorting and Show more are stored in the URL. Entry details show the full definition.
- **Cast & Credits** opens in-book actor call sheets at `/cast/:id`. Back to cast restores the same search, category and listing size. The actor’s character links to its local profile.
- **Back Pocket** links to My notes, the quiz and End credits. It contains the Time Machine and the Full/Calm motion switch. Paper sounds use the icon on the spine. The calendar and Time Machine set the Wednesday theme.
- **My notes** saves to the current browser. Burn a note and use the undo message before it expires.
- **Lunch Table** lets you seat Cady. **Lunch Table Trial** asks you to stamp a verdict for each case. The post-its describe the controls.
- **Faculty Lounge** includes a chalkboard and the calculator. Enter an equation or open the keypad.
- **End credits** lists the providers, build figures and a Bloopers button that runs a simulated request failure. The scroll pauses on hover, focus or touch. Calm and reduced motion use a manual scroll.
- Earlier chapter, numerical-page and directory bookmarks still resolve. Former DVD scene or script links open Contents; former bonus links open End credits. Former sticker links open My notes.

## Hidden objects

Explore scene props and type `FETCH`, `BURN`, `WEDNESDAY` or `OCT3` outside form fields to trigger their original effects. Eight objects and four codes provide ten counted discoveries because two codes share their matching object. The Menu shows progress. Reloading preserves discoveries in this browser. Calm and reduced motion show static feedback. The existing post-credits ticket remains a separate reveal.

## Architecture

- `src/components/book/chapters.js` defines the stable chapter registry. `src/pages/Reader.jsx` renders the book and `src/hooks/usePageFlip.js` manages turns. Its two-frame start phase displays stationary print layers with explicit leaf IDs from `src/utils/flipFaces.js`. `LeafView` and `LeafFrame` render the same leaf in live and still modes. The 350 ms preparation gate chooses a fade when a turn resource misses its deadline.
- `src/pages/reader-geometry.css` sets the shared frame for all chapters. Long leaves scroll within the book. Run the geometry checks at `/tests/reader-geometry.html` in the development server.
- `src/design/leaf-activity.css` applies the Reader’s visible-leaf activity flag to CSS animations. Canvas and timed playback subscribe to the same flag. The Node tests check that infinite keyframes use only compositor-friendly properties.
- `src/design/` contains palette, type and ornament styles. `HintNote.jsx` renders the shared instructions. `src/components/navigation/` implements the themed ribbon and dialog.
- `src/data/eggs.js` defines the eight objects. `src/design/Egg.jsx` supplies the button and `src/utils/eggs.js` migrates and updates the saved list without duplicates.
- `src/components/field/Forecast.jsx` requests forecasts. The reducer and the pure `deriveScene()` in `src/utils/forecastStudio.js` keep city, view, time and weather synchronized.
- The leaf registry and directory routes lazy-load their renderers. All photography used by the book stays in the repo.

## APIs and attribution

| Provider | Used by |
| --- | --- |
| English Wikipedia · CC BY-SA | Cast & Credits, actor biographies, Characters and Soundtrack |
| Wikimedia Commons · individual file licences | Actor portraits and credits |
| Open-Meteo | Karen’s Weather Studio and city search |
| TMDB | Film Reel details, images, trailer and provider availability |
| JustWatch | Provider availability via TMDB |
| Paramount Pictures and clip publishers | Film frames and linked clips, credited beside the scene or in End credits |

The [English film cast](https://en.wikipedia.org/wiki/Mean_Girls#Cast) supplies the credit index. Actor call sheets use a matching English article to request a short introduction and a freely licensed image. Search matches are verified before text is shown. Commons supplies the separate photographer and licence credit. If an article cannot be verified, the yearbook still shows its local credit. A title cache serves recent verified biographies, and the bundled cast snapshot keeps the directory usable offline.

Open-Meteo works without a key. **Change location** opens the city search. Each city change clears the previous forecast and preview. The lever and dial can preview conditions while **Back to live** restores the current city data. The city’s timezone and sunrise/sunset determine the clock and sky. Coordinates entered through **Use my location** are used for that request and are omitted from saved places and weather cache. Confirmed search results can be listed as recent cities. A valid city-and-unit cache is kept for 15 minutes and used on failure. The bundled Evanston sample is explicitly marked as saved.

Put your credentials in a local `.env.local` file using the names in `.env.example`. The rest of the book works without TMDB credentials. Review the exact API notice and logo in End credits. The bundled blue square TMDB mark is credited to Travis Bell, CC BY-SA 4.0. [Logo source and license](https://commons.wikimedia.org/wiki/File:Tmdb.new.logo.svg)

## Images and layout checks

- The ready-to-use film images are in `public/`. Regenerating them with `npm run images` requires the original `photo-inbox/` kept separately.
- `npm run images:audit` checks the camera print width budgets at 2×. It reports the rest of the manifest with estimated component widths. `scripts/image-audit.mjs --measurements=...` accepts actual browser records.
- In development, append `&layout=1` to a chapter link or visit `/#/glossary?layout=1`. On mobile turn the leaf to inspect both sides. The overlay reports occupied height, body words and horizontal spill.
- For a development-only turn diagnostic, append `&flipslow=10&flipdebug=1&flipfreeze=0.75` to a chapter URL.
- For the development-only Performance HUD, open `/?perf=1#/?chapter=contents`. Use **Reset** before an interaction and **Copy report** after it. See the [baseline and reproduction steps](docs/PERFORMANCE.md).
- In development, open `/?flipperf=1#/?chapter=forecast` to label browser long tasks by page-turn phase in the console.
- For film dialogue see [quotes](QUOTES_TO_VERIFY.md). The guides, instructions and scripted previews use original text.

This is an independent fan project. The film, stills and clips belong to their respective rights holders.
