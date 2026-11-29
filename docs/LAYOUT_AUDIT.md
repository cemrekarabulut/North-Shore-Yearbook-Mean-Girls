# v23 responsive layout audit

Chromium, 900 px tall. Each cell gives the v22 left/right fill, then the v23 left/right fill. Parentheses give the v23 body-word count for each leaf. The mobile leaves open individually. This diagnostic measures occupied vertical space in the opening state.

| Spread | 360 px | 768 px | 1280 px |
|---|---|---|---|
| contents | 90/96% → 90/96% (16/0w) | 62/96% → 57/96% (16/0w) | 63/97% → 60/96% (16/0w) |
| plastics | 89/98% → 88/98% (30/29w) | 89/93% → 80/98% (30/29w) | 88/89% → 87/95% (30/29w) |
| art-freaks | 67/83% → 65/83% (23/12w) | 73/85% → 71/91% (23/12w) | 79/87% → 79/89% (23/12w) |
| faculty | 90/71% → 63/66% (5/0w) | 90/35% → 64/70% (5/0w) | 89/33% → 75/74% (5/0w) |
| george-house | 76/87% → 66/87% (19/14w) | 74/90% → 72/95% (19/14w) | 82/83% → 79/93% (19/14w) |
| aaron | 83/82% → 83/80% (23/18w) | 83/71% → 82/71% (23/18w) | 80/62% → 80/62% (23/18w) |
| the-guys | 72/85% → 70/76% (25/28w) | 79/81% → 76/83% (25/28w) | 81/70% → 80/71% (25/28w) |
| friendship | 81/93% → 79/93% (7/18w) | 72/90% → 71/90% (7/18w) | 94/81% → 94/80% (7/18w) |
| lunch-table | 96/87% → 95/86% (0/5w) | 91/94% → 95/83% (0/5w) | 90/95% → 96/75% (0/5w) |
| halloween | 89/92% → 88/91% (10/13w) | 85/91% → 85/90% (10/13w) | 89/75% → 88/72% (10/13w) |
| passing-notes | 92/99% → 92/99% (0/4w) | 66/99% → 60/99% (0/4w) | 77/99% → 72/99% (0/4w) |
| rulebook | 73/86% → 91/84% (12/7w) | 79/88% → 90/83% (12/7w) | 63/95% → 83/95% (12/7w) |
| forecast | 92/79% → 95/73% (17/14w) | 91/77% → 95/70% (17/14w) | 89/59% → 96/60% (17/14w) |
| winter-show | 78/96% → 76/95% (13/24w) | 53/95% → 60/95% (13/24w) | 50/95% → 59/93% (13/24w) |
| spring-fling | 64/96% → 64/96% (0/5w) | 70/94% → 70/94% (0/5w) | 88/95% → 88/95% (0/5w) |
| film-reel | 93/88% → 92/83% (40/21w) | 92/61% → 92/54% (40/21w) | 92/66% → 92/55% (40/21w) |
| back-pocket | 86/66% → 48/16% (0/0w) | 94/71% → 52/17% (0/0w) | 96/65% → 61/23% (0/0w) |
| end-credits | 50/42% → 50/94% (45/44w) | 54/56% → 37/94% (45/44w) | 63/66% → 41/94% (45/44w) |

- Chromium measured 108 leaves across 18 spreads. The final diagnostic reported no horizontal spill. Both HintNotes stayed within the visible leaf.
- Faculty occupies 63/66%, 64/70% and 75/74% from narrow to wide. Both leaves meet the 55–75% target. Controls and captions remain readable in the tested layout.
- Other spreads use their own compositions. Dense leaves remain visible in the table. The credits deliberately use a scrollable roll and a separate page of credit cards.
- Chromium checks also covered Escape and Menu focus return, the Faculty keypad and a modulo-by-zero expression, Calm across an annex link, Notes and the old Outtakes route. The Forecast interaction used a fixed İzmir response. The Node fixtures cover a snowy night, an İzmir/Chicago comparison, stale requests and solar phase boundaries.
- Live production credentials, physical touch hardware, OS-level reduced motion and a full-site contrast scan were outside this verification. Calm and reduced-motion CSS target the new components.
