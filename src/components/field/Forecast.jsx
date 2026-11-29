import { useActiveLeaf, useStill } from '../book/stillMode'
import { useEffect, useReducer, useRef } from 'react'
import { useStyle } from '../extras/Style'
import { TvSet, WeatherOutlook } from './TvSet'
import { ChangeLocation } from './ChangeLocation'
import { ForecastDial } from './ForecastDial'
import { SkyCompare } from './SkyCompare'
import { Closet } from './Closet'
import { weatherClothes } from '../../data/closet'
import { FilmImage } from '../book/FilmImage'
import { SceneLeaf } from '../scenes/SceneShell'
import { BookTitle } from '../extras/Title'
import { useLocalState } from '../../hooks/useLocalState'
import { useVisibleMinute } from '../../hooks/useVisibleMinute'
import { evanston, loadForecast } from '../../services/openMeteo'
import {
  cachedForecast,
  cacheKey,
  clockLabel,
  deriveScene,
  forecastReducer,
  initialForecast,
  weatherStops,
} from '../../utils/forecastStudio'
import snapshot from '../../data/evanston-snapshot.json'
import './field.css'
import './tv.css'

export default function Forecast() {
  const still = useStill()
  const { calm, pink } = useStyle()
  const [office, dispatch] = useReducer(
    forecastReducer,
    evanston,
    initialForecast,
  )
  const [cache, save] = useLocalState('ns-weather-cache-v2', {})
  const [unit, setUnit] = useLocalState(
    'ns-weather-unit',
    globalThis.navigator?.language === 'en-US' ? 'F' : 'C',
  )
  const request = useRef(0)
  const cacheRef = useRef(cache)
  cacheRef.current = cache
  const active = useActiveLeaf()
  const now = useVisibleMinute(active)
  const { status, place, live, view } = office

  function select(next) {
    dispatch({ type: 'SELECT_PLACE', place: next, request: ++request.current })
  }

  useEffect(() => {
    if (!still && status === 'idle') select(evanston)
  }, [still, status])

  useEffect(() => {
    if (still || status !== 'loading') return
    const controller = new AbortController()
    const id = office.request
    const latest = () => request.current === id && !controller.signal.aborted
    loadForecast(place, controller.signal)
      .then((data) => {
        if (!latest()) return
        if (!place.private)
          save((previous) => {
            const entries = Object.entries(previous || {}).filter(
              ([key]) => key !== cacheKey(place, unit),
            )
            return Object.fromEntries([
              ...entries.slice(-7),
              [cacheKey(place, unit), data],
            ])
          })
        dispatch({ type: 'DATA_LOADED', request: id, data })
      })
      .catch(() => {
        if (!latest()) return
        const cached = cachedForecast(cacheRef.current, place, unit)
        dispatch({
          type: 'DATA_FAILED',
          request: id,
          cached:
            cached ||
            (cacheKey(place, unit) === cacheKey(evanston, unit)
              ? snapshot
              : null),
        })
      })
    return () => controller.abort()
  }, [office.request, place, status, unit, still])

  const scene = deriveScene(live, view, now)
  const celsius = live?.current.temperature_2m
  const recommended = weatherClothes(scene.weather, celsius ?? 16)
  const weatherStop = Math.max(0, weatherStops.indexOf(scene.weather))
  const dialStatus = live ? clockLabel(scene.minutes) : '—'
  const advice = !live
    ? 'Waiting for the forecast.'
    : ['rain', 'drizzle', 'thunder'].includes(scene.weather)
      ? 'Take the umbrella and raincoat.'
      : scene.weather === 'snow' || celsius < 5
        ? 'Bundle up. Grab the scarf and mittens.'
        : celsius > 22
          ? 'Try the light tee and sunglasses.'
          : 'Bring a cardigan for later.'

  return (
    <>
      <SceneLeaf index={0} theme="sky" className="weather-leaf">
        <BookTitle>Karen’s Weather Studio</BookTitle>
        <TvSet
          scene={scene}
          data={live}
          unit={unit}
          calm={calm}
          still={still}
          view={view.mode}
          status={status}
          place={place.name}
          locationControl={
            <ChangeLocation select={select} />
          }
          host={
            <FilmImage
              id="lunch-invite/06"
              priority
              sizes="(max-width: 690px) 40vw, 240px"
            />
          }
        />
        <p className="studio-editor-note">
          At the end of the film, Karen becomes the school’s weather reporter.
          This is her fan-made studio.
        </p>
        <div className="studio-dials">
          <ForecastDial
            label="Weather lever"
            value={weatherStop}
            max={weatherStops.length - 1}
            status={scene.weather}
            disabled={!live}
            onChange={(value) =>
              dispatch({ type: 'PREVIEW_WEATHER', value: weatherStops[value] })
            }
          />
          <ForecastDial
            label="Day and night"
            value={live ? scene.minutes : 720}
            max={1439}
            step={15}
            status={dialStatus}
            disabled={!live}
            onChange={(value) => dispatch({ type: 'PREVIEW_TIME', value })}
          />
          {view.mode === 'preview' && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'RETURN_TO_LIVE' })}
            >
              Back to live
            </button>
          )}
        </div>
      </SceneLeaf>
      <SceneLeaf index={1} theme="sky" className="weather-leaf forecast-outlook-leaf">
        <BookTitle as="h2">Weather wardrobe</BookTitle>
        <p className="forecast-advice">Karen · {advice}</p>
        {live && (
          <Closet
            key={recommended.join()}
            recommended={recommended}
            pink={pink}
            still={still}
          />
        )}
        <WeatherOutlook data={live} unit={unit} />
        {live && place !== evanston && (
          <SkyCompare current={live} unit={unit} still={still} />
        )}
        <div className="forecast-tools">
          <button
            type="button"
            
            onClick={() => {
              setUnit(unit === 'C' ? 'F' : 'C')
              select(place)
            }}
          >
            Switch to °{unit === 'C' ? 'F' : 'C'}
          </button>
          {status === 'error' && (
            <div role="status">
              {live ? 'Saved forecast.' : 'Weather unavailable.'}{' '}
              <button type="button" onClick={() => select(place)}>
                Retry
              </button>
            </div>
          )}
        </div>
        <a className="forecast-credit" href="https://open-meteo.com/">
          Weather data by Open-Meteo.com
        </a>
      </SceneLeaf>
    </>
  )
}
