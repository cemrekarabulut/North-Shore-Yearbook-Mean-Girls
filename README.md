<div align="center">

<img src="docs/media/banner.svg" alt="North Shore Yearbook: a fan-made, interactive Burn Book for Mean Girls (2004)" width="100%">

<br>

[![Repository](https://img.shields.io/badge/GitHub-Repository-d6336c?style=for-the-badge&logo=github&logoColor=white)](https://github.com/cemrekarabulut/North-Shore-Yearbook-Mean-Girls)

![React](https://img.shields.io/badge/React-19-ff5fa2?style=flat-square&logo=react&logoColor=white)
![Router](https://img.shields.io/badge/React_Router-7-f06595?style=flat-square&logo=reactrouter&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-e64980?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-d6336c?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-animated-c2255c?style=flat-square&logo=framer&logoColor=white)
![Tests](https://img.shields.io/badge/tests-125_passing-a61e4d?style=flat-square)

</div>

<img src="docs/media/divider.svg" alt="" width="100%">

## 🎀 Try it in 30 seconds

<table>
  <tr>
    <td align="center" width="33%">
      <h3>1 · Open the Menu</h3>
      <sub>The ribbon hanging from the top edge</sub>
    </td>
    <td align="center" width="33%">
      <h3>2 · Turn a page</h3>
      <sub>Drag a corner, swipe, or use the arrow keys</sub>
    </td>
    <td align="center" width="33%">
      <h3>3 · Poke something</h3>
      <sub>Props react. Some words do something too</sub>
    </td>
  </tr>
</table>

<img src="docs/media/stats.svg" alt="13 characters, 18 chapters, 27 dictionary terms, 8 hidden objects and 4 secret words, 3 live APIs" width="100%">

<img src="docs/media/divider.svg" alt="" width="100%">

## 📖 Inside the book

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#ffd1e3","primaryTextColor":"#3b0d24","primaryBorderColor":"#e64980","lineColor":"#e64980","fontFamily":"Georgia, serif"}}}%%
flowchart LR
  A(["🎀 Cover"]) --> B(["🗂️ Contents"])
  B --> C["👯 The Class<br/>6 spreads"]
  C --> D["🧵 Friendship<br/>Threads"]
  D --> E["🎬 Story and play<br/>7 spreads"]
  E --> F["🎞️ Film Reel"]
  F --> G(["🎒 Back Pocket"])
  G --> H(["🎬 End credits"])
```

<table>
  <tr>
    <td align="center" width="33%" valign="top">🗂️<br><b>Contents</b><br><sub>Chapters, quiz, dictionary</sub></td>
    <td align="center" width="33%" valign="top">👯<br><b>The Class</b><br><sub>Plastics, Art Freaks, Faculty,<br>George House, Aaron, The Guys</sub></td>
    <td align="center" width="33%" valign="top">🪞<br><b>13 profiles</b><br><sub>Own handwriting, own world</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top">🧵<br><b>Friendship Threads</b><br><sub>Slide through the film</sub></td>
    <td align="center" valign="top">🍽️<br><b>Lunch Table</b><br><sub>Seat Cady</sub></td>
    <td align="center" valign="top">🎃<br><b>Halloween</b><br><sub>Party looks</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top">💗<br><b>Wear Pink</b><br><sub>Try on outfits</sub></td>
    <td align="center" valign="top">⚖️<br><b>Rulebook</b><br><sub>Stamp a verdict</sub></td>
    <td align="center" valign="top">🌦️<br><b>Karen's Forecast</b><br><sub>Live weather studio</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top">❄️<br><b>Winter Show</b><br><sub>Stage and snow</sub></td>
    <td align="center" valign="top">👑<br><b>Spring Fling</b><br><sub>Break the crown</sub></td>
    <td align="center" valign="top">🎞️<br><b>Film Reel</b><br><sub>Trailer, where to watch</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top">🧮<br><b>Faculty Lounge</b><br><sub>Chalkboard and calculator</sub></td>
    <td align="center" valign="top">🎒<br><b>Back Pocket</b><br><sub>Notes · Time Machine · Calm mode</sub></td>
    <td align="center" valign="top">🎬<br><b>End credits</b><br><sub>Sources and a Bloopers button</sub></td>
  </tr>
</table>

### 🗃️ Directories

| | Page | Route | Search | Filter | Detail |
| :---: | --- | --- | :---: | :---: | --- |
| 🪞 | Characters | `/characters` | ✅ | ✅ | `/characters/:id` |
| 🎭 | Cast & Credits | `/credits` | ✅ | ✅ | `/cast/:id` |
| 🎵 | Soundtrack | `/soundtrack` | ✅ | ✅ | |
| 📚 | Plastics Dictionary | `/glossary` | ✅ | ✅ | `/glossary/:id` |
| 🎞️ | Film Reel | `/reel` | | ✅ | |
| 🔎 | Global search | `/search` | ✅ | | |

> ✦ *Some objects react when you tap them. A few words do something when typed. The Menu counts what you find.*

<img src="docs/media/divider.svg" alt="" width="100%">

## 🚀 Quick start

```sh
npm ci
npm run dev
```

<sub>Node.js 22.12 or newer.</sub>

| Command | Does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Check and build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run the tests |
| `npm run images` | Rebuild responsive film images |
| `npm run images:audit` | Check image sizes |

**Optional.** Only the Film Reel needs a TMDB key:

```sh
# .env.local  (see .env.example)
VITE_TMDB_TOKEN=your_token_here
```

<sub>`VITE_` values are visible in the built browser app. Keep the file out of git.</sub>

<img src="docs/media/divider.svg" alt="" width="100%">

## 🌐 Where the data comes from

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#ffd1e3","primaryTextColor":"#3b0d24","primaryBorderColor":"#e64980","lineColor":"#e64980","fontFamily":"Georgia, serif"}}}%%
flowchart LR
  W["📚 Wikipedia<br/>and Commons"] --> S
  M["🌦️ Open-Meteo"] --> S
  T["🎞️ TMDB<br/>and JustWatch"] --> S
  S["⚙️ services/"] --> H["🪝 hooks/"] --> P["📖 pages and book"] --> U(["💗 You"])
```

| Provider | Powers | Key |
| --- | --- | :---: |
| 📚 **Wikipedia** · CC BY-SA | Cast, credits, biographies, soundtrack | |
| 🖼️ **Wikimedia Commons** | Actor portraits, each file credited | |
| 🌦️ **Open-Meteo** | Karen's Forecast and city search | |
| 🎞️ **TMDB** | Film Reel details, images, trailer | 🔑 |
| 📺 **JustWatch** via TMDB | Where to watch | 🔑 |

<sub>Every request has loading, error with retry, and saved-copy states. The cast directory also works offline from a bundled snapshot.</sub>

<img src="docs/media/divider.svg" alt="" width="100%">

## 🧰 Built with

<div align="center">

![React](https://img.shields.io/badge/React_19-function_components_+_hooks-ff5fa2?style=for-the-badge&logo=react&logoColor=white)
![Router](https://img.shields.io/badge/React_Router_7-HashRouter_+_dynamic_routes-f06595?style=for-the-badge&logo=reactrouter&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_7-dev_server_+_build-e64980?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_4-+_CSS_layers-d6336c?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-drag_+_presence-c2255c?style=for-the-badge&logo=framer&logoColor=white)
![Fonts](https://img.shields.io/badge/Fontsource-25_self--hosted_fonts-a61e4d?style=for-the-badge)

</div>

## 🗺️ Project map

<details open>
<summary><b>Open the folder tour</b></summary>

```
src/
├── components/
│   ├── book/         chapters, leaves, cover, contents
│   ├── groups/       the six group spreads
│   ├── characters/   profile pages
│   ├── scenes/       Winter Show, Halloween, Lunch Table
│   ├── field/        Forecast, Spring Fling
│   ├── reel/         Film Reel
│   └── navigation/   Menu ribbon and page list
├── pages/            Reader, directories, quiz, glossary
├── services/         wikimedia · wikiActors · openMeteo · tmdb · http
├── hooks/            page flip, drag, calendar, saved state
├── data/             characters, glossary, quiz, hidden objects
├── design/           tokens, materials, motion, ornaments
└── utils/            pure functions: calendar, forecast, flip faces…
tests/                Node tests for the pure logic
scripts/              images, audits, build info
docs/                 performance notes, measurements, README art
```

</details>

<img src="docs/media/divider.svg" alt="" width="100%">

## ✅ Assignment checklist

| Requirement | Where |
| --- | --- |
| React, hooks, function components | `src/` |
| Tailwind CSS | `src/styles.css` · `@tailwindcss/vite` |
| Client-side routing, dynamic routes | `/characters/:id` · `/cast/:id` · `/glossary/:id` |
| Home page with intro and navigation | Cover → Contents · Menu ribbon |
| 3+ listing pages with "Show more" | Characters · Cast & Credits · Soundtrack · Dictionary |
| Search and filtering | Directories · Dictionary · global search |
| Public API data | Wikipedia · Open-Meteo · TMDB |
| Loading and error states | Every request · Bloopers demo in End credits |
| Responsive | Two leaves wide · one leaf narrow |
| Separated code | `services/` · `components/` · `hooks/` · `utils/` |

## 🧪 Quality

| | |
| :---: | --- |
| ✅ | **125 tests** passing for the pure logic · `npm test` |
| ⚡ | **99 kB** initial JavaScript (gzip) in 55 lazy chunks |
| ⌨️ | Keyboard friendly · Tab to the Menu · Esc to close |
| 🐢 | **Calm mode** for reduced motion and weaker devices |
| 📈 | Performance notes · [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) |

<details>
<summary><b>🛠️ Developer tools</b> (dev server only)</summary>

<br>

| Add to the URL | Shows |
| --- | --- |
| `?perf=1` | Performance overlay · **Reset**, then **Copy report** |
| `&layout=1` | Leaf fill, word count, overflow |
| `&flipslow=10&flipdebug=1` | Slow, labelled page turns |
| `&flipfreeze=0.75` | Freeze a turn at 75% |

</details>

<img src="docs/media/divider.svg" alt="" width="100%">

## 💌 Credits

- 🎬 Film frames and clips belong to their rights holders. Credits sit beside each scene and in End credits.
- 💬 Quotes to double-check · [`QUOTES_TO_VERIFY.md`](QUOTES_TO_VERIFY.md)
- 🌦️ Weather data by [Open-Meteo.com](https://open-meteo.com/)
- 📚 Wikipedia text under [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/)
- 📺 Provider availability by JustWatch
- 🎞️ TMDB mark by Travis Bell · [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Tmdb.new.logo.svg)

> This product uses the TMDB API but is not endorsed or certified by TMDB.

<div align="center">

*An independent fan project. Not affiliated with Paramount Pictures.*

<img src="docs/media/footer.svg" alt="Made with love for Mean Girls fans" width="100%">

</div>
