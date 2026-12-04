// Small inline SVG UI icons (weather condition icons come from OpenWeatherMap).
const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const SearchIcon = (props) => (
  <svg {...base} {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);

export const PinIcon = (props) => (
  <svg {...base} {...props}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);

export const LocateIcon = (props) => (
  <svg {...base} {...props}><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>
);

export const RefreshIcon = (props) => (
  <svg {...base} {...props}><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" /><path d="M21 3v5h-5" /></svg>
);

export const ArrowIcon = ({ deg = 0, ...props }) => (
  // Wind "deg" is where the wind comes FROM, so the arrow points the opposite way.
  <svg {...base} {...props} style={{ transform: `rotate(${deg + 180}deg)` }}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);
