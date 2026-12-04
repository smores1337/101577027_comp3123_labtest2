import { useEffect, useState } from 'react';
import CurrentWeather from './components/CurrentWeather';
import Forecast from './components/Forecast';
import RawResponse from './components/RawResponse';
import RecentSearches from './components/RecentSearches';
import SearchBar from './components/SearchBar';
import StatusMessage from './components/StatusMessage';
import SunCycle from './components/SunCycle';
import UnitToggle from './components/UnitToggle';
import WeatherDetails from './components/WeatherDetails';
import { useCitySuggestions } from './hooks/useCitySuggestions';
import { useWeather } from './hooks/useWeather';
import { themeFor } from './utils/weather';
import './App.css';

const DEFAULT_LOCATION = { type: 'city', q: 'Toronto' };
const STORAGE = { recent: 'labtest2.recent', units: 'labtest2.units' };

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [units, setUnits] = useState(() => readStorage(STORAGE.units, 'metric'));
  const [recent, setRecent] = useState(() => readStorage(STORAGE.recent, []));
  const [geoError, setGeoError] = useState(null);

  // Remember each successfully loaded city as a quick-search chip.
  const rememberCity = ({ current: loaded }) => {
    if (!loaded.name) return;
    const label = [loaded.name, loaded.sys?.country].filter(Boolean).join(', ');
    setRecent((prev) => [label, ...prev.filter((item) => item !== label)].slice(0, 6));
  };

  const { status, data, error } = useWeather(location, units, { onSuccess: rememberCity });
  const [suggestions, pushSuggestionQuery] = useCitySuggestions();

  const current = data?.current;
  const loading = status === 'loading';

  // Persist preferences between visits.
  useEffect(() => localStorage.setItem(STORAGE.units, JSON.stringify(units)), [units]);
  useEffect(() => localStorage.setItem(STORAGE.recent, JSON.stringify(recent)), [recent]);

  // Theme the whole page from the current condition and update the tab title.
  useEffect(() => {
    document.body.dataset.theme = themeFor(current?.weather?.[0]);
    document.title = current
      ? `${Math.round(current.main.temp)}° ${current.name || 'Weather'} · Weather Forecast`
      : 'Weather Forecast';
  }, [current]);

  const search = (next) => {
    setGeoError(null);
    setLocation(next);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setGeoError('Your browser does not support geolocation.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => search({ type: 'coords', lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setGeoError('Location access was denied. Search for a city instead.'),
      { timeout: 10000 },
    );
  };

  // A new object re-runs the fetch effect even for the same place.
  const refresh = () => setLocation((prev) => ({ ...prev }));

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand">
          Weather <strong>Forecast</strong>
        </h1>
        <UnitToggle units={units} onChange={setUnits} />
      </header>

      <SearchBar
        onSearch={search}
        onLocate={locate}
        onQueryChange={pushSuggestionQuery}
        suggestions={suggestions}
        loading={loading}
      />
      <RecentSearches
        items={recent}
        onSelect={(label) => search({ type: 'city', q: label })}
        onClear={() => setRecent([])}
      />

      {status === 'missing-key' && (
        <StatusMessage tone="error" title="API key missing.">
          Create a <code>.env</code> file with <code>VITE_OWM_API_KEY=your_key</code> (see{' '}
          <code>.env.example</code>), then restart the dev server. On Vercel, add the same
          variable under Project Settings → Environment Variables.
        </StatusMessage>
      )}
      {error && (
        <StatusMessage tone="error" title="Couldn't load weather.">
          {error}
        </StatusMessage>
      )}
      {geoError && <StatusMessage tone="warn">{geoError}</StatusMessage>}

      {current ? (
        <>
          <main className={`layout${loading ? ' is-loading' : ''}`}>
            <CurrentWeather current={current} units={units} onRefresh={refresh} loading={loading} />
            <div className="stack">
              <Forecast forecast={data.forecast} units={units} />
              <WeatherDetails current={current} units={units} />
              <SunCycle current={current} />
            </div>
          </main>
          <RawResponse current={current} />
        </>
      ) : (
        loading && (
          <div className="loading-card" aria-live="polite">
            <span className="spinner" /> Fetching the latest weather…
          </div>
        )
      )}

      <footer className="footer">
        Data from{' '}
        <a href="https://openweathermap.org/" target="_blank" rel="noreferrer">
          OpenWeatherMap
        </a>{' '}
        · COMP3123 Lab Test 2 · Benz Stephen Farinas (101577027)
      </footer>
    </div>
  );
}
