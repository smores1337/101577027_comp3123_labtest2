import { useState } from 'react';
import { iconUrl } from '../services/weatherService';
import { formatCityTime, groupDaily, round } from '../utils/weather';

const TABS = [
  { id: 'hourly', label: 'Next 24 hours' },
  { id: 'daily', label: '5-day' },
];

function ForecastItem({ label, icon, description, primary, secondary, pop }) {
  return (
    <li className="forecast-item">
      <span className="forecast-label">{label}</span>
      <img src={iconUrl(icon)} alt={description} title={description} width="56" height="56" />
      <span className="forecast-temp">{primary}</span>
      {secondary && <span className="forecast-low">{secondary}</span>}
      <span className={`forecast-pop${pop >= 0.3 ? ' wet' : ''}`}>{round(pop * 100)}%</span>
    </li>
  );
}

export default function Forecast({ forecast }) {
  const [tab, setTab] = useState('daily');
  const tz = forecast.city.timezone;

  const items =
    tab === 'hourly'
      ? forecast.list.slice(0, 8).map((item, index) => ({
          key: item.dt,
          label: index === 0 ? 'Now' : formatCityTime(item.dt, tz, { hour: 'numeric' }),
          icon: item.weather[0].icon,
          description: item.weather[0].description,
          primary: `${round(item.main.temp)}°`,
          pop: item.pop ?? 0,
        }))
      : groupDaily(forecast.list, tz).map((day, index) => ({
          key: day.key,
          label: index === 0 ? 'Today' : formatCityTime(day.dt, tz, { weekday: 'short' }),
          icon: day.weather.icon,
          description: day.weather.description,
          primary: `${round(day.max)}°`,
          secondary: `${round(day.min)}°`,
          pop: day.pop,
        }));

  return (
    <section className="panel" aria-label="Forecast">
      <div className="panel-head">
        <h2>Forecast</h2>
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={tab === t.id ? 'active' : ''}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <ul className="forecast-list">
        {items.map(({ key, ...item }) => (
          <ForecastItem key={key} {...item} />
        ))}
      </ul>
      <p className="panel-note">% = chance of precipitation</p>
    </section>
  );
}
