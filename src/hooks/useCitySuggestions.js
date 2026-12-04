import { useEffect, useState } from 'react';
import { Subject, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { hasApiKey, searchCities } from '../services/weatherService';

/**
 * Type-ahead city suggestions built on an RxJS Subject:
 * keystrokes -> debounce -> ignore duplicates -> cancel stale requests (switchMap).
 * Returns [suggestions, pushQuery].
 */
export function useCitySuggestions() {
  const [query$] = useState(() => new Subject());
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const subscription = query$
      .pipe(
        map((text) => text.trim()),
        debounceTime(350),
        distinctUntilChanged(),
        switchMap((text) =>
          text.length < 2 || !hasApiKey
            ? of([])
            : searchCities(text).pipe(catchError(() => of([]))),
        ),
      )
      .subscribe(setSuggestions);

    return () => subscription.unsubscribe();
  }, [query$]);

  const pushQuery = (text) => query$.next(text);
  return [suggestions, pushQuery];
}
