# 101577027_comp3123_labtest2 — Weather Forecast

A React weather app that shows the **current weather** and a **forecast** for any city in the world, using live data from the **OpenWeatherMap API**.

- **Live app:** _add your Vercel URL here_
- **Student:** Benz Stephen Farinas
- **Student ID:** 101577027
- **Course:** COMP 3123 – Full Stack Development I, Lab Test 2

---

## Features

- **City search** with **type-ahead suggestions** (OpenWeatherMap Geocoding API), keyboard navigation (↑ ↓ Enter Esc)
- **Use my location** button (browser geolocation → weather by coordinates)
- **°C / °F toggle**: re-fetches data in metric or imperial units
- **Recent searches** saved in `localStorage` as quick-select chips
- **Current conditions card:** day, date, local time in the searched city, location, OpenWeatherMap condition icon, temperature, condition, description, high / low / feels-like
- **Forecast** with tabs: **Next 24 hours** (3-hour steps) and **5-day** (daily high/low), each with icon and chance of precipitation
- **Details:** feels like, humidity, wind speed + direction + gusts, pressure, cloud cover, visibility, min/max, sea- and ground-level pressure, rain/snow in the last hour (when present)
- **Sunrise / sunset** timeline with daylight length and the city's UTC offset
- **Raw data panel:** coordinates, city ID, condition ID, data source, last update, and the full JSON response
- **Dynamic theme:** the page background and accent colour change with the weather (clear day/night, clouds, rain, storm, snow, mist)
- Friendly error messages (city not found, invalid/inactive API key, rate limit) and loading states
- Responsive layout for desktop, tablet and mobile

## API used

**OpenWeatherMap** (free tier):

| Endpoint | Purpose |
| --- | --- |
| `GET https://api.openweathermap.org/data/2.5/weather?q={city}&units={units}&appid={key}` | Current weather (also called with `lat`/`lon`) |
| `GET https://api.openweathermap.org/data/2.5/forecast?q={city}&units={units}&appid={key}` | 5 day / 3 hour forecast |
| `GET https://api.openweathermap.org/geo/1.0/direct?q={text}&limit=5&appid={key}` | City suggestions while typing |
| `https://openweathermap.org/img/wn/{icon}@2x.png` / `@4x.png` | Weather condition icons |

## React concepts demonstrated

| Requirement | Where |
| --- | --- |
| **State** (`useState`) | `App.jsx` (location, units, recent searches), `SearchBar.jsx` (input, dropdown), `Forecast.jsx` (active tab) |
| **Effects / lifecycle** (`useEffect`) | `hooks/useWeather.js` fetches when the location or units change and **unsubscribes in the cleanup** (cancels stale requests); `App.jsx` persists preferences and updates the page theme/title |
| **Props** | Data flows from `App` → `CurrentWeather`, `Forecast`, `WeatherDetails`, `SunCycle`, `RawResponse`; callbacks flow down to `SearchBar`, `UnitToggle`, `RecentSearches` |
| **RxJS observables** | `services/weatherService.js` uses `fromFetch` + `forkJoin` (current + forecast in parallel); `hooks/useCitySuggestions.js` pipes a `Subject` through `debounceTime`, `distinctUntilChanged`, `switchMap`, `catchError` |
| **Custom hooks** | `useWeather`, `useCitySuggestions` |

## Project structure

```
src/
├── App.jsx                  # page layout + app state
├── App.css / index.css      # styling and weather themes
├── components/
│   ├── SearchBar.jsx        # search input, suggestions, location button
│   ├── UnitToggle.jsx       # °C / °F
│   ├── RecentSearches.jsx   # recent city chips
│   ├── CurrentWeather.jsx   # main current-conditions card
│   ├── Forecast.jsx         # 24-hour / 5-day forecast tabs
│   ├── WeatherDetails.jsx   # detail tiles
│   ├── SunCycle.jsx         # sunrise / sunset timeline
│   ├── RawResponse.jsx      # metadata + raw JSON
│   ├── StatusMessage.jsx    # error / info banners
│   └── Icons.jsx            # small inline SVG UI icons
├── hooks/
│   ├── useWeather.js
│   └── useCitySuggestions.js
├── services/
│   └── weatherService.js    # RxJS API calls
└── utils/
    └── weather.js           # formatting, themes, forecast grouping
```

## Setup

**Prerequisites:** Node.js 20+ and a free OpenWeatherMap API key from <https://home.openweathermap.org/api_keys> (new keys can take up to 2 hours to activate).

```bash
git clone https://github.com/smores1337/101577027_comp3123_labtest2.git
cd 101577027_comp3123_labtest2
npm install
```

Create a `.env` file in the project root (copy `.env.example`):

```
VITE_OWM_API_KEY=your_openweathermap_api_key
```

Run it:

```bash
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Deployment (Vercel)

1. Import the GitHub repository at <https://vercel.com/new>. Vercel detects **Vite** automatically (build `npm run build`, output `dist`).
2. Under **Environment Variables**, add `VITE_OWM_API_KEY` with your key.
3. Deploy. If you add the variable after the first deploy, redeploy so it is included in the build.

## Screenshots

### Current weather and 5-day forecast
![Current weather and 5-day forecast](screenshots/home.png)

### Search suggestions
![City search suggestions](screenshots/search.png)

### Next 24 hours, °F units
![Hourly forecast in Fahrenheit](screenshots/hourly-fahrenheit.png)

### Details, sunrise/sunset and raw data
![Weather details](screenshots/details.png)

### Error handling (city not found)
![City not found message](screenshots/error.png)

### Mobile layout
![Mobile layout](screenshots/mobile.png)

### Postman: current weather endpoint
![Postman response](screenshots/postman.png)

## Notes and assumptions

- The API key is read from the `VITE_OWM_API_KEY` environment variable and is **not committed** (`.env` is in `.gitignore`). Because this is a front-end-only app, the key is still visible in the browser's network requests, which is acceptable for a free-tier key in a class project.
- Times (date, sunrise, sunset, forecast hours) are shown in the **searched city's local time** using the `timezone` offset from the API.
- The free API's forecast is in 3-hour steps, so the 5-day view uses the reading closest to midday for each day's icon and the min/max across that day's readings.
- Wind speed is converted from m/s to km/h in metric mode; imperial mode uses mph.
- Fonts: [Outfit](https://fonts.google.com/specimen/Outfit) from Google Fonts. Weather icons: OpenWeatherMap.
