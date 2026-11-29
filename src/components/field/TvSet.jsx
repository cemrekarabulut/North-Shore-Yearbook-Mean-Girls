import { WeatherCanvas } from "./WeatherCanvas";
import { WeatherIcon } from "./WeatherIcon";
import { clockLabel } from "../../utils/forecastStudio";
import { temperature, weatherCodeToScene } from "../../data/forecast";

export function TvSet({
  scene,
  data,
  unit,
  calm,
  still,
  host,
  place,
  locationControl,
  view,
  status,
}) {
  const { weather, phase, darkness, particles, minutes, skyGradient } = scene;
  const hour = minutes / 60;
  const temp = data
    ? temperature(data.current.temperature_2m, unit) + "°" + unit
    : "—";
  return (
    <div
      className="weather-console"
      data-scene={weather.replaceAll(" ", "-")}
      data-night={phase === "night"}
      data-phase={phase}
      data-calm={calm}
      style={{
        "--nightfall": darkness,
        "--sky-gradient": skyGradient,
        "--sun-x": Math.min(95, Math.max(5, ((hour - 6) / 13) * 100)) + "%",
        "--sun-y": 48 - Math.max(0, 1 - Math.abs(hour - 12) / 7) * 35 + "%",
      }}
    >
      <div className="weather-window">
        <div className="studio-dusk" aria-hidden="true" />
        {particles.sun && <i className="studio-sun" aria-hidden="true" />}
        <div className="studio-clouds" data-loop="" aria-hidden="true">
          {Array.from({ length: particles.clouds }, (_, i) => (
            <i key={i} style={{ "--layer": i }} />
          ))}
        </div>
        <WeatherCanvas
          layers={particles}
          lite={calm}
          reduced={calm}
          still={still}
        />
        {particles.flash && (
          <span className="studio-lightning" data-loop="" aria-hidden="true" />
        )}
        <div className="studio-host">{host}</div>
        <div className="studio-condition">
          <WeatherIcon scene={weather} />
          <strong>{data ? weather : "Stand by"}</strong>
          {view === "preview" && (
            <small className="studio-preview">PREVIEW</small>
          )}
        </div>
      </div>
      <div className="studio-chyron">
        <div role="status">
          <strong>{place}</strong>
          <small>
            {status === "loading"
              ? "Loading…"
              : data
                ? temp + " · " + clockLabel(minutes)
                : status === "error"
                  ? "Weather unavailable"
                  : "Stand by"}
          </small>
        </div>
        {locationControl}
      </div>
    </div>
  );
}

export function WeatherOutlook({ data, unit }) {
  if (!data?.days?.time) return null;
  return (
    <ul className="weather-outlook" aria-label="Four day outlook">
      {data.days.time.map((day, i) => {
        const scene = weatherCodeToScene(data.days.weather_code[i]);
        return (
          <li key={day}>
            <b>
              {new Date(day + "T12:00:00").toLocaleDateString("en-US", {
                weekday: "short",
              })}
            </b>
            <WeatherIcon scene={scene} />
            <span>
              {temperature(data.days.temperature_2m_min[i], unit)}° /{" "}
              {temperature(data.days.temperature_2m_max[i], unit)}°
            </span>
          </li>
        );
      })}
    </ul>
  );
}
