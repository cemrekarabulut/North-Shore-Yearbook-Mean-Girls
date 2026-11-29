import { useState } from 'react'
import { useLocalState } from '../../hooks/useLocalState'
import { groupProviders, buildImageUrl } from '../../services/tmdb'
import { tmdbMovieUrl } from './TmdbCredit'

const regions = {
  TR: 'Türkiye',
  US: 'United States',
  GB: 'United Kingdom',
  AU: 'Australia',
  CA: 'Canada',
  DE: 'Germany',
  ES: 'Spain',
  FR: 'France',
  IT: 'Italy',
}

function suggestedRegion() {
  try {
    const code = new Intl.Locale(navigator.language).maximize().region
    if (regions[code]) return code
  } catch {
    /* A browser may supply an unknown locale. */
  }
  return 'US'
}

function Provider({ provider, configuration }) {
  const [failed, setFailed] = useState(false)
  const logo = buildImageUrl(configuration, provider.logoPath, 'w92', 'logo')
  return (
    <li>
      {logo && !failed && (
        <img
          src={logo}
          width="28"
          height="28"
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      {provider.name}
    </li>
  )
}

export function Providers({ data }) {
  const [saved, setRegion] = useLocalState('ns-reel-region', suggestedRegion())
  const region = Object.hasOwn(regions, saved) ? saved : suggestedRegion()
  const options = groupProviders(data?.providers || {}, region)
  return (
    <section className="reel-providers">
      <label>
        Viewing region
        <select value={region} onChange={(e) => setRegion(e.target.value)}>
          {Object.entries(regions).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {data ? (
        Object.entries({ stream: 'Stream', rent: 'Rent', buy: 'Buy' }).map(
          ([key, label]) => (
            <section className="reel-provider-group" key={key}>
              <h3>{label}</h3>
              {options[key].length ? (
                <ul>
                  {options[key].map((p) => (
                    <Provider
                      key={p.id}
                      provider={p}
                      configuration={data.configuration}
                    />
                  ))}
                </ul>
              ) : (
                <p>No listings for this region.</p>
              )}
            </section>
          ),
        )
      ) : (
        <p>Regional listings appear when the reel connects.</p>
      )}
      <p className="reel-attribution">
        Watch provider data by{' '}
        <a href="https://www.justwatch.com/">JustWatch</a> ·{' '}
        <a href={options.link || tmdbMovieUrl + '/watch?locale=' + region}>
          View on TMDB
        </a>
      </p>
    </section>
  )
}
