import { spreadLink } from '../components/book/chapters.js'

// Keep the credits and the request demonstration linked to the real loaders.
export const sources = [
  {
    id: 'wikimedia',
    name: 'Wikimedia',
    hosts: ['en.wikipedia.org', 'commons.wikimedia.org'],
    purpose: 'English film credits, actor biographies and the soundtrack table.',
    file: 'src/services/wikimedia.js',
    usedBy: [
      ['Cast & Credits', '/credits'],
      ['Actor call sheets', '/cast/rachel-mcadams'],
      ['Soundtrack', '/soundtrack'],
    ],
    timeoutMs: 7500,
    fallback:
      'The bundled Wikipedia snapshot, then a Retry slip. Character pages stay readable.',
    modes: ['timeout', 'rate-limit', 'empty', 'offline'],
    probe: 'Loads the soundtrack table.',
  },
  {
    id: 'open-meteo',
    name: 'Open-Meteo',
    hosts: ['api.open-meteo.com', 'geocoding-api.open-meteo.com'],
    purpose: 'City search and a four-day forecast for Karen’s Forecast.',
    file: 'src/services/openMeteo.js',
    usedBy: [['Karen’s Forecast', spreadLink('forecast')]],
    timeoutMs: 8500,
    fallback:
      'The last forecast saved in this browser, or the bundled Evanston outlook.',
    modes: ['timeout', 'rate-limit', 'empty', 'offline'],
    probe: 'Requests the Evanston forecast.',
  },
  {
    id: 'tmdb',
    name: 'TMDB',
    hosts: ['api.themoviedb.org'],
    purpose: 'Poster, tagline, trailer, watch providers and film frames.',
    file: 'src/services/tmdb.js',
    usedBy: [
      ['The Film Reel', spreadLink('film-reel')],
      ['Full film reel', '/reel'],
    ],
    timeoutMs: 8500,
    fallback:
      'A 24-hour cache, one automatic retry, then a saved copy or a Retry slip. A missing key leaves the local ticket visible.',
    modes: ['timeout', 'rate-limit', 'empty', 'offline'],
    probe: 'Runs the Film Reel loader with a forced refresh.',
  },
]

export const modeLabels = {
  off: 'Normal take',
  timeout: 'Timeout',
  'rate-limit': 'Rate limit (429)',
  empty: 'Empty answer',
  offline: 'Offline',
}

export const modeHints = {
  timeout: 'The request never answers and the clock runs out.',
  'rate-limit': 'The server answers 429 and asks you to wait 30 seconds.',
  empty: 'A valid reply arrives with nothing useful inside.',
  offline: 'The connection fails before any reply.',
}
