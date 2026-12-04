import { iconUrl } from '../services/weatherService';
import { UNIT_LABELS, countryName, formatCityTime, round } from '../utils/weather';
import { PinIcon, RefreshIcon } from './Icons';

export default function CurrentWeather({ current, units, onRefresh, loading }) {
  const condition = current.weather[0];
  const tz = current.timezone;
  const { temp } = UNIT_LABELS[units];
  const place = [current.name, countryName(current.sys?.country)].filter(Boolean).join(', ');

  return (
    <section className="hero" aria-label="Current weather">
      <div className="hero-top">
        <div>
          <p className="hero-day">{formatCityTime(current.dt, tz, { weekday: 'long' })}</p>
          <p className="hero-date">
            {formatCityTime(current.dt, tz, { day: 'numeric', month: 'short', year: 'numeric' })}
            {' · '}
            {formatCityTime(current.dt, tz, { hour: 'numeric', minute: '2-digit' })} local
          </p>
        </div>
        <button
          type="button"
          className={`btn btn-icon btn-ghost${loading ? ' spinning' : ''}`}
          onClick={onRefresh}
          title="Refresh"
          aria-label="Refresh weather"
        >
          <RefreshIcon />
        </button>
      </div>

      <p className="hero-place">
        <PinIcon /> {place || `${current.coord.lat.toFixed(2)}, ${current.coord.lon.toFixed(2)}`}
      </p>

      <img
        className="hero-icon"
        src={iconUrl(condition.icon, '4x')}
        alt={condition.description}
        width="160"
        height="160"
      />

      <div className="hero-temp">
        {round(current.main.temp)}
        <span>{temp}</span>
      </div>
      <p className="hero-main">{condition.main}</p>
      <p className="hero-desc">{condition.description}</p>

      <div className="hero-range">
        <span>H {round(current.main.temp_max)}°</span>
        <span>L {round(current.main.temp_min)}°</span>
        <span>Feels {round(current.main.feels_like)}°</span>
      </div>
    </section>
  );
}
