import { formatCityTime } from '../utils/weather';

/** Location metadata plus the full JSON response, for transparency/debugging. */
export default function RawResponse({ current }) {
  const updated = formatCityTime(current.dt, current.timezone, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <section className="panel raw" aria-label="API data">
      <dl className="meta">
        <div><dt>Coordinates</dt><dd>{current.coord.lat}, {current.coord.lon}</dd></div>
        <div><dt>City ID</dt><dd>{current.id}</dd></div>
        <div><dt>Condition ID</dt><dd>{current.weather[0].id}</dd></div>
        <div><dt>Source</dt><dd>{current.base}</dd></div>
        <div><dt>Updated</dt><dd>{updated}</dd></div>
      </dl>
      <details>
        <summary>View raw API response (current weather)</summary>
        <pre>{JSON.stringify(current, null, 2)}</pre>
      </details>
    </section>
  );
}
