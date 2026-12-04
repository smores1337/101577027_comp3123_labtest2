import { formatCityTime, formatUtcOffset } from '../utils/weather';

export default function SunCycle({ current }) {
  const { sunrise, sunset } = current.sys;
  const tz = current.timezone;
  const now = current.dt;

  const daylight = sunset - sunrise;
  const progress = Math.min(1, Math.max(0, (now - sunrise) / daylight));
  const isDay = now >= sunrise && now <= sunset;
  const hours = Math.floor(daylight / 3600);
  const minutes = Math.round((daylight % 3600) / 60);
  const time = (t) => formatCityTime(t, tz, { hour: 'numeric', minute: '2-digit' });

  return (
    <section className="panel" aria-label="Sunrise and sunset">
      <div className="panel-head">
        <h2>Sun</h2>
        <span className="panel-meta">{formatUtcOffset(tz)}</span>
      </div>
      <div className="sun">
        <div className="sun-time">
          <span>Sunrise</span>
          <strong>{time(sunrise)}</strong>
        </div>
        <div className="sun-track" aria-hidden="true">
          <span className="sun-fill" style={{ width: `${progress * 100}%` }} />
          <span className={`sun-dot${isDay ? '' : ' night'}`} style={{ left: `${progress * 100}%` }} />
        </div>
        <div className="sun-time right">
          <span>Sunset</span>
          <strong>{time(sunset)}</strong>
        </div>
      </div>
      <p className="panel-note">
        {hours}h {minutes}m of daylight · {isDay ? 'the sun is up' : 'the sun is down'}
      </p>
    </section>
  );
}
