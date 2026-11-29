# SE 3355 submission checklist

| Requirement | Where to review |
|---|---|
| React components and hooks | `src/pages`, `src/hooks`, `src/components` |
| Tailwind CSS | Vite plugin, `src/styles.css`, utilities in directory and cover components |
| Public APIs and load states | `src/services` and the Data sources and Bloopers sections in the credits |
| Three listings | Characters, Cast & Credits and Soundtrack |
| Dynamic detail routes | `/characters/:id` and `/glossary/:id?` |
| Keyboard navigation | Skip link, Menu dialog, page-turn buttons and labelled interactive controls |
| Responsive checks | [Layout audit](docs/LAYOUT_AUDIT.md), [v23 development notes](docs/V23_RELEASE.md) |

1. Run `npm ci`, `npm run build`, `node --test tests/*.js` and `npm run images:audit`.
2. Run `npm run dev`. Check 360, 768 and 1280 px, page turns, directory search and deep links. Open the Menu from an annex, press Esc and confirm focus returns to Menu.
3. At Karen’s Forecast, try a preview, then change cities. Check the chyron, both dials and the local time. In the credits, run Bloopers and check the loading and saved-data states.
4. In Back Pocket, try Calm and the Time Machine. In My notes, check burn and undo.
5. For live TMDB data, follow `.env.example`. Check deployment credentials and live API access before submission.
6. Submit the working deployment and repository links. Run Lighthouse on the deployed site if a score is required.
