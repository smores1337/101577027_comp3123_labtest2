import {
  UNIT_LABELS,
  compassDirection,
  formatSpeed,
  formatVisibility,
  round,
} from '../utils/weather';
import { ArrowIcon } from './Icons';

function Tile({ label, value, hint, meter, children }) {
  return (
    <div className="tile">
      <span className="tile-label">{label}</span>
      <span className="tile-value">
        {children}
        {value}
      </span>
      {meter !== undefined && (
        <span className="meter" aria-hidden="true">
          <span style={{ width: `${Math.min(100, Math.max(0, meter))}%` }} />
        </span>
      )}
      {hint && <span className="tile-hint">{hint}</span>}
    </div>
  );
}

export default function WeatherDetails({ current, units }) {
  const { main, wind = {}, clouds = {}, rain, snow, visibility } = current;
  const { temp } = UNIT_LABELS[units];
  const precip = rain?.['1h'] ?? snow?.['1h'];

  return (
    <section className="panel" aria-label="Weather details">
      <div className="panel-head">
        <h2>Today&apos;s details</h2>
      </div>
      <div className="tiles">
        <Tile
          label="Feels like"
          value={`${round(main.feels_like)}${temp}`}
          hint={main.feels_like < main.temp ? 'Cooler than actual' : 'Warmer than actual'}
        />
        <Tile label="Humidity" value={`${main.humidity}%`} meter={main.humidity} />
        <Tile
          label="Wind"
          value={formatSpeed(wind.speed ?? 0, units)}
          hint={`${compassDirection(wind.deg ?? 0)} (${wind.deg ?? 0}°)${wind.gust ? ` · gusts ${formatSpeed(wind.gust, units)}` : ''}`}
        >
          <ArrowIcon deg={wind.deg ?? 0} className="wind-arrow" />
        </Tile>
        <Tile label="Pressure" value={`${main.pressure} hPa`} hint={main.pressure >= 1013 ? 'Above average' : 'Below average'} />
        <Tile label="Cloud cover" value={`${clouds.all ?? 0}%`} meter={clouds.all ?? 0} />
        <Tile label="Visibility" value={formatVisibility(visibility, units)} meter={visibility !== undefined ? visibility / 100 : undefined} />
        <Tile label="Min / Max" value={`${round(main.temp_min)}° / ${round(main.temp_max)}°`} hint="Across the city right now" />
        <Tile
          label="Sea / ground level"
          value={main.sea_level ? `${main.sea_level} hPa` : '—'}
          hint={main.grnd_level ? `Ground ${main.grnd_level} hPa` : undefined}
        />
        {precip !== undefined && (
          <Tile label={rain ? 'Rain (1h)' : 'Snow (1h)'} value={`${precip} mm`} />
        )}
      </div>
    </section>
  );
}
