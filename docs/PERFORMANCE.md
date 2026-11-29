# North Shore Yearbook performance

## Milestone 1. Baseline before performance changes

Chromium development preview, Full mode, 1363 × 936 CSS px, DPR 1. Each spread opened in a fresh document and was read once the HUD showed 120 frame intervals. The spread's task and layout-shift totals include buffered entries from navigation, and frame statistics cover the latest 120 intervals. Each turn started from a loaded spread and used Reset before the interaction. Turn statistics cover prep, run and commit as one short sample.

FPS at p95 is 1000 divided by the 95th-percentile frame interval in milliseconds. Long tasks and Long Animation Frames are independent measurements, so their columns can overlap. CLS here is the sum of shift entries without recent input for the measured spread or turn. The animation column shows the highest sampled counts of visible CSS animations with non-compositor properties and how many loop indefinitely. RGBA uses the last sampled completed images' natural dimensions × 4, including repeated DOM images. It is a proxy for decoded image memory.

| Scenario | FPS at p95 | Long tasks ≥50 ms | Long frames | CLS | Largest shift | Non-compositor peak / loops | RGBA MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Contents | 59.5 | 0 | 0 | 0.0044 | 0.0044 | 0 / 0 | 0.14 |
| Spring Fling | 59.5 | 0 | 0 | 0.0208 | 0.0208 | 0 / 0 | 1.36 |
| Forecast | 59.5 | 0 | 1 | 0.0387 | 0.0210 | 0 / 0 | 0.12 |
| Lunch Table | 59.9 | 0 | 0 | 0.0115 | 0.0071 | 1 / 0 | 0.40 |
| Faculty | 59.5 | 0 | 0 | 0.0046 | 0.0042 | 1 / 0 | 0.35 |
| Friendship Threads | 59.5 | 0 | 0 | 0.0042 | 0.0042 | 2 / 0 | 1.25 |
| End credits | 30.0 | 0 | 1 | 0.0740 | 0.0696 | 0 / 0 | 0.12 |
| Forward · Art Freaks → Faculty | 29.9 | 0 | 1 | 0.0000 | 0.0000 | 1 / 0 | 0.35 |
| Back · Forecast → Lunch Table Trial | 29.9 | 0 | 0 | 0.0000 | 0.0000 | 1 / 0 | 0.35 |
| Jump · Contents → Spring Fling | 30.1 | 0 | 0 | 0.4014 | 0.4014 | 0 / 0 | 1.36 |

The same jump from Contents to Spring Fling reproduced the 0.4014 shift in a second run. The entry was tagged `flip-commit`. Its sources were `#book-content > section.reader > div.spread:nth-of-type(1)` and `#root > div.desk > div.volume:nth-of-type(2)`. These are the shifted elements reported by Chromium.

End credits exceeded the 0.05 per-spread target. Its largest event was 0.0696. Sources included `.credits-roll`, `.credit-card` and `.credits-ticket-button`. Forecast's largest shift was 0.0210 and its sources included `.forecast-advice`, `.printed-title` and `.forecast-tools`. Spring Fling's largest shift included `.prom-credit`.

All three transitions were below the 50 FPS target at p95. The forward turn registered a long animation frame during run with zero blocking duration. Frame pacing and long tasks measure different things. The short turn windows contained 20–27 sampled intervals, and the development preview does not represent the user's physical device.

[Full baseline and jump repeat](measurements/v27-before.json) · [Calm check on Spring Fling](measurements/v27-calm-spring-fling.json)

## Reproduce in Chromium

1. Start `npm run dev`. Add `?perf=1` before the hash. A direct link on the default Vite port is `http://localhost:5173/?perf=1#/?chapter=contents`.
2. In **Back Pocket → Playback mode**, select **Full**. Open each scenario in a fresh document. For the initial-load comparison, wait for **Frames over 33 ms** to reach 120, then click **Copy report**. To isolate a settled spread, click **Reset** after it loads and wait for 120 new intervals.
3. For the forward turn, open Art Freaks and use **Turn page**. For the backward turn, open Forecast and use **Previous**. For the jump, open Contents and choose **Spring Fling** in **Menu**. Reset after the initial spread is loaded, perform the turn, and copy the report after the HUD shows idle again. Each turn separates its source, destination, kind and phase timestamps.
4. When trying to reproduce a personal stutter, keep the tab in the foreground and record the motion setting, browser, viewport and device pixel ratio. Paste the JSON into the conversation. If the clipboard is unavailable, copy the text under **Report JSON** instead.

The HUD is lazy-loaded in development and is omitted from the production output. Unsupported observer types appear as a dash. The frame sampler skips hidden-tab intervals.

## Milestone 2. Leaf activity and animation loops

The Reader enables its visible live leaves through `data-active`. One CSS layer pauses the leaf, its decorations and descendants when that flag is false. Forecast canvas and the clock, Friendship playback, scene tours and the existing End credits timer subscribe to the same activity. The fade and the turning paper keep their own timing. Turning copies use settled CSS and keep their paper dimensions. Inactive live leaves with measured dimensions use `content-visibility: auto` with those measurements as their starting intrinsic size. [Intrinsic size behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/contain-intrinsic-size)

Contents uses a static border and a rotating highlight on keyboard focus or hover in Full. Party passes and Film Reel use moving texture layers. Crown shards and the trophy use painted highlights. `crown-crack` and `draw-target` finish once and retain their last stroke frame. The Node test parses the project CSS and checks the animated properties of each declared infinite keyframe sequence.

The following is **M1 → A (central activity) → B (loop changes)**. The same Full mode scenarios ran at 1363 × 936 CSS px, DPR 1, on the Chromium development preview. See the preceding section for collection details.

| Scenario | FPS at p95 | Long tasks ≥50 ms | Long frames | CLS | Non-compositor peak |
| --- | ---: | ---: | ---: | ---: | ---: |
| Contents | 59.5 → 59.9 → 59.9 | 0 → 0 → 1 | 0 → 0 → 3 | 0.0044 → 0.0044 → 0.0061 | 0 → 0 → 0 |
| Spring Fling | 59.5 → 59.9 → 59.9 | 0 → 0 → 0 | 0 → 0 → 0 | 0.0208 → 0.0208 → 0.0000 | 0 → 0 → 0 |
| Forecast | 59.5 → 59.9 → 59.9 | 0 → 0 → 2 | 1 → 1 → 2 | 0.0387 → 0.0387 → 0.0384 | 0 → 0 → 0 |
| Lunch Table | 59.9 → 59.9 → 59.5 | 0 → 0 → 0 | 0 → 1 → 0 | 0.0115 → 0.0362 → 0.0115 | 1 → 1 → 0 |
| Faculty | 59.5 → 59.9 → 59.9 | 0 → 0 → 0 | 0 → 0 → 0 | 0.0046 → 0.0042 → 0.0042 | 1 → 1 → 1 |
| Friendship Threads | 59.5 → 59.9 → 59.9 | 0 → 0 → 0 | 0 → 0 → 0 | 0.0042 → 0.0042 → 0.0042 | 2 → 2 → 2 |
| End credits | 30.0 → 59.9 → 59.9 | 0 → 0 → 2 | 1 → 1 → 2 | 0.0740 → 0.0148 → 0.0141 | 0 → 0 → 0 |
| Forward · Art Freaks → Faculty | 29.9 → 29.9 → 30.0 | 0 → 0 → 0 | 1 → 1 → 0 | 0.0000 → 0.0000 → 0.0000 | 1 → 0 → 0 |
| Back · Forecast → Lunch Table Trial | 29.9 → 1.0 → 30.0 | 0 → 0 → 0 | 0 → 0 → 0 | 0.0000 → 0.0000 → 0.0000 | 1 → 0 → 0 |
| Jump · Contents → Spring Fling | 30.1 → 59.5 → 30.0 | 0 → 0 → 0 | 0 → 0 → 0 | 0.4014 → 0.4014 → 0.4014 | 0 → 0 → 0 |

The three Full turns still measured about 30 FPS at p95 in B. One short A sample registered a roughly one-second gap on the backward turn even though no long tasks were reported. The short transition windows can vary substantially on this preview. The Contents to Spring Fling jump again shifted by 0.4014 at commit. All sampled Calm spreads reported zero running non-compositor loops. Browser checks also confirmed the inactive live leaves and canvas-free faces during a frozen turn, a single active leaf at 390 CSS px on either side, and quiz border focus, Reel marquee and crown interactions.

[After A JSON](measurements/v27-after-activity.json) · [After B JSON](measurements/v27-after-motion.json) · [Calm inventories](measurements/v27-motion-calm.json)

## Milestone 3. Fixed book geometry

The prep frame could read a zero-height hidden copy while its lazy renderer was still suspended. That temporarily reduced the painted book to its border. A second displacement came from classic scrollbar space appearing as the document height changed.

The paper now uses one viewport-based height and fills the available book width. The spine and footer have fixed tracks. Size-contained leaves can scroll independently when the reading content exceeds the paper. The outgoing turn copy preserves the leaf's scroll position. The destination uses its already-loaded renderer, and the temporary measurement copy is gone. The Making of card reserves space for its fetched report.

Chromium checked all 18 spreads at both 1280 and 390 CSS px. Width and height agreed across chapters for the volume, reader, paper and visible leaves. The M2 baseline used a 1363 px desktop viewport. A dash means M2 had no equivalent captured run.

| Transition | Width | Mode | M2 CLS | M3 CLS |
| --- | ---: | --- | ---: | ---: |
| Contents → Spring Fling | 1280 | Full | 0.4014 | 0.000000 |
| Cover → Contents | 1280 | Full | — | 0.000000 |
| Forecast → Lunch Table Trial | 1280 | Full | 0.0000 | 0.000024 |
| Lunch Table Trial → Forecast | 1280 | Full | — | 0.000024 |
| Back Pocket → End credits | 1280 | Full | — | 0.000807 |
| End credits → Back Pocket | 1280 | Full | — | 0.000000 |
| Back Pocket → End credits | 390 | Full | — | 0.000484 |
| Contents → Spring Fling | 390 | Full | — | 0.000774 |
| Contents → Spring Fling | 1280 | Calm | — | 0.000590 |
| End credits · left → right | 390 | Calm | — | 0.000000 |

Every captured M3 transition stayed below 0.02 CLS. The Forecast round trip used the book's real turn controls and recorded the flip phase. The Calm variants recorded a fade.

Run `npm run dev`, open `/tests/reader-geometry.html` and select **Run geometry and turn checks** to reproduce. [Raw geometry and CLS comparisons](measurements/v27-fixed-geometry.json)
