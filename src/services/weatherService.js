import { forkJoin } from 'rxjs';
import { fromFetch } from 'rxjs/fetch';
import { switchMap } from 'rxjs/operators';

// API key comes from .env (VITE_OWM_API_KEY) locally, or from the hosting
// platform's environment variables in production. Never hard-code it.
const API_KEY = import.meta.env.VITE_OWM_API_KEY;
const BASE_URL = 'https://api.openweathermap.org';

export const hasApiKey = Boolean(API_KEY);

// Official OpenWeatherMap condition icons, e.g. https://openweathermap.org/img/wn/10d@2x.png
export const iconUrl = (icon, size = '2x') =>
  `https://openweathermap.org/img/wn/${icon}@${size}.png`;

function buildUrl(path, params) {
  const url = new URL(path, BASE_URL);
  Object.entries({ ...params, appid: API_KEY }).forEach(([key, value]) => {
    if (value !== undefined && value !== null) url.searchParams.set(key, value);
  });
  return url.toString();
}

function friendlyError(status, body) {
  if (status === 401) {
    return 'Invalid API key. New OpenWeatherMap keys can take up to 2 hours to activate.';
  }
  if (status === 404) return 'City not found. Check the spelling and try again.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  return body?.message ? `Weather service error: ${body.message}` : `Request failed (${status}).`;
}

/**
 * GET request as an RxJS Observable. fromFetch aborts the underlying request
 * automatically when the subscriber unsubscribes (e.g. a newer search starts).
 */
function getJson(path, params) {
  return fromFetch(buildUrl(path, params)).pipe(
    switchMap(async (response) => {
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(friendlyError(response.status, body));
      return body;
    }),
  );
}

function locationParams(location) {
  return location.type === 'coords'
    ? { lat: location.lat, lon: location.lon }
    : { q: location.q };
}

/** Current weather + 5 day / 3 hour forecast, fetched in parallel. */
export function getWeatherBundle(location, units) {
  const params = { ...locationParams(location), units };
  return forkJoin({
    current: getJson('/data/2.5/weather', params),
    forecast: getJson('/data/2.5/forecast', params),
  });
}

/** City name autocomplete via the OpenWeatherMap Geocoding API. */
export function searchCities(query) {
  return getJson('/geo/1.0/direct', { q: query, limit: 5 });
}
