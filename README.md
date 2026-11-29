# Atmoxis

Atmoxis is a weather web app for checking what the next few hours and days
hold before you head out. It reads like a printed weather almanac: warm
paper, black ink, one signal colour and pressure-chart contours, with a sky
drawing that moves with the current conditions.

The design direction, palette, type and motion rules live in
[DESIGN.md](DESIGN.md).

## What it shows

- **Now:** place, local time, temperature and a plain sentence about the
  conditions, an animated sky drawing for the current weather, and a sun arc
  with the daylight left.
- **Readings:** feels like, humidity, wind with a compass, surface pressure,
  visibility and UV with its WHO band.
- **Next 24 hours:** one timeline with the hour, sky, temperature line,
  chance of rain and wind lined up in columns.
- **The week:** seven days of low to high range bars on one shared scale.
- **Notes:** short written summaries of feel, wind, rain and daylight.
- **Air:** a US AQI gauge with advice for the band and six pollutants.
- **Saved places:** one-tap switching between up to eight places.

## Using it

- Search by city. Arrow keys move through matches, Enter picks one and
  Escape closes the list.
- "My location" uses the browser's location. If that is refused or missing,
  Atmoxis falls back to an approximate location from your IP address.
- Switch between °C and °F, light and dark, and pause animation from the
  header. All three are remembered on this device.
- "Arrange sections" lets you reorder everything below the readings, with
  move buttons or by dragging.

Theme follows your system setting on first visit. Animation starts paused if
your system asks for reduced motion.

## Stack

- Next.js 16, React 19, TypeScript
- Tailwind CSS v4
- Framer Motion for transitions, value tweens and reordering
- Zustand for preferences persisted to localStorage
- Fraunces and IBM Plex Sans through `next/font`
- Open-Meteo APIs for forecast, geocoding, reverse geocoding and air quality

The charts, gauge, sun arc, contours, weather drawings and icons are plain
SVG written for this project.

## Data sources

No API key is needed.

- Forecast: https://api.open-meteo.com/v1/forecast
- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Reverse geocoding: https://geocoding-api.open-meteo.com/v1/reverse
- Air quality: https://air-quality-api.open-meteo.com/v1/air-quality
- Approximate location fallback: https://ipwho.is

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm run lint
npm run build
```

## Project structure

- `src/app`: root layout, global styles and tokens, page entry
- `src/components/ui`: icons and small header controls
- `src/components/motion`: animated number
- `src/components/weather`: the dashboard and each of its sections
- `src/lib/weather`: typed API client, formatters and weather codes
- `src/lib`: client preference hooks and time and path helpers
- `src/store`: persisted preferences

## Notes

- If the air quality feed fails, its section says so and the rest of the
  forecast still loads.
- If a place fails to load, the last forecast stays on screen with a message
  and a retry button.
