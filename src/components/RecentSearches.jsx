export default function RecentSearches({ items, onSelect, onClear }) {
  if (items.length === 0) return null;

  return (
    <div className="recent" aria-label="Recent searches">
      <span className="recent-label">Recent</span>
      {items.map((item) => (
        <button key={item} type="button" className="chip" onClick={() => onSelect(item)}>
          {item}
        </button>
      ))}
      <button type="button" className="chip chip-ghost" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}
