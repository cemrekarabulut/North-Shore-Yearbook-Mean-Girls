# North Shore Yearbook v24

## What changed

| Area | Implementation |
| --- | --- |
| Navigation | Removed the dashed related rows from the character groups, the extra profile and cover links, the Dictionary's See also links, and the Lunch Table Trial shortcut on the refusal page. Kept the chapter itself, the profile photo strips, all destinations and the existing legacy redirects. |
| Contents | The chapter registry supplies the page numbers. Editorial character data supplies the alphabetical Class Index. The quiz and dictionary are large cards. Characters, Cast & Credits and Soundtrack form the three directory cards. Cast and track counts appear only after successful live responses. |
| Dictionary | The book has sticky thumb tabs, a daily word, search, category pills, random navigation and compact index cards. The term route contains the full entry. Filter and pagination parameters still work. |
| Discoveries | Eight native buttons are integrated into the scenes. The calculator opens its secret when it evaluates division or modulo by zero. The typed FETCH and OCT3 codes share the doodle and calendar entries. Typing BURN or WEDNESDAY unlocks the two other counted entries. The existing ticket still has its own reveal. |
| Saved data | The existing discovery key is retained. Invalid values, retired IDs and duplicate IDs are discarded safely. The Menu derives its counter from known IDs. |

## Responsive before and after

Chromium viewports were 900 px tall. Each Contents cell is left/right leaf fill. The Dictionary diagnostic measures the open index as one folio. The v24 overlay measures visible cards inside wrappers used only for grid positioning, so their gutters do not count as occupied space. The v23 dictionary had no overlay and was measured with the same underlying diagnostic.

| Viewport | Contents v23 | Contents v24 | Dictionary v23 | Dictionary v24 |
| --- | ---: | ---: | ---: | ---: |
| 360 px | 90% / 96% | 57% / 73% | 97% | 95% |
| 768 px | 57% / 96% | 57% / 74% | 95% | 83% |
| 1280 px | 60% / 96% | 65% / 72% | 94% | 77% |

No opening-state horizontal spill was recorded at those widths. Both Contents leaves land in the requested 55–75% range. At 360 px Dictionary cards use a single column with the thumb-tab rail still visible.

At 360 px all eight object targets measured at least 44 × 44 CSS pixels. Enter operated each button, including Calculate after entering `9/0`. Tab reached the mouse ears through the costume controls. The Menu reached 8/10 after the eight objects and 10/10 after the two additional typed codes. The Dictionary search, category and letter parameters, detail link, random entry, Back and disabled letter were exercised. Live data in the Contents showed 13 cast credits and 14 soundtrack tracks during the check. These API counts are observations rather than fixed values.

Calm was toggled using the Back Pocket controls. Computed styles confirmed that the quiz border, portrait orbit, ping, Dictionary pin sway and entry animations were disabled. The browser also applied the reduced-motion CSS condition in a temporary test page. The quiz border, orbit and ping and the Dictionary sway and entry animations switched from their normal names to none. The operating system preference was left untouched.

## Explaining the code

1. `src/components/book/Contents.jsx` renders the index. `src/utils/contents.js` builds its alphabetical rows and deterministic paper angles.
2. `src/pages/Glossary.jsx` reads the URL to determine what to display. `src/utils/glossary.js` owns filtering, the daily word and the random choice.
3. `src/data/eggs.js` registers the physical objects and codes. `src/design/Egg.jsx` wraps a real button. `src/utils/eggs.js` adds discoveries idempotently, and `src/hooks/useSecretCodes.js` keeps the existing key listener and browser storage.
4. `src/dev/LayoutAudit.jsx` measures the reader leaves and can also audit the Dictionary index.

The production build and the independent test run passed with **108 of 108** tests. The Winter Show image budget audit passed. Package metadata and lockfile are unchanged.
