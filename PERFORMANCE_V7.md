# Reel Edition v7 — interior performance pass

Based on v6 and the supplied Lighthouse screenshots (local preview). The scores are observations, not v7 measurements.

- Corrected Wednesday tint overriding the ink of themed pages. Dark Halloween and winter pages retain light text, light costume cards retain dark ink.
- Group pages align content from the top to avoid vertically recentering when the facing leaf grows. Film prints reserve their intrinsic aspect ratio.
- Image size hints distinguish hero, portrait and lunch-strip widths. Hero and selected leading scene images are eager/high priority; the rest stay lazy. Direct chapter links issue responsive preload hints for selected leading images without fetching the entire gallery. The cover retains an early responsive hint.
- Cover rendering is lazy on direct interior routes; reading reduced-motion preferences uses a native media-query hook. Scene-cut opacity uses CSS with the same timing. Framer Motion remains in animated cover and Burn Book pages. DVD screen styles move to the lazy DVD route; shared entry, fault and commentary styles stay global.
- No feature was intentionally removed. Page links, API settings, and photo sources remain unchanged. Original full-size prints remain available.

## Verification
Run `npm ci`, `npm test`, `npm run build`, then `npm run preview`. Use the same Lighthouse device mode, viewport, and cache conditions as the baseline. Test Plastics, George House, Halloween, Faculty, Lunch Table and cover; verify normal page turns, Wednesday mode, Special Features, and mobile right-hand leaf. Expand Layout Shift and Accessibility diagnostics if issues remain. Scores can vary. Render-blocking core CSS and genuine runtime dependencies cannot always be eliminated without tradeoffs. No v7 Lighthouse result is claimed; dependencies were not cached in the editing environment.
