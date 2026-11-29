# North Shore Yearbook v25

## A1 · Reproduce the turn

Run `npm run dev`. Open `/#/?chapter=winter-show&flipslow=10&flipdebug=1` and turn forward. For a backward turn start at `film-reel`. For a jump use the Menu. The flags can also precede the hash, which keeps them in effect through Menu links. Both flags are development-only.

The original implementation rendered both leaves in each face and hid one with `.right-half .leaf:first-child` or its left equivalent. The chapter's later display rule used the same selector priority and restored `display:flex` on the hidden leaf. The trace showed a right face labelled Winter Show leaf 1 containing both “Winter Talent Show” and “Through Mom’s lens” as displayed articles. It also showed the destination Spring Fling loading card briefly replacing the live base during forward, backward and jump transitions.

| Direction | Old recording | v25 recording |
| --- | --- | --- |
| Forward, Winter Show → Spring Fling | One right face displayed both leaf titles. The target first displayed the loading card. | The front contains only Winter Show leaf 1. The back contains only Spring Fling leaf 0. |
| Backward, Film Reel → Spring Fling | The face labelled Spring Fling leaf 1 displayed both Spring Fling titles after loading. | The back contains only Spring Fling leaf 1, “Share the spotlight.” |
| Jump, Plastics → Spring Fling | The live destination started on the loading card. | The previous live spread remains until a two-leaf destination preview is ready. No 3D sheet is created. |

The logged face labels correspond to the intended leaves. The observed duplication comes from the display cascade. The loading card is an independent transition issue. The inspected turning sheet already reported `preserve-3d`. The trace did not establish a browser backface bug or a React key collision. Read the sampled data in [V25_FLIP_FRAMES.json](V25_FLIP_FRAMES.json). Samples are recorded with animation-frame callbacks; background iframe scheduling can skip intermediate frames.

## A2 · Transition implementation

- `facesFor` explicitly chooses stationary, front, back and underlying leaves. Mobile turns use the actual left/right position, including a turn within one spread. Face keys are based on the spread, part and leaf index.
- `StillLeaf` mounts a single article with local print assets. The Spring Fling and Forecast cards have dedicated print compositions. Transition paper contains no canvas, audio, iframes, drag controls or live weather requests.
- The outgoing book stays mounted as preparation begins. Critical target prints request decoding with a 300 ms maximum wait. The target module begins loading in parallel. The reverse face is hidden in the initial CSS state, and the run begins after two animation frames. The 3D chain has visible overflow and both backface-visibility declarations.
- The paper keeps the outgoing dimensions during the turn. After the animation, the route commits the target in a React transition and fades the destination print over the live page. Chromium can interpolate the binding height when adjacent chapters naturally have different content heights. Calm and reduced motion use a short crossfade with no 3D sheet.

## A3 · Switches and controls

Menu respects the top safe area, leaves the complete label visible and uses the actual chapter accent with contrast-checked black or white text. The live Spring Fling button is gold, has a 44 px target and a visible focus ring. When the current page is still turning, the control indicates when it becomes available.

## B · Cast call sheets

`/cast/:id` is derived from the existing editorial actors. The English Wikipedia film article supplies verified cast article titles. Local credits fill gaps in that film page. The previous non-English link was removed from the live source, snapshot and profile link path. The call sheet preserves the list's query, filter and visible-count URL parameters. Unknown slugs offer the themed 404 and a return link.

The English article query requests a three-sentence introduction and an eligible image filename. Search fallback checks the actor's name, the short description or the film mention, and ambiguous matches. Commons supplies photographer and licence metadata independently. Its present thumbnail host and the older upload host are accepted. A thumbnail that fails to load leaves the reserved photo space intact. Verified biography data has a 30-minute in-memory title cache, a previous verified copy can be shown on a network error, and the bundled cast credits keep actor names and roles available without a biography. The text and image licence lines are separate.

## Verification

- Chromium checks logged all 17 forward transitions across the 18 spreads. Each reached its destination, and every sampled face matched its assigned leaf. Slow forward, backward and jump samples were taken at 360, 768 and 1280 px. The starting phase showed the back face hidden and the 3D wrapper with visible overflow.
- The bookmark label fit and Spring Fling's live crown control measured 44 px at all three widths. Enter broke the crown and delivered all five shares. Calm produced a crossfade without a rotating sheet.
- The call sheet had no measured horizontal spill and rendered the verified Rachel McAdams biography and Commons portrait at all three widths. Cast navigation preserved `q`, `filter` and `show` through browser Back. Nicole Crimi's call sheet showed the local Kylie George credit with no unrelated article. An unknown slug reached the themed 404.
- The Node suite includes the full direction matrix, all static previews, actor identity and URL normalization, search fixtures, and server-rendered loading, error and missing-article states. Firefox, WebKit and the operating system reduced-motion setting were unavailable in the browser session.
