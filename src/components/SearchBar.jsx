import { useState } from 'react';
import { LocateIcon, SearchIcon } from './Icons';

const suggestionLabel = (s) => [s.name, s.state, s.country].filter(Boolean).join(', ');

export default function SearchBar({ onSearch, onLocate, onQueryChange, suggestions, loading }) {
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const showList = open && suggestions.length > 0;

  const choose = (suggestion) => {
    const label = suggestionLabel(suggestion);
    setValue(label);
    setOpen(false);
    setActive(-1);
    onQueryChange('');
    onSearch({ type: 'coords', lat: suggestion.lat, lon: suggestion.lon });
  };

  const handleChange = (event) => {
    setValue(event.target.value);
    onQueryChange(event.target.value);
    setOpen(true);
    setActive(-1);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (showList && active >= 0) return choose(suggestions[active]);
    const city = value.trim();
    if (!city) return;
    setOpen(false);
    onQueryChange('');
    onSearch({ type: 'city', q: city });
  };

  const handleKeyDown = (event) => {
    if (!showList) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <form className="search" onSubmit={handleSubmit} role="search">
      <div className="search-field">
        <SearchIcon className="search-icon" />
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          placeholder="Search a city, e.g. Toronto or Paris, FR"
          aria-label="City name"
          aria-autocomplete="list"
          aria-expanded={showList}
          autoComplete="off"
        />
        {showList && (
          <ul className="suggestions" role="listbox" onMouseDown={(e) => e.preventDefault()}>
            {suggestions.map((s, i) => (
              <li
                key={`${s.lat}-${s.lon}`}
                role="option"
                aria-selected={i === active}
                className={i === active ? 'active' : ''}
                onClick={() => choose(s)}
              >
                <span>{s.name}</span>
                <small>{[s.state, s.country].filter(Boolean).join(', ')}</small>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Loading…' : 'Search'}
      </button>
      <button type="button" className="btn btn-icon" onClick={onLocate} title="Use my location" aria-label="Use my location">
        <LocateIcon />
      </button>
    </form>
  );
}
