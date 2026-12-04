const OPTIONS = [
  { value: 'metric', label: '°C' },
  { value: 'imperial', label: '°F' },
];

export default function UnitToggle({ units, onChange }) {
  return (
    <div className="unit-toggle" role="group" aria-label="Temperature units">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={units === option.value ? 'active' : ''}
          aria-pressed={units === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
