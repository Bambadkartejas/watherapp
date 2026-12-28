# India Weather App

A simple, clean web weather app that displays detailed weather information for cities across India — with live real-time data from [Open-Meteo](https://open-meteo.com/) (free, no API key required) and built-in offline fallback data for 32 major Indian cities.

## Features

- **Live weather for any Indian city**: Search any of the 32 built-in cities (including aliases like *Bangalore*, *Bombay*, *Calcutta*, *Madras*) or any other Indian town via Open-Meteo geocoding.
- **Complete weather details**: Temperature, feels like, condition, humidity, wind speed/direction/gusts, precipitation & rain chance, pressure, visibility, UV index, cloud cover, dew point, sunrise/sunset (IST), and Air Quality Index (AQI).
- **Forecasts**: Next 24 hours scrollable strip + 7-day forecast with temperature range bars.
- **Browse Indian cities**: Filter 32 cities across India by region (*All India, North, South, West, East, Central, North-East*) and sort by name, temperature, or humidity.
- **Simple controls**: °C / °F toggle, light / dark mode, manual refresh, and automatic offline fallback.

## How to Run

No installation or build step needed:

1. Open `index.html` directly in any modern browser.
2. When online, live data loads automatically. If offline, the app falls back to built-in sample data and shows an indicator.

## Files

- `index.html` — App layout and structure
- `styles.css` — Clean responsive styles with light & dark theme
- `cities.js` — 32 Indian cities directory with coordinates and offline fallback data
- `app.js` — Open-Meteo API integration, search, rendering, and interactions
