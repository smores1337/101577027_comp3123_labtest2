// Helpers for turning raw OpenWeatherMap values into display-ready text.

export const UNIT_LABELS = {
  metric: { temp: '°C', speed: 'km/h', distance: 'km' },
  imperial: { temp: '°F', speed: 'mph', distance: 'mi' },
};

/** Shift a UTC unix time into the city's local time (read it with UTC getters). */
export const toCityDate = (dt, timezoneOffset) => new Date((dt + timezoneOffset) * 1000);

/** Format a unix time in the searched city's local time, not the browser's. */
export function formatCityTime(dt, timezoneOffset, options) {
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(
    toCityDate(dt, timezoneOffset),
  );
}

export const round = (n) => Math.round(n);

/** OWM gives m/s for metric and mph for imperial. Show km/h for metric. */
export const formatSpeed = (speed, units) =>
  units === 'metric' ? `${round(speed * 3.6)} km/h` : `${round(speed)} mph`;

export const formatVisibility = (meters, units) => {
  if (meters === undefined) return '—';
  return units === 'metric'
    ? `${(meters / 1000).toFixed(1)} km`
    : `${(meters / 1609.344).toFixed(1)} mi`;
};

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const compassDirection = (deg) => COMPASS[Math.round(deg / 22.5) % 16];

export function formatUtcOffset(seconds) {
  const sign = seconds >= 0 ? '+' : '−';
  const abs = Math.abs(seconds);
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

const regionNames = typeof Intl.DisplayNames === 'function'
  ? new Intl.DisplayNames(['en'], { type: 'region' })
  : null;
export const countryName = (code) => {
  if (!code) return '';
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
};

/** Pick a background theme from the condition code + day/night icon suffix. */
export function themeFor(weather) {
  if (!weather) return 'default';
  const night = weather.icon?.endsWith('n');
  const { id } = weather;
  if (id >= 200 && id < 300) return 'storm';
  if (id >= 300 && id < 600) return 'rain';
  if (id >= 600 && id < 700) return 'snow';
  if (id >= 700 && id < 800) return 'mist';
  if (id === 800) return night ? 'clear-night' : 'clear-day';
  return night ? 'clouds-night' : 'clouds';
}

/** Collapse the 3-hourly forecast list into one summary per local day. */
export function groupDaily(list, timezoneOffset) {
  const days = new Map();
  for (const item of list) {
    const key = toCityDate(item.dt, timezoneOffset).toISOString().slice(0, 10);
    if (!days.has(key)) days.set(key, []);
    days.get(key).push(item);
  }

  const hourOf = (item) => toCityDate(item.dt, timezoneOffset).getUTCHours();

  return [...days.entries()].map(([key, items]) => {
    // Use the reading closest to midday as the day's representative condition.
    const midday = items.reduce((best, item) =>
      Math.abs(hourOf(item) - 12) < Math.abs(hourOf(best) - 12) ? item : best,
    );
    return {
      key,
      dt: midday.dt,
      weather: midday.weather[0],
      min: Math.min(...items.map((i) => i.main.temp_min)),
      max: Math.max(...items.map((i) => i.main.temp_max)),
      pop: Math.max(...items.map((i) => i.pop ?? 0)),
    };
  });
}
