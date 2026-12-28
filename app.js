(() => {
  const CITIES = window.INDIAN_CITIES || [];
  const POPULAR_IDS = [
    "bengaluru", "mumbai", "delhi", "chennai", "kolkata",
    "hyderabad", "pune", "jaipur", "ahmedabad", "kochi"
  ];
  const REGIONS = ["All", "North", "South", "West", "East", "Central", "North-East"];
  const STORAGE_KEYS = {
    city: "india_weather_last_city",
    unit: "india_weather_unit",
    theme: "india_weather_theme"
  };

  const state = {
    selectedCity: null,
    unit: localStorage.getItem(STORAGE_KEYS.unit) === "F" ? "F" : "C",
    theme: localStorage.getItem(STORAGE_KEYS.theme) || "light",
    region: "All",
    sort: "name",
    cityCache: new Map(), // id -> detailed weather object
    gridData: new Map(),  // id -> summary weather object
    gridIsLive: false,
    searchResults: [],
    activeSuggestionIndex: -1,
    searchTimer: null,
    lastSearchQuery: ""
  };

  // DOM refs
  const el = {
    statusPill: document.getElementById("statusPill"),
    statusText: document.getElementById("statusText"),
    unitC: document.getElementById("unitC"),
    unitF: document.getElementById("unitF"),
    refreshBtn: document.getElementById("refreshBtn"),
    themeBtn: document.getElementById("themeBtn"),
    themeIcon: document.getElementById("themeIcon"),
    citySearch: document.getElementById("citySearch"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    suggestions: document.getElementById("suggestions"),
    quickCities: document.getElementById("quickCities"),
    noticeBanner: document.getElementById("noticeBanner"),
    noticeText: document.getElementById("noticeText"),
    retryBtn: document.getElementById("retryBtn"),
    heroCard: document.getElementById("heroCard"),
    heroCity: document.getElementById("heroCity"),
    heroSub: document.getElementById("heroSub"),
    heroTime: document.getElementById("heroTime"),
    heroSource: document.getElementById("heroSource"),
    heroHighLow: document.getElementById("heroHighLow"),
    heroIcon: document.getElementById("heroIcon"),
    heroTemp: document.getElementById("heroTemp"),
    heroCondition: document.getElementById("heroCondition"),
    heroFeels: document.getElementById("heroFeels"),
    heroHumidity: document.getElementById("heroHumidity"),
    heroWind: document.getElementById("heroWind"),
    heroRain: document.getElementById("heroRain"),
    updatedAt: document.getElementById("updatedAt"),
    detailsGrid: document.getElementById("detailsGrid"),
    hourlyStrip: document.getElementById("hourlyStrip"),
    dailyList: document.getElementById("dailyList"),
    regionFilters: document.querySelector("#regionFilters .filter-pills"),
    sortSelect: document.getElementById("sortSelect"),
    citiesCount: document.getElementById("citiesCount"),
    citiesGrid: document.getElementById("citiesGrid")
  };

  // --- Helpers ---

  function formatTemp(celsius, showUnit = true) {
    if (celsius == null || Number.isNaN(celsius)) return "--";
    const value = state.unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
    return `${Math.round(value)}°${showUnit ? state.unit : ""}`;
  }

  function compassDirection(deg) {
    if (deg == null || Number.isNaN(deg)) return "--";
    const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
  }

  function uvLabel(uv) {
    if (uv == null) return "Unknown";
    if (uv < 3) return "Low";
    if (uv < 6) return "Moderate";
    if (uv < 8) return "High";
    if (uv < 11) return "Very High";
    return "Extreme";
  }

  function aqiInfo(aqi) {
    if (aqi == null || Number.isNaN(aqi)) {
      return { value: "--", label: "Unavailable", cls: "aqi-good" };
    }
    if (aqi <= 50) return { value: Math.round(aqi), label: "Good", cls: "aqi-good" };
    if (aqi <= 100) return { value: Math.round(aqi), label: "Moderate", cls: "aqi-moderate" };
    if (aqi <= 150) return { value: Math.round(aqi), label: "Sensitive", cls: "aqi-sensitive" };
    if (aqi <= 200) return { value: Math.round(aqi), label: "Unhealthy", cls: "aqi-poor" };
    if (aqi <= 300) return { value: Math.round(aqi), label: "Very Poor", cls: "aqi-severe" };
    return { value: Math.round(aqi), label: "Severe", cls: "aqi-severe" };
  }

  function formatIstClock(date = new Date()) {
    try {
      return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }).format(date);
    } catch {
      return date.toLocaleTimeString();
    }
  }

  function formatHourLabel(isoStr, isFirst) {
    if (isFirst) return "Now";
    const part = (isoStr || "").split("T")[1] || "";
    const hour = parseInt(part.split(":")[0], 10);
    if (Number.isNaN(hour)) return part;
    if (hour === 0) return "12 AM";
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return "12 PM";
    return `${hour - 12} PM`;
  }

  function formatTimeShort(isoStr) {
    if (!isoStr) return "--:--";
    const part = isoStr.includes("T") ? isoStr.split("T")[1] : isoStr;
    const [hStr, mStr] = part.split(":");
    const h = parseInt(hStr, 10);
    if (Number.isNaN(h)) return part;
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${(mStr || "00").slice(0, 2)} ${suffix}`;
  }

  function formatDayName(isoDate, idx) {
    if (idx === 0) return "Today";
    if (idx === 1) return "Tomorrow";
    const d = new Date(`${isoDate}T12:00:00+05:30`);
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
  }

  function weatherMeta(code, isDay = 1) {
    const map = {
      0: { label: isDay ? "Clear Sky" : "Clear Night", icon: isDay ? "sun" : "moon" },
      1: { label: isDay ? "Mainly Clear" : "Mostly Clear", icon: isDay ? "sun" : "moon" },
      2: { label: "Partly Cloudy", icon: isDay ? "partly" : "partly-night" },
      3: { label: "Overcast", icon: "cloud" },
      45: { label: "Fog / Haze", icon: "fog" },
      48: { label: "Dense Fog", icon: "fog" },
      51: { label: "Light Drizzle", icon: "rain" },
      53: { label: "Drizzle", icon: "rain" },
      55: { label: "Heavy Drizzle", icon: "rain" },
      56: { label: "Freezing Drizzle", icon: "rain" },
      57: { label: "Freezing Drizzle", icon: "rain" },
      61: { label: "Light Rain", icon: "rain" },
      63: { label: "Moderate Rain", icon: "rain" },
      65: { label: "Heavy Rain", icon: "rain-heavy" },
      66: { label: "Freezing Rain", icon: "rain" },
      67: { label: "Heavy Freezing Rain", icon: "rain-heavy" },
      71: { label: "Light Snow", icon: "snow" },
      73: { label: "Snowfall", icon: "snow" },
      75: { label: "Heavy Snow", icon: "snow" },
      77: { label: "Snow Grains", icon: "snow" },
      80: { label: "Rain Showers", icon: "rain" },
      81: { label: "Showers", icon: "rain-heavy" },
      82: { label: "Heavy Showers", icon: "rain-heavy" },
      85: { label: "Snow Showers", icon: "snow" },
      86: { label: "Heavy Snow Showers", icon: "snow" },
      95: { label: "Thunderstorm", icon: "storm" },
      96: { label: "Thunderstorm & Hail", icon: "storm" },
      99: { label: "Severe Thunderstorm", icon: "storm" }
    };
    return map[code] || { label: "Partly Cloudy", icon: isDay ? "partly" : "cloud" };
  }

  function weatherSvg(iconType) {
    switch (iconType) {
      case "sun":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <circle cx="32" cy="32" r="14" fill="#FBBF24"/>
          <g stroke="#F59E0B" stroke-width="4" stroke-linecap="round">
            <line x1="32" y1="6" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="58"/>
            <line x1="6" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="58" y2="32"/>
            <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/><line x1="46.2" y1="46.2" x2="50.4" y2="50.4"/>
            <line x1="50.4" y1="13.6" x2="46.2" y2="17.8"/><line x1="17.8" y1="46.2" x2="13.6" y2="50.4"/>
          </g>
        </svg>`;
      case "moon":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <path d="M40 12a20 20 0 1 0 12 36A16 16 0 0 1 40 12z" fill="#FDE68A"/>
          <circle cx="46" cy="20" r="2.2" fill="#FEF3C7"/>
          <circle cx="52" cy="30" r="1.6" fill="#FEF3C7"/>
        </svg>`;
      case "partly":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <circle cx="24" cy="24" r="11" fill="#FBBF24"/>
          <g stroke="#F59E0B" stroke-width="3" stroke-linecap="round">
            <line x1="24" y1="7" x2="24" y2="10"/><line x1="7" y1="24" x2="10" y2="24"/>
            <line x1="12" y1="12" x2="14.5" y2="14.5"/><line x1="36" y1="12" x2="33.5" y2="14.5"/>
          </g>
          <path d="M22 48h24a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.8 25 9.5 9.5 0 0 0 22 48z" fill="#E2E8F0"/>
          <path d="M23 46h22a8.5 8.5 0 0 0 1.2-16.9A11 11 0 0 0 24.4 26 8 8 0 0 0 23 46z" fill="#FFFFFF"/>
        </svg>`;
      case "partly-night":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <path d="M29 10a12 12 0 1 0 7 22 10 10 0 0 1-7-22z" fill="#FDE68A"/>
          <path d="M22 49h24a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.8 26 9.5 9.5 0 0 0 22 49z" fill="#CBD5E1"/>
        </svg>`;
      case "cloud":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <path d="M18 46h28a11 11 0 0 0 1.5-21.9A14 14 0 0 0 20.6 21 10 10 0 0 0 18 46z" fill="#CBD5E1"/>
          <path d="M20 44h25a9 9 0 0 0 1.2-17.9A11.5 11.5 0 0 0 23.5 23 8.5 8.5 0 0 0 20 44z" fill="#F1F5F9"/>
        </svg>`;
      case "fog":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <path d="M18 35h28a9 9 0 0 0 1-17.9A12 12 0 0 0 23 15a8.5 8.5 0 0 0-5 20z" fill="#CBD5E1"/>
          <g stroke="#94A3B8" stroke-width="4" stroke-linecap="round">
            <line x1="12" y1="43" x2="52" y2="43"/>
            <line x1="18" y1="51" x2="46" y2="51"/>
          </g>
        </svg>`;
      case "rain":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <path d="M17 38h30a10 10 0 0 0 1.2-19.9A13 13 0 0 0 22.8 16 9.5 9.5 0 0 0 17 38z" fill="#CBD5E1"/>
          <g stroke="#38BDF8" stroke-width="3.6" stroke-linecap="round">
            <line x1="22" y1="44" x2="19" y2="52"/>
            <line x1="33" y1="44" x2="30" y2="52"/>
            <line x1="44" y1="44" x2="41" y2="52"/>
          </g>
        </svg>`;
      case "rain-heavy":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <path d="M17 36h30a10 10 0 0 0 1.2-19.9A13 13 0 0 0 22.8 14 9.5 9.5 0 0 0 17 36z" fill="#94A3B8"/>
          <g stroke="#0EA5E9" stroke-width="3.8" stroke-linecap="round">
            <line x1="19" y1="42" x2="15" y2="54"/>
            <line x1="29" y1="42" x2="25" y2="54"/>
            <line x1="39" y1="42" x2="35" y2="54"/>
            <line x1="48" y1="42" x2="44" y2="54"/>
          </g>
        </svg>`;
      case "snow":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <path d="M17 37h30a10 10 0 0 0 1.2-19.9A13 13 0 0 0 22.8 15 9.5 9.5 0 0 0 17 37z" fill="#CBD5E1"/>
          <g fill="#E0F2FE" stroke="#7DD3FC" stroke-width="1">
            <circle cx="22" cy="46" r="3"/><circle cx="33" cy="50" r="3"/><circle cx="44" cy="46" r="3"/>
          </g>
        </svg>`;
      case "storm":
        return `<svg viewBox="0 0 64 64" width="100%" height="100%">
          <path d="M17 36h30a10 10 0 0 0 1.2-19.9A13 13 0 0 0 22.8 14 9.5 9.5 0 0 0 17 36z" fill="#64748B"/>
          <polygon points="34,34 23,49 31,49 28,59 42,43 34,43" fill="#FACC15"/>
        </svg>`;
      default:
        return weatherSvg("partly");
    }
  }

  function detailIcon(name) {
    const icons = {
      feels: `<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>`,
      humidity: `<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>`,
      wind: `<path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>`,
      rain: `<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6M8 14v6M12 16v6"/>`,
      pressure: `<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>`,
      visibility: `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`,
      uv: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`,
      cloud: `<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>`,
      dew: `<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05Z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>`,
      sunrise: `<path d="M12 2v8M4.93 10.93l1.41 1.41M2 18h2M20 18h2M19.07 10.93l-1.41 1.41M22 22H2M8 6l4-4 4 4M16 18a4 4 0 0 0-8 0"/>`,
      sunset: `<path d="M12 10V2M4.93 10.93l1.41 1.41M2 18h2M20 18h2M19.07 10.93l-1.41 1.41M22 22H2M16 6l-4 4-4-4M16 18a4 4 0 0 0-8 0"/>`,
      aqi: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.cloud}</svg>`;
  }

  // --- Fetch with Timeout ---

  async function fetchJson(url, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  // --- Build Fallback Detail Object ---

  function buildFallbackDetails(city) {
    const f = city.fallback || {
      temp: 26, feelsLike: 27, humidity: 58, windSpeed: 11, windDir: 260, windGust: 17,
      precipitation: 0, precipProb: 10, pressure: 1014, visibility: 9, uvIndex: 6,
      cloudCover: 25, dewPoint: 17, code: 1, isDay: 1, high: 28, low: 17,
      sunrise: "06:40", sunset: "18:00", aqi: 85
    };

    const now = new Date();
    const hourly = [];
    for (let i = 0; i < 24; i++) {
      const dt = new Date(now.getTime() + i * 3600 * 1000);
      const hr = dt.getHours();
      const wave = Math.sin(((hr - 9) / 24) * Math.PI * 2);
      const mid = (f.high + f.low) / 2;
      const amp = (f.high - f.low) / 2;
      const t = i === 0 ? f.temp : mid + wave * amp;
      const isDayHour = hr >= 6 && hr <= 18 ? 1 : 0;
      hourly.push({
        time: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}T${String(hr).padStart(2, "0")}:00`,
        temp: t,
        code: f.code,
        isDay: isDayHour,
        precipProb: f.precipProb
      });
    }

    const daily = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(now.getTime() + d * 86400 * 1000);
      const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      const shift = [0, 1, 0, -1, 1, 0, -1][d];
      daily.push({
        date: iso,
        code: f.code,
        max: f.high + shift,
        min: f.low + shift * 0.5,
        precipProb: Math.max(0, Math.min(90, f.precipProb + (d % 3 === 0 ? 0 : d % 2 === 0 ? 10 : -5))),
        sunrise: f.sunrise,
        sunset: f.sunset
      });
    }

    return {
      isLive: false,
      fetchedAt: new Date(),
      current: {
        temp: f.temp,
        feelsLike: f.feelsLike,
        humidity: f.humidity,
        windSpeed: f.windSpeed,
        windDir: f.windDir,
        windGust: f.windGust,
        precipitation: f.precipitation,
        precipProb: f.precipProb,
        pressure: f.pressure,
        visibility: f.visibility,
        uvIndex: f.uvIndex,
        cloudCover: f.cloudCover,
        dewPoint: f.dewPoint,
        code: f.code,
        isDay: f.isDay,
        high: f.high,
        low: f.low,
        sunrise: f.sunrise,
        sunset: f.sunset,
        aqi: f.aqi
      },
      hourly,
      daily
    };
  }

  // --- Live Open-Meteo Fetches ---

  async function fetchCityWeatherLive(city) {
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(city.lat)}` +
      `&longitude=${encodeURIComponent(city.lon)}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
      `&hourly=temperature_2m,precipitation_probability,weather_code,is_day,visibility,dew_point_2m,uv_index` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max` +
      `&timezone=Asia%2FKolkata&forecast_days=7`;

    const aqiUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${encodeURIComponent(city.lat)}` +
      `&longitude=${encodeURIComponent(city.lon)}&current=us_aqi&timezone=Asia%2FKolkata`;

    const [weatherRes, aqiRes] = await Promise.allSettled([
      fetchJson(weatherUrl, 9000),
      fetchJson(aqiUrl, 6000)
    ]);

    if (weatherRes.status !== "fulfilled") {
      throw weatherRes.reason || new Error("Weather request failed");
    }

    const w = weatherRes.value;
    const c = w.current || {};
    const h = w.hourly || {};
    const d = w.daily || {};

    // Locate the current hour index in the hourly series
    let startIdx = 0;
    if (Array.isArray(h.time) && c.time) {
      const hourPrefix = c.time.slice(0, 13);
      const found = h.time.findIndex((t) => t.startsWith(hourPrefix));
      if (found >= 0) startIdx = found;
    }

    const hourly = [];
    for (let i = startIdx; i < Math.min(startIdx + 24, (h.time || []).length); i++) {
      hourly.push({
        time: h.time[i],
        temp: h.temperature_2m?.[i],
        code: h.weather_code?.[i] ?? 1,
        isDay: h.is_day?.[i] ?? 1,
        precipProb: h.precipitation_probability?.[i] ?? 0
      });
    }

    const daily = (d.time || []).map((date, idx) => ({
      date,
      code: d.weather_code?.[idx] ?? 1,
      max: d.temperature_2m_max?.[idx],
      min: d.temperature_2m_min?.[idx],
      precipProb: d.precipitation_probability_max?.[idx] ?? 0,
      sunrise: d.sunrise?.[idx],
      sunset: d.sunset?.[idx]
    }));

    const aqi = aqiRes.status === "fulfilled" ? aqiRes.value?.current?.us_aqi ?? null : null;
    const visibilityMeters = h.visibility?.[startIdx];

    return {
      isLive: true,
      fetchedAt: new Date(),
      current: {
        temp: c.temperature_2m,
        feelsLike: c.apparent_temperature,
        humidity: c.relative_humidity_2m,
        windSpeed: c.wind_speed_10m,
        windDir: c.wind_direction_10m,
        windGust: c.wind_gusts_10m,
        precipitation: c.precipitation ?? 0,
        precipProb: h.precipitation_probability?.[startIdx] ?? daily[0]?.precipProb ?? 0,
        pressure: c.surface_pressure,
        visibility: visibilityMeters != null ? visibilityMeters / 1000 : null,
        uvIndex: h.uv_index?.[startIdx] ?? d.uv_index_max?.[0] ?? null,
        cloudCover: c.cloud_cover,
        dewPoint: h.dew_point_2m?.[startIdx] ?? null,
        code: c.weather_code ?? 1,
        isDay: c.is_day ?? 1,
        high: daily[0]?.max ?? c.temperature_2m,
        low: daily[0]?.min ?? c.temperature_2m,
        sunrise: daily[0]?.sunrise,
        sunset: daily[0]?.sunset,
        aqi
      },
      hourly,
      daily
    };
  }

  async function fetchAllCitiesSummaryLive() {
    const lats = CITIES.map((c) => c.lat).join(",");
    const lons = CITIES.map((c) => c.lon).join(",");
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}` +
      `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day` +
      `&timezone=Asia%2FKolkata`;

    const data = await fetchJson(url, 10000);
    const list = Array.isArray(data) ? data : [data];

    list.forEach((item, idx) => {
      const city = CITIES[idx];
      if (!city || !item?.current) return;
      state.gridData.set(city.id, {
        isLive: true,
        temp: item.current.temperature_2m,
        humidity: item.current.relative_humidity_2m,
        windSpeed: item.current.wind_speed_10m,
        code: item.current.weather_code ?? 1,
        isDay: item.current.is_day ?? 1
      });
    });
    state.gridIsLive = true;
  }

  function populateGridFallback() {
    CITIES.forEach((city) => {
      if (!state.gridData.has(city.id)) {
        state.gridData.set(city.id, {
          isLive: false,
          temp: city.fallback.temp,
          humidity: city.fallback.humidity,
          windSpeed: city.fallback.windSpeed,
          code: city.fallback.code,
          isDay: city.fallback.isDay
        });
      }
    });
  }

  // --- Rendering ---

  function setStatus(isLive, label) {
    el.statusPill.classList.toggle("offline", !isLive);
    el.statusText.textContent = label;
  }

  function renderHeroAndDetails(city, data) {
    const cur = data.current;
    const meta = weatherMeta(cur.code, cur.isDay);

    el.heroCity.textContent = city.name;
    const subParts = [city.state, city.region ? `${city.region} India` : "India"].filter(Boolean);
    el.heroSub.textContent = subParts.join(" • ");
    el.heroTime.textContent = `IST • ${formatIstClock()}`;
    el.heroSource.textContent = data.isLive ? "Live weather" : "Offline sample";
    el.heroHighLow.textContent = `H: ${formatTemp(cur.high)} • L: ${formatTemp(cur.low)}`;
    el.heroIcon.innerHTML = weatherSvg(meta.icon);
    el.heroTemp.textContent = formatTemp(cur.temp);
    el.heroCondition.textContent = meta.label;
    el.heroFeels.textContent = `Feels like ${formatTemp(cur.feelsLike)}`;
    el.heroHumidity.textContent = cur.humidity != null ? `${Math.round(cur.humidity)}%` : "--%";
    el.heroWind.textContent = cur.windSpeed != null ? `${Math.round(cur.windSpeed)} km/h` : "-- km/h";
    el.heroRain.textContent = cur.precipProb != null ? `${Math.round(cur.precipProb)}%` : "--%";

    el.updatedAt.textContent = data.isLive
      ? `Live • Updated ${data.fetchedAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
      : "Showing built-in seasonal sample data";

    const aqi = aqiInfo(cur.aqi);
    const windNote = cur.windGust != null
      ? `${compassDirection(cur.windDir)} • Gusts ${Math.round(cur.windGust)} km/h`
      : `Direction: ${compassDirection(cur.windDir)}`;

    const tiles = [
      { icon: "feels", label: "Feels Like", value: formatTemp(cur.feelsLike), note: `Actual: ${formatTemp(cur.temp)}` },
      { icon: "humidity", label: "Humidity", value: cur.humidity != null ? `${Math.round(cur.humidity)}%` : "--", note: cur.humidity >= 70 ? "Humid air" : cur.humidity <= 40 ? "Dry air" : "Comfortable" },
      { icon: "wind", label: "Wind", value: cur.windSpeed != null ? `${Math.round(cur.windSpeed)} km/h` : "--", note: windNote },
      { icon: "rain", label: "Precipitation", value: cur.precipitation != null ? `${cur.precipitation.toFixed(1)} mm` : "0.0 mm", note: `Chance: ${Math.round(cur.precipProb ?? 0)}%` },
      { icon: "pressure", label: "Pressure", value: cur.pressure != null ? `${Math.round(cur.pressure)} hPa` : "--", note: cur.pressure >= 1018 ? "High pressure" : cur.pressure <= 1008 ? "Low pressure" : "Normal" },
      { icon: "visibility", label: "Visibility", value: cur.visibility != null ? `${cur.visibility.toFixed(1)} km` : "--", note: cur.visibility >= 8 ? "Clear view" : cur.visibility >= 4 ? "Mild haze" : "Poor visibility" },
      { icon: "uv", label: "UV Index", value: cur.uvIndex != null ? `${Math.round(cur.uvIndex)}` : "--", note: uvLabel(cur.uvIndex) },
      { icon: "cloud", label: "Cloud Cover", value: cur.cloudCover != null ? `${Math.round(cur.cloudCover)}%` : "--", note: cur.cloudCover <= 20 ? "Mostly clear sky" : cur.cloudCover >= 70 ? "Cloudy sky" : "Scattered clouds" },
      { icon: "dew", label: "Dew Point", value: formatTemp(cur.dewPoint), note: "Condensation temp" },
      { icon: "sunrise", label: "Sunrise", value: formatTimeShort(cur.sunrise), note: "IST local time" },
      { icon: "sunset", label: "Sunset", value: formatTimeShort(cur.sunset), note: "IST local time" },
      {
        icon: "aqi",
        label: "Air Quality (AQI)",
        value: `${aqi.value}`,
        badge: { text: aqi.label, cls: aqi.cls }
      }
    ];

    el.detailsGrid.innerHTML = tiles.map((tile) => `
      <div class="detail-tile">
        <div class="detail-head">${detailIcon(tile.icon)}<span>${tile.label}</span></div>
        <div class="detail-value tabular">${tile.value}</div>
        ${tile.badge
          ? `<span class="aqi-tag ${tile.badge.cls}">${tile.badge.text}</span>`
          : `<div class="detail-note">${tile.note}</div>`}
      </div>
    `).join("");

    // Hourly forecast
    el.hourlyStrip.innerHTML = (data.hourly || []).map((hr, idx) => {
      const m = weatherMeta(hr.code, hr.isDay);
      return `
        <div class="hour-item ${idx === 0 ? "now" : ""}">
          <div class="hour-time">${formatHourLabel(hr.time, idx === 0)}</div>
          <div class="hour-icon" aria-hidden="true">${weatherSvg(m.icon)}</div>
          <div class="hour-temp tabular">${formatTemp(hr.temp, false)}°</div>
          <div class="hour-rain tabular">${hr.precipProb > 0 ? `${Math.round(hr.precipProb)}%` : "0%"}</div>
        </div>
      `;
    }).join("");

    // 7-day forecast
    const days = data.daily || [];
    const allLows = days.map((d) => d.min).filter((n) => n != null);
    const allHighs = days.map((d) => d.max).filter((n) => n != null);
    const globalMin = allLows.length ? Math.min(...allLows) : 0;
    const globalMax = allHighs.length ? Math.max(...allHighs) : 40;
    const span = Math.max(1, globalMax - globalMin);

    el.dailyList.innerHTML = days.map((day, idx) => {
      const m = weatherMeta(day.code, 1);
      const leftPct = ((day.min - globalMin) / span) * 100;
      const widthPct = Math.max(10, ((day.max - day.min) / span) * 100);
      return `
        <div class="daily-row">
          <div class="daily-day">${formatDayName(day.date, idx)}</div>
          <div class="daily-icon" aria-hidden="true">${weatherSvg(m.icon)}</div>
          <div class="daily-cond">${m.label}</div>
          <div class="daily-rain tabular">${day.precipProb > 0 ? `${Math.round(day.precipProb)}% rain` : "Dry"}</div>
          <div class="daily-temps tabular">
            <span class="daily-low">${formatTemp(day.min, false)}°</span>
            <div class="temp-bar"><div class="temp-bar-fill" style="left:${leftPct}%;width:${Math.min(100 - leftPct, widthPct)}%"></div></div>
            <span class="daily-high">${formatTemp(day.max, false)}°</span>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderQuickCities() {
    const label = el.quickCities.querySelector(".quick-label");
    el.quickCities.innerHTML = "";
    el.quickCities.appendChild(label);

    POPULAR_IDS.forEach((id) => {
      const city = CITIES.find((c) => c.id === id);
      if (!city) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip ${state.selectedCity?.id === city.id ? "active" : ""}`;
      btn.textContent = city.name;
      btn.addEventListener("click", () => selectCity(city, false));
      el.quickCities.appendChild(btn);
    });
  }

  function renderRegionFilters() {
    el.regionFilters.innerHTML = "";
    REGIONS.forEach((region) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = `chip ${state.region === region ? "active" : ""}`;
      btn.setAttribute("aria-selected", String(state.region === region));
      btn.textContent = region === "All" ? "All India" : region;
      btn.addEventListener("click", () => {
        state.region = region;
        renderRegionFilters();
        renderCitiesGrid();
      });
      el.regionFilters.appendChild(btn);
    });
  }

  function renderCitiesGrid() {
    const filtered = CITIES.filter((c) => state.region === "All" || c.region === state.region);
    const enriched = filtered.map((city) => ({
      city,
      summary: state.gridData.get(city.id) || {
        isLive: false,
        temp: city.fallback.temp,
        humidity: city.fallback.humidity,
        windSpeed: city.fallback.windSpeed,
        code: city.fallback.code,
        isDay: city.fallback.isDay
      }
    }));

    enriched.sort((a, b) => {
      switch (state.sort) {
        case "tempDesc": return (b.summary.temp ?? -999) - (a.summary.temp ?? -999);
        case "tempAsc": return (a.summary.temp ?? 999) - (b.summary.temp ?? 999);
        case "humidityDesc": return (b.summary.humidity ?? -1) - (a.summary.humidity ?? -1);
        default: return a.city.name.localeCompare(b.city.name);
      }
    });

    const sourceNote = state.gridIsLive ? "Live temperatures" : "Offline sample";
    el.citiesCount.textContent = `Showing ${enriched.length} cities • ${sourceNote} • Click any city for all details`;

    el.citiesGrid.innerHTML = "";
    enriched.forEach(({ city, summary }) => {
      const meta = weatherMeta(summary.code, summary.isDay);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `city-card ${state.selectedCity?.id === city.id ? "active" : ""}`;
      btn.innerHTML = `
        <div class="city-card-top">
          <div>
            <div class="city-card-name"></div>
            <div class="city-card-state"></div>
          </div>
          <div class="city-card-icon" aria-hidden="true">${weatherSvg(meta.icon)}</div>
        </div>
        <div class="city-card-mid">
          <div class="city-card-temp tabular">${formatTemp(summary.temp)}</div>
          <div class="city-card-cond">${meta.label}</div>
        </div>
        <div class="city-card-stats tabular">
          <span>Humidity ${summary.humidity != null ? `${Math.round(summary.humidity)}%` : "--"}</span>
          <span>Wind ${summary.windSpeed != null ? `${Math.round(summary.windSpeed)} km/h` : "--"}</span>
        </div>
      `;
      btn.querySelector(".city-card-name").textContent = city.name;
      btn.querySelector(".city-card-state").textContent = `${city.state} • ${city.region}`;
      btn.addEventListener("click", () => selectCity(city, true));
      el.citiesGrid.appendChild(btn);
    });
  }

  // --- City Selection & Refresh ---

  async function selectCity(city, scrollTop = false, forceRefresh = false) {
    state.selectedCity = city;
    localStorage.setItem(STORAGE_KEYS.city, city.id);
    closeSuggestions();
    renderQuickCities();
    renderCitiesGrid();

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Show cached live or fallback immediately for instant feedback
    const cached = state.cityCache.get(city.id);
    if (cached && !forceRefresh) {
      renderHeroAndDetails(city, cached);
      setStatus(cached.isLive, cached.isLive ? "Live • Open-Meteo" : "Offline sample");
      el.noticeBanner.classList.toggle("visible", !cached.isLive);
      return;
    }

    if (city.fallback) {
      renderHeroAndDetails(city, buildFallbackDetails(city));
    }

    el.heroCard.classList.add("loading");
    el.heroSource.textContent = "Fetching live…";

    try {
      const liveData = await fetchCityWeatherLive(city);
      state.cityCache.set(city.id, liveData);
      // Keep the India grid summary synced with latest live reading for built-in cities
      if (CITIES.some((c) => c.id === city.id)) {
        state.gridData.set(city.id, {
          isLive: true,
          temp: liveData.current.temp,
          humidity: liveData.current.humidity,
          windSpeed: liveData.current.windSpeed,
          code: liveData.current.code,
          isDay: liveData.current.isDay
        });
        renderCitiesGrid();
      }
      if (state.selectedCity?.id === city.id) {
        renderHeroAndDetails(city, liveData);
        setStatus(true, "Live • Open-Meteo");
        el.noticeBanner.classList.remove("visible");
      }
    } catch {
      const fallbackData = buildFallbackDetails(city);
      state.cityCache.set(city.id, fallbackData);
      if (state.selectedCity?.id === city.id) {
        renderHeroAndDetails(city, fallbackData);
        setStatus(false, "Offline sample");
        el.noticeText.textContent =
          "Could not reach live weather right now. Showing built-in sample data for Indian cities.";
        el.noticeBanner.classList.add("visible");
      }
    } finally {
      el.heroCard.classList.remove("loading");
    }
  }

  async function refreshAll() {
    el.refreshBtn.classList.add("spinning");
    const tasks = [
      selectCity(state.selectedCity || CITIES[0], false, true),
      fetchAllCitiesSummaryLive()
        .then(() => renderCitiesGrid())
        .catch(() => {
          populateGridFallback();
          renderCitiesGrid();
        })
    ];
    await Promise.allSettled(tasks);
    el.refreshBtn.classList.remove("spinning");
  }

  // --- Search & Autocomplete (Local + Open-Meteo Geocoding for any Indian city) ---

  function matchLocalCities(query) {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES.slice(0, 8);
    return CITIES.filter((c) => {
      if (c.name.toLowerCase().includes(q)) return true;
      if (c.state.toLowerCase().includes(q)) return true;
      if (c.region.toLowerCase().includes(q)) return true;
      return (c.aliases || []).some((a) => a.toLowerCase().includes(q));
    }).slice(0, 8);
  }

  async function searchRemoteIndianCities(query) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=12&language=en&format=json&countryCode=IN`;
    const data = await fetchJson(url, 5000);
    const results = (data.results || []).filter((r) => (r.country_code || "").toUpperCase() === "IN");
    return results.map((r) => ({
      id: `geo_${r.id}`,
      name: r.name,
      state: r.admin1 || "India",
      region: "",
      lat: r.latitude,
      lon: r.longitude,
      isRemote: true
    }));
  }

  function renderSuggestions(items, isLoadingRemote = false) {
    state.searchResults = items;
    state.activeSuggestionIndex = items.length ? 0 : -1;
    el.suggestions.innerHTML = "";

    if (!items.length && !isLoadingRemote) {
      const empty = document.createElement("div");
      empty.className = "suggestion-empty";
      empty.textContent = "No matching Indian city found. Try another spelling.";
      el.suggestions.appendChild(empty);
      el.suggestions.classList.add("open");
      el.citySearch.setAttribute("aria-expanded", "true");
      return;
    }

    items.forEach((city, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "option";
      btn.className = `suggestion-item ${idx === state.activeSuggestionIndex ? "active" : ""}`;
      btn.dataset.index = String(idx);

      const left = document.createElement("span");
      left.textContent = city.name;
      const right = document.createElement("span");
      right.className = "suggestion-meta";
      right.textContent = city.region ? `${city.state} • ${city.region}` : `${city.state}, India`;

      btn.appendChild(left);
      btn.appendChild(right);
      btn.addEventListener("click", () => {
        el.citySearch.value = city.name;
        el.clearSearchBtn.classList.add("visible");
        selectCity(city, false);
      });
      el.suggestions.appendChild(btn);
    });

    if (isLoadingRemote) {
      const loadingRow = document.createElement("div");
      loadingRow.className = "suggestion-empty";
      loadingRow.textContent = "Searching more Indian cities…";
      el.suggestions.appendChild(loadingRow);
    }

    el.suggestions.classList.add("open");
    el.citySearch.setAttribute("aria-expanded", "true");
  }

  function closeSuggestions() {
    el.suggestions.classList.remove("open");
    el.citySearch.setAttribute("aria-expanded", "false");
    state.activeSuggestionIndex = -1;
  }

  function updateActiveSuggestion() {
    const items = el.suggestions.querySelectorAll(".suggestion-item");
    items.forEach((node, idx) => {
      node.classList.toggle("active", idx === state.activeSuggestionIndex);
    });
    if (items[state.activeSuggestionIndex]) {
      items[state.activeSuggestionIndex].scrollIntoView({ block: "nearest" });
    }
  }

  function handleSearchInput() {
    const query = el.citySearch.value;
    el.clearSearchBtn.classList.toggle("visible", query.length > 0);
    state.lastSearchQuery = query;

    const localMatches = matchLocalCities(query);
    if (query.trim().length < 3) {
      renderSuggestions(localMatches, false);
      return;
    }

    renderSuggestions(localMatches, true);
    clearTimeout(state.searchTimer);
    state.searchTimer = setTimeout(async () => {
      try {
        const remote = await searchRemoteIndianCities(query.trim());
        if (state.lastSearchQuery !== query) return;
        const seen = new Set(localMatches.map((c) => `${c.name.toLowerCase()}|${c.state.toLowerCase()}`));
        const merged = [...localMatches];
        remote.forEach((rc) => {
          const key = `${rc.name.toLowerCase()}|${rc.state.toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(rc);
          }
        });
        renderSuggestions(merged.slice(0, 10), false);
      } catch {
        if (state.lastSearchQuery === query) {
          renderSuggestions(localMatches, false);
        }
      }
    }, 280);
  }

  // --- Unit & Theme ---

  function applyUnit(unit) {
    state.unit = unit;
    localStorage.setItem(STORAGE_KEYS.unit, unit);
    el.unitC.classList.toggle("active", unit === "C");
    el.unitC.setAttribute("aria-pressed", String(unit === "C"));
    el.unitF.classList.toggle("active", unit === "F");
    el.unitF.setAttribute("aria-pressed", String(unit === "F"));

    if (state.selectedCity) {
      const data = state.cityCache.get(state.selectedCity.id) || buildFallbackDetails(state.selectedCity);
      renderHeroAndDetails(state.selectedCity, data);
    }
    renderCitiesGrid();
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    el.themeIcon.innerHTML = theme === "dark"
      ? `<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>`
      : `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
  }

  // --- Events ---

  function bindEvents() {
    el.unitC.addEventListener("click", () => applyUnit("C"));
    el.unitF.addEventListener("click", () => applyUnit("F"));
    el.themeBtn.addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
    el.refreshBtn.addEventListener("click", refreshAll);
    el.retryBtn.addEventListener("click", refreshAll);

    el.citySearch.addEventListener("focus", () => renderSuggestions(matchLocalCities(el.citySearch.value)));
    el.citySearch.addEventListener("input", handleSearchInput);
    el.citySearch.addEventListener("keydown", (e) => {
      if (!el.suggestions.classList.contains("open")) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (state.searchResults.length) {
          state.activeSuggestionIndex = (state.activeSuggestionIndex + 1) % state.searchResults.length;
          updateActiveSuggestion();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (state.searchResults.length) {
          state.activeSuggestionIndex =
            (state.activeSuggestionIndex - 1 + state.searchResults.length) % state.searchResults.length;
          updateActiveSuggestion();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = state.searchResults[state.activeSuggestionIndex] || state.searchResults[0];
        if (chosen) {
          el.citySearch.value = chosen.name;
          el.clearSearchBtn.classList.add("visible");
          selectCity(chosen, false);
        }
      } else if (e.key === "Escape") {
        closeSuggestions();
      }
    });

    el.clearSearchBtn.addEventListener("click", () => {
      el.citySearch.value = "";
      el.clearSearchBtn.classList.remove("visible");
      el.citySearch.focus();
      renderSuggestions(matchLocalCities(""));
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-box-wrap")) {
        closeSuggestions();
      }
    });

    el.sortSelect.addEventListener("change", () => {
      state.sort = el.sortSelect.value;
      renderCitiesGrid();
    });
  }

  // --- Init ---

  function init() {
    applyTheme(state.theme);
    el.unitC.classList.toggle("active", state.unit === "C");
    el.unitF.classList.toggle("active", state.unit === "F");
    el.unitC.setAttribute("aria-pressed", String(state.unit === "C"));
    el.unitF.setAttribute("aria-pressed", String(state.unit === "F"));

    populateGridFallback();
    renderQuickCities();
    renderRegionFilters();
    renderCitiesGrid();
    bindEvents();

    const savedId = localStorage.getItem(STORAGE_KEYS.city);
    const initialCity = CITIES.find((c) => c.id === savedId) || CITIES[0];
    if (initialCity) {
      selectCity(initialCity, false);
    }

    fetchAllCitiesSummaryLive()
      .then(() => renderCitiesGrid())
      .catch(() => {
        populateGridFallback();
        renderCitiesGrid();
      });
  }

  init();
})();
