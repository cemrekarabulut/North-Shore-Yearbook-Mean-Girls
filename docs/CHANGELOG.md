# North Shore Yearbook changelog

## v21

Photograph discoveries and a separate sticker collection, a development layout audit, a weather studio with a shared SVG closet, tactile character scenes, a travel scrapbook, a spring crown interaction, an end-credit roll, and Janis’s map folded into Lunch Table.

## v20

Ready-made looks and individual jury reasons, Lunch Table Trial, a two-leaf Spring Fling, a location scout’s file, and the object-based Back Pocket.

## Earlier editions

### V12 CHANGES

# V12 — North Shore magazine edition

- Quiz validates the result parameter before conversion; missing results open the quiz cover. Five questions, previous-question navigation, deterministic scoring with recent-choice tie resolution, character portrait results, and shareable links.
- Karen's Forecast uses an imaginary school TV broadcast framing the film's weather joke. Real Open-Meteo data, fallback and location controls remain unchanged.
- Rulebook uses CSS garment illustrations, a five-day completion indicator, per-day rule verdicts and a final approval stamp. Existing rule engine and sharing remain.
- Burn Book uses a tear-off notebook aesthetic, sticker placement feedback and clearer empty-state copy. Back Pocket and Contents use envelope and admission-ticket motifs.
- Winter costume contact sheet removes the oversized image reservation and retains original photo proportions.
- Removed four duplicated copies of V11's global creative stylesheet. New feature-specific styles use separate files.

Verification: 81/81 Node tests passed, including two new quiz regression tests. Production build could not run because Vite is unavailable in this environment. Browser rendering and Lighthouse are not verified.

### V13 CHANGES

# V13
Return ribbon remembers the last book URL in sessionStorage. Rulebook adds daily fitting slips, editable days and a cafeteria invitation. Credits become a production archive; forecast and fitting room get interactive additions. 82 tests passed; production build unavailable without Vite.

## Build warning fixes
- Removed duplicate textarea placeholder.
- Corrected malformed reel CSS selector and moved filter breakpoints after the base rule.
- Renamed return-page test to match screening discovery. 82 tests passed; 20 source CSS files parsed. Production build not run locally (Vite unavailable).

### V14 CHANGES

# V14 – North Shore Pop-Up Edition

- Quiz: lipstick-shaped progress, themed collectible result card, print action. Existing five-question scoring and result links retained.
- Character profiles: themed handwriting treatments, visible motifs, compact biographies, 13 character-specific mini experiences (some use a shared choice/reveal mechanism). Actor credits remain available.
- Friendship Threads follows character chapters; Film Reel precedes Back Pocket. Stable chapter links retained; contents and screenplay derive order from chapters.
- Weather: Open-Meteo conditions, wind and day/night fields drive CSS backgrounds; outfit suggestions. The host is a film still in a fictional studio, not a video or animated presenter.
- Fitting Room: six local crops of existing film stills, selectable outfit board and snapshot preview. These are film-inspired photo swatches, not independent product images or virtual try-on.
- Winter second spread: cue controls and Mom Cam still-image mode; Halloween second spread: costume matching and sequential photo booth.
- Spring Fling: CSS folding stage and five-piece interactive crown. No verified Spring Fling stills were present in the supplied archive, so the stage uses a clearly labeled fan-made reconstruction with an existing Cady portrait. Add verified frames to the existing photo-inbox workflow if desired. No new TMDB scene images have been verified.
- Calculator: typed two-operand expressions, including modulo and division by zero. Burn Book notes receive character-specific paper colors. Existing note actions retained.

Validation: 85 Node tests passed; source parsed with TypeScript and CSS with PostCSS. Vite is not installed in the execution environment, so production build, actual browser rendering, interaction and Lighthouse remain to be checked locally. No new package dependencies. Run npm ci, npm test, npm run build, npm run preview. Copy your own .env.local; do not publish tokens.

### V15 CHANGES

# V15 — Paper Theatre Edition

- Character folios use handwriting throughout, with compact expandable biography, relationships and scene links. Several characters share existing font families with differentiated styling; no new font dependencies.
- Janis’s interactive cafeteria map is inside her character folio. Its old named URL redirects to the map; the reading sequence, index and screenplay no longer include a standalone map spread.
- Six AI-generated Y2K product images replace the fitting-room CSS garment drawings. The wardrobe retains its combination and snapshot functionality. These images are original generated assets, not movie stills.
- Spring Fling uses CSS perspective and independently hinged paper scenery planes, with an automatic reveal, fold button and angle control. This is a stylized digital paper theatre, not a physically simulated 3D model. No film stills were fabricated.
- Karen's existing live forecast and weather-reactive backdrop remain, with a more compact TV frame and fewer explanatory boxes. Karen is represented by an existing film photograph, not animated presenter footage.
- Existing quiz, secrets, API functionality and return navigation remain.
- Validation: Node tests and source syntax parsing. Full Vite production build and end-to-end browser interaction/Lighthouse tests are not confirmed in this environment.

### V16 CHANGES

# V16 — The Living Yearbook

## Implemented
- Reader: Spring Fling occupies both leaves; automatic CSS 3D paper unfolding after page transitions, separate transparent illustrated layers, cursor angle and mobile single-stop handling. Existing crown sharing retained. Source artwork is fan-made concept imagery, not film footage.
- Halloween and Winter Show: one spread each, photo/costume and camcorder-frame interactions. Old second-part links resolve to the surviving spread.
- Janis: restored independent cafeteria map; shorter profile with drawable sketchbook. Screenplay, chapter links and group links updated.
- Fashion: six transparent garment cutouts, a single stylised dress form with independently overlaid garments, mobile change controls and captured look preview. Existing generated product imagery reused, not movie stills. The form is an illustration, not a photorealistic virtual try-on.
- Forecast: collapsible city/unit remote, TV framing and current temperature, atmosphere refinements, local fashion inspiration for mild/warm conditions. Existing API and cache retained. Karen remains a still photograph, not a video presenter.
- Characters: handwriting throughout, new Regina/Karen/Jason interactions and Janis sketchpad, retained distinct earlier experiences. Not all profiles are completely redesigned.
- Atlas: manual selection instead of auto tour; story/set distinction, selected-location archive, original optional live map. Existing Wikipedia enrichment remains. Toronto reference added: https://www.sullivanstudiostoronto.com/industry-information/10-tv-shows-and-movies-that-have-shot-in-toronto . No newly verified then/now image pairs supplied.
- Contents and Back Pocket: collapsible extras/settings; personal notes wording simplified; Rulebook memo collapsible; quiz styling retained with minor refinements.

## Validation and limits
- `npm test`: 91/91 passed (four V16 checks added; legacy assertions updated to requested changes).
- Static TypeScript parser: 131 JS/JSX/MJS files, duplicate JSX attributes checked, no parse errors; PostCSS parser: 25 CSS files, no parse errors. These checks are not a production build or visual validation.
- `npm ci` failed in this environment; `npm run build` ran screening but could not execute Vite (`vite: not found`).
- Chromium attempt on isolated stage preview timed out. No live browser screenshot, responsive test, API request validation, accessibility score, or Lighthouse score can be claimed for V16.
- The pop-up is a full-spread CSS 3D prototype, not a verified physical simulation or complete paper-engineering mechanism. Opening animation wired to reader transitions; exit folding not implemented. No guarantee on visual alignment until browser testing.
- Existing return navigation, API clients, quiz scoring, Easter Eggs and core course routes retained in source; full runtime regression remains to be performed.

## Run locally
Copy your local environment settings into `.env.local` privately, then run `npm ci`, `npm test`, `npm run build`, `npm run preview`. Never include `.env.local` in a submission. VITE-prefixed values are exposed to browser code, so don't use a privileged secret there.

### V17 FASHION JURY

# Fashion Jury update
Two leaves replace the former Wear Pink spread. Four deterministic character-specific judges score fourteen complete outfit presets from the supplied art. Pink is an editorial tag, not pixel analysis. The supplied outfits are composite pictures, not independently swappable clothing layers. The former separate weekly Rulebook remains available. The studio reference is decorative; actual weather data is still rendered separately. The objects board and catalog are retained as reference assets, not wired to new interactions. Production build and visual/Lighthouse checks require local Vite dependencies.

### V18 FLAT SPRING

# V18 — Spring Fling flat view

The 3D pop-up idea was dropped as too complex. Spring Fling now uses a normal flat view.

- `PopupStage.jsx`: stacked film frames (stage or crowd, foreground, crown button). No hinged planes, no `translateZ` crown volume, no pointer-driven camera yaw, no opening animation.
- `popup-stage.css`: no `perspective` or `preserve-3d`.
- `living-v16.css`: old diorama rules, `page-unfold` and `book-camera-settle` removed.
- Kept: crown breaking and sharing with five guests (click or drag), "Turn toward the audience" swap, film frame credit.
- `still`, `staticPreview`, `closing` props are still accepted (Reader passes them) but unused.
- This supersedes the "CSS 3D paper unfolding" notes in `V16_CHANGES.md`.
- Not changed: Fitting Room closet doors and the book page flip.

### V19 INTEGRATION

# V19 full project integration
Base: full V18 Mix & Match archive. All supplied V19 patch files overlaid in their original paths. The existing two-leaf WednesdayWardrobe, 43 fashion layers, ready-made outfits and Fashion Jury are preserved. V19 deliberately replaces the Spring Fling 3D view with flat film frames and keeps crown sharing. Karen receives the new TV channels and canvas weather. Eight compatible existing fashion images were copied into the new forecast asset contract; a decorative studio desk crop was made from the existing studio artwork. Remaining assets use the supplied fallback logic; run npm run assets:check for the list. AssetImage fallback reset on file changes; canvas context guard added. No environment keys included. 100 tests passed. Production build blocked by missing Vite dependency; browser and Lighthouse unverified.

### V19 KARENS FORECAST

# V19: Karen's Forecast as a TV broadcast

Presentation only. `openMeteo.js`, city search, location, units, cache, offline snapshot and error states are unchanged.

- `TvSet.jsx`: TV frame, screen, Karen, chyron (CH 3, ON AIR, city, temperature, clock, marquee) and the three channels (NOW, 4 DAY, WHAT TO WEAR).
- `WeatherCanvas.jsx` + `weather-canvas.js`: one canvas inside the screen. Sun rays, rain (2 depths, splash rings), drizzle, snow (3 depths), fog, stars and moon. Particle state lives in plain objects, not React state.
- Clouds: `cloud-1..3.webp` as three parallax lanes, CSS-drawn strips if the files are missing. Lightning is a CSS flash overlay.
- `Forecast.jsx`: left leaf is the TV with channel buttons and a gear panel (city, location, units). Right leaf shows status, retry and the data credit.
- `data/forecast.js`: `skyLayers()`, `particleCount()`, `outfitPieces()` (returns piece ids), `demoOverride()`.
- `data/assetContract.js`: single list of every image the student provides. `data/fittingRoom.js`: the 16 pieces.
- `npm run assets:check` lists missing images as warnings. `npm test` does not depend on them.

Missing images fall back to placeholders: CSS TV frame, CSS cloud strips, film-frame polaroid for Karen, coloured paper shapes for clothes.

Motion rules: canvas stops when the screen is off view or the tab is hidden; one static frame under reduced motion and in page-turn copies; Lite halves the particle count; `devicePixelRatio` is capped at 2.

Dev only: `?demoWeather=clear|partly cloudy|cloudy|fog|drizzle|rain|snow|thunder`, `&demoNight=1`, `&demoWind=40`.

Reader: Spring Fling no longer delays page turns (the old 950 ms fold wait is gone). Forecast sets `data-weather` on `.reader` while it is open for a faint edge tint.

Not done here: Fitting Room (section 6), Lighthouse, `vite build` (no network in the authoring environment).
