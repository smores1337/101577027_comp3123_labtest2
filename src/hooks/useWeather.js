import { useEffect, useRef, useState } from 'react';
import { getWeatherBundle, hasApiKey } from '../services/weatherService';

/**
 * Fetches weather whenever the location or units change.
 * The effect's cleanup unsubscribes, which cancels any in-flight request,
 * so a slow old response can never overwrite a newer search.
 */
export function useWeather(location, units, { onSuccess } = {}) {
  // `request` records which location/units the stored result belongs to,
  // so "loading" can be derived instead of stored.
  const [result, setResult] = useState({ request: null, data: null, error: null });

  const onSuccessRef = useRef(onSuccess);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  });

  useEffect(() => {
    if (!location || !hasApiKey) return undefined;
    const request = { location, units };

    const subscription = getWeatherBundle(location, units).subscribe({
      next: (data) => {
        setResult({ request, data, error: null });
        onSuccessRef.current?.(data);
      },
      // Keep the previous data on screen so a typo doesn't blank the page.
      error: (err) => setResult((prev) => ({ request, data: prev.data, error: err.message })),
    });

    return () => subscription.unsubscribe();
  }, [location, units]);

  if (!hasApiKey) return { status: 'missing-key', data: null, error: null };

  const loading = result.request?.location !== location || result.request?.units !== units;
  if (loading) return { status: 'loading', data: result.data, error: null };
  return { status: result.error ? 'error' : 'success', data: result.data, error: result.error };
}
