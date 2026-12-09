"use strict";
// Open-Meteo: free, no API key, guaranteed 7-day forecast + Arabic geocoding.
const GEO_ENDPOINT = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_ENDPOINT = "https://api.open-meteo.com/v1/forecast";
const FORECAST_DAYS = 7;
const MAX_FORECAST_DAYS = 7;

// * HTML elements
const searchInput = document.querySelector("#searchInput");
const searchBtn = document.querySelector("#searchBtn");
const localClock = document.querySelector("#localClock");
const localDateEl = document.querySelector("#localDate");
const localZone = document.querySelector("#localZone");
const localTimeLabel = document.querySelector('[data-i18n="localTime"]');
const loadingSpinner = document.querySelector("#loadingSpinner");
const errorAlert = document.querySelector("#errorAlert");
const errorMessage = document.querySelector("#errorMessage");
const forecastContainer = document.querySelector("#forecastContainer");
const weatherSection = document.querySelector("#weatherSection");
const weatherEffects = document.querySelector("#weatherEffects");
const languageSelect = document.querySelector("#languageSelect");
const todayCard = document.querySelector("#todayDate");
const forecastPanel = document.querySelector(".forecast-panel");
const weekList = document.querySelector("#weekList");
const detailsGrid = document.querySelector("#detailsGrid");
const hourlyStrip = document.querySelector("#hourlyStrip");
const expectedText = document.querySelector("#expectedText");
const forecastLocation = document.querySelector("#forecastLocation");
const forecastRangeLabel = document.querySelector("#forecastRangeLabel");
const todaySkeleton = document.querySelector("#todaySkeleton");

const tempWrapper = document.querySelector("#tempWrapper");

//!  >>>>>>>>>>>>>>>>>>>>>today HTML elements<<<<<<<<<<<<<<<<<<<<<<<<<<<<
const dayName = document.querySelector("#dayName");
const todayEyebrow = document.querySelector("#todayEyebrow");
const dayNumber = document.querySelector("#dayNumber");
const todayMonthOfCity = document.querySelector("#todayMonthOfCity");
const todayLocation = document.querySelector("#todayLocation");
const todayTemp = document.querySelector("#todayTemp");
const todayConditionImg = document.querySelector("#todayConditionImg");
const todayWeatherDescription = document.querySelector("#todayWeatherDescription");
const todayFeels = document.querySelector("#todayFeels");
const todayHumidity = document.querySelector("#todayHumidity");
const todayWind = document.querySelector("#todayWind");
const todayWindDirection = document.querySelector("#todayWindDirection");
//! <<<<<<<<<<<<<<<<<<<<<<<<<<<<today HTML elements<<<<<<<<<<<<<<<<<<<<<<<<<<<<

// ================ Bilingual copy ================
const settingsBtn = document.querySelector("#settingsBtn");
const settingsSheet = document.querySelector("#settingsSheet");
const settingsClose = document.querySelector("#settingsClose");
const settingsBackdrop = document.querySelector("#settingsBackdrop");
const navHomeBtn = document.querySelector("#navHomeBtn");
const appBellBtn = document.querySelector("#appBellBtn");
const languageCurrent = document.querySelector("#languageCurrent");
const copyWalletBtn = document.querySelector("#copyWalletBtn");
const copyWalletLabel = document.querySelector("#copyWalletLabel");
const checkUpdatesBtn = document.querySelector("#checkUpdatesBtn");
const checkUpdatesSub = document.querySelector("#checkUpdatesSub");
const appVersionValue = document.querySelector("#appVersionValue");
const updateNowBtn = document.querySelector("#updateNowBtn");
const updateNowSub = document.querySelector("#updateNowSub");

const I18N = {
  en: {
    liveAnywhere: "Live weather, anywhere",
    navHome: "Home",
    navAlerts: "Alerts",
    navSettings: "Settings",
    settingsEyebrow: "APP SETTINGS",
    settingsTitle: "Settings",
    settingsGeneral: "General",
    settingsUpdates: "Updates",
    checkUpdates: "Check for updates",
    checkUpdatesHint: "Tap to see if a newer version is available.",
    checkingUpdates: "Checking for updates…",
    upToDate: "You're on the latest version.",
    updateAvailable: "New version available:",
    updateNow: "Update now",
    updateCheckFailed: "Could not check for updates. Try again.",
    language: "Language",
    privacyPolicy: "Privacy Policy",
    privacyPolicySub: "Free app. No ads. Your city stays on your device.",
    contactDev: "Contact the developer",
    supportDev: "Support the developer",
    supportHint: "The app is completely free. If it helped you, you can support the developer through an e-wallet or InstaPay.",
    wallet: "E-wallet number",
    instapaySub: "Send support on InstaPay to this number.",
    copy: "Copy",
    copied: "Copied",
    freeNote: "Weather App is free and will stay free.",
    email: "Email",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    enableAlerts: "Enable weather alerts",
    alertsOn: "Weather alerts are on",
    alertsOff: "Weather alerts are off",
    localTime: "LOCAL TIME",
    timeIn: "LOCAL TIME IN {city}",
    searchPlaceholder: "Search for a city...",
    searchHint: "Try “Cairo”, “London” or “Tokyo”",
    search: "Search",
    loading: "Fetching weather data...",
    oops: "Oops!",
    genericError: "Something went wrong.",
    currentWeather: "CURRENT WEATHER",
    forecastLabel: "FORECAST",
    forecastOutlook: "7-DAY OUTLOOK",
    daysAhead: "The days ahead",
    forecastNote: "Tap a day to see its details above.",
    hourlyLabel: "HOURS AHEAD",
    expectedLabel: "EXPECTED",
    detailsLabel: "DETAILS",
    detailsTitle: "Weather details",
    feelsLike: "Feels like {temp}°",
    sunrise: "Sunrise",
    sunset: "Sunset",
    uvIndex: "UV index",
    humidityLabel: "Humidity",
    rainChanceLabel: "Rain chance",
    windLabel: "Wind",
    now: "Now",
    condClear: "Mostly clear",
    condCloudy: "Mostly cloudy",
    condRainy: "Rainy spells",
    condSnowy: "Snowy spells",
    condThunder: "Thunderstorms",
    condFog: "Foggy",
    expectedSummary: "{cond}. {low}° to {high}° — warmest {warm}.",
    expectedRain: " Rain possible {when}.",
    copyright:
      'Copyright 2025. Designed by <a href="https://hishamwahba.zya.me" target="_blank" rel="noopener noreferrer">Hisham Wahba.</a> All rights reserved ©',
    daysOutlook: "{n}-DAY OUTLOOK",
    today: "Today",
    tomorrow: "Tomorrow",
    rainChance: "rain",
    noForecast: "No further forecast available for this location.",
    errShort: "Please enter at least 3 characters to search.",
    errCity: "City not found. Please try a different name.",
    errNetwork: "Network error. Please check your connection and try again.",
    windUnit: "km/h",
    yourLocation: "Your location",
    switchLanguage: "English",
    pageTitle: "Weather app",
  },
  ar: {
    liveAnywhere: "طقس مباشر، في أي مكان",
    navHome: "الرئيسية",
    navAlerts: "التنبيهات",
    navSettings: "الإعدادات",
    settingsEyebrow: "إعدادات التطبيق",
    settingsTitle: "الإعدادات",
    settingsGeneral: "عام",
    settingsUpdates: "التحديثات",
    checkUpdates: "التحقق من التحديثات",
    checkUpdatesHint: "اضغط لمعرفة لو فيه إصدار أحدث.",
    checkingUpdates: "جارٍ التحقق من التحديثات…",
    upToDate: "أنت على أحدث إصدار.",
    updateAvailable: "يوجد إصدار جديد:",
    updateNow: "تحديث الآن",
    updateCheckFailed: "تعذّر التحقق من التحديثات. حاول تاني.",
    language: "اللغة",
    privacyPolicy: "سياسة الخصوصية",
    privacyPolicySub: "تطبيق مجاني. بدون إعلانات. مدينتك تبقى على جهازك فقط.",
    contactDev: "تواصل مع المطور",
    supportDev: "ادعم المطور",
    supportHint: "التطبيق مجاني تماماً. لو ساعدك، تقدر تدعم المطور بمحفظة إلكترونية أو إنستاباي.",
    wallet: "رقم المحفظة الإلكترونية",
    instapaySub: "ابعت دعم على إنستاباي على نفس الرقم.",
    copy: "نسخ",
    copied: "تم النسخ",
    freeNote: "تطبيق الطقس مجاني وسيظل مجاني.",
    email: "البريد الإلكتروني",
    whatsapp: "واتساب",
    facebook: "فيسبوك",
    enableAlerts: "تفعيل تنبيهات الطقس",
    alertsOn: "تنبيهات الطقس مفعّلة",
    alertsOff: "تنبيهات الطقس متوقفة",
    localTime: "الوقت المحلي",
    timeIn: "الوقت في {city}",
    searchPlaceholder: "ابحث عن مدينة...",
    searchHint: "جرّب «القاهرة» أو «لندن» أو «طوكيو»",
    search: "بحث",
    loading: "جارٍ جلب بيانات الطقس...",
    oops: "عذراً!",
    genericError: "حدث خطأ ما.",
    currentWeather: "الطقس الحالي",
    forecastLabel: "توقعات",
    forecastOutlook: "توقعات 7 أيام",
    daysAhead: "الأيام القادمة",
    forecastNote: "اضغط على أي يوم لعرض تفاصيله بالأعلى.",
    hourlyLabel: "الساعات القادمة",
    expectedLabel: "التوقعات",
    detailsLabel: "التفاصيل",
    detailsTitle: "تفاصيل الطقس",
    feelsLike: "الإحساس {temp}°",
    sunrise: "الشروق",
    sunset: "الغروب",
    uvIndex: "مؤشر الأشعة",
    humidityLabel: "الرطوبة",
    rainChanceLabel: "احتمال المطر",
    windLabel: "الرياح",
    now: "الآن",
    condClear: "صافٍ غالباً",
    condCloudy: "غائم غالباً",
    condRainy: "أمطار متقطعة",
    condSnowy: "ثلوج متقطعة",
    condThunder: "عاصفة رعدية",
    condFog: "ضباب",
    expectedSummary: "{cond}. من {low}° إلى {high}° — الأكثر حرارة {warm}.",
    expectedRain: " احتمال مطر {when}.",
    copyright: '© 2025 جميع الحقوق محفوظة. تصميم <a href="https://hishamwahba.zya.me" target="_blank" rel="noopener noreferrer">هشام وهبة.</a>',
    daysOutlook: "توقعات {n} أيام",
    today: "اليوم",
    tomorrow: "غداً",
    rainChance: "مطر",
    noForecast: "لا توجد توقعات إضافية لهذا الموقع.",
    errShort: "يرجى إدخال 3 أحرف على الأقل للبحث.",
    errCity: "لم يتم العثور على المدينة. جرّب اسماً آخر.",
    errNetwork: "خطأ في الشبكة. تحقق من اتصالك وحاول مجدداً.",
    windUnit: "كم/س",
    yourLocation: "موقعك الحالي",
    switchLanguage: "العربية",
    pageTitle: "تطبيق الطقس",
  },
};

// WMO weather codes -> readable text in both languages
const WMO_TEXT = {
  en: {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
    56: "Light freezing drizzle", 57: "Dense freezing drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    66: "Light freezing rain", 67: "Heavy freezing rain",
    71: "Slight snow fall", 73: "Moderate snow fall", 75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers", 81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  },
  ar: {
    0: "صافٍ", 1: "صافٍ غالباً", 2: "غائم جزئياً", 3: "غائم",
    45: "ضباب", 48: "ضباب متجمد",
    51: "رذاذ خفيف", 53: "رذاذ متوسط", 55: "رذاذ كثيف",
    56: "رذاذ متجمد خفيف", 57: "رذاذ متجمد كثيف",
    61: "مطر خفيف", 63: "مطر متوسط", 65: "مطر غزير",
    66: "مطر متجمد خفيف", 67: "مطر متجمد غزير",
    71: "تساقط ثلج خفيف", 73: "تساقط ثلج متوسط", 75: "تساقط ثلج غزير",
    77: "حبيبات ثلج",
    80: "زخات مطر خفيفة", 81: "زخات مطر متوسطة",
    82: "زخات مطر عنيفة",
    85: "زخات ثلج خفيفة", 86: "زخات ثلج غزيرة",
    95: "عاصفة رعدية", 96: "عاصفة رعدية مع برد خفيف",
    99: "عاصفة رعدية مع برد غزير",
  },
};

const COMPASS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];

const WIND_DIR_AR = {
  N: "ش", NNE: "ش ش م", NE: "ش م", ENE: "ش م ش", E: "ش", ESE: "ش م ج",
  SE: "ج ش", SSE: "ج ج ش", S: "ج", SSW: "ج ج غ", SW: "ج غ", WSW: "غ ج غ",
  W: "غ", WNW: "غ ش غ", NW: "ش غ", NNW: "ش ش غ",
};

// ^app variables
let currentLang = localStorage.getItem("weather-lang") === "ar" ? "ar" : "en";
let weatherData;
let currentQuery = null;
let lastFetchedQuery = null;
let searchDebounceTimer;
// Which day the big card is showing: 0 = today, 1..6 = a tapped week-list row.
let selectedDayIndex = 0;

const THEME_PREFIX = "theme-";
const ALL_THEMES = [
  "theme-clear-day", "theme-clear-night", "theme-clear-sunset",
  "theme-cloudy-day", "theme-cloudy-night", "theme-rainy-day",
  "theme-rainy-night", "theme-snowy-day", "theme-snowy-night",
  "theme-foggy", "theme-thunder",
];

// ================ Helpers ================
function t(key, vars = {}) {
  let text = I18N[currentLang]?.[key] ?? I18N.en[key] ?? key;
  Object.entries(vars).forEach(([name, value]) => {
    text = String(text).replaceAll(`{${name}}`, value);
  });
  return text;
}

function replayAnimation(el, ...cls) {
  if (!el) return;
  el.classList.remove(...cls);
  void el.offsetWidth;
  el.classList.add(...cls);
}

function replayCardAnimations() {
  replayAnimation(todayCard, "card-animate", "card-animate-1");
  replayAnimation(forecastPanel, "card-animate", "card-animate-2");
}

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function parseApiDate(dateString) {
  const [year, month, day] = String(dateString).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function dateLocale() {
  return currentLang === "ar" ? "ar-EG-u-ca-gregory-nu-latn" : "en-US";
}

function weekday(date) {
  return date.toLocaleDateString(dateLocale(), { weekday: "long" });
}

function shortDate(date) {
  return date.toLocaleDateString(dateLocale(), { month: "short", day: "numeric" });
}

function windCompass(degrees) {
  const index = Math.round((((Number(degrees) || 0) % 360) + 360) % 360 / 22.5) % 16;
  return COMPASS[index];
}

function wmoText(code, lang) {
  return WMO_TEXT[lang]?.[code] || (lang === "ar" ? "غير معروف" : "Unknown");
}

// Fully local SVG icons (no external image requests, no broken icons offline).
function weatherIconDataUrl(kind, isDay) {
  const orb = isDay
    ? `<circle cx="34" cy="32" r="15" fill="url(#sunGrad)"/>
       <g stroke="#fbbf24" stroke-width="4" stroke-linecap="round">
         <path d="M34 8v7M34 49v7M10 32h7M51 32h7M17 15l5 5M46 44l5 5M51 15l-5 5M22 44l-5 5"/>
       </g>`
    : `<path d="M46 16a19 19 0 1 0 13 32A21 21 0 0 1 46 16Z" fill="url(#moonGrad)"/>
       <g fill="#e0e7ff"><circle cx="18" cy="18" r="2.4"/><circle cx="68" cy="22" r="2"/><circle cx="22" cy="48" r="1.8"/><circle cx="78" cy="44" r="1.6"/></g>`;

  const cloud = `<path d="M28 72a15 15 0 0 1 1-30 20 20 0 0 1 37 5 13 13 0 0 1-3 25Z" fill="url(#cloudGrad)"/>`;
  const smallCloud = `<path d="M32 66a11 11 0 0 1 1-22 15 15 0 0 1 28 4 10 10 0 0 1-2 18Z" fill="url(#cloudGrad)"/>`;

  let art = "";
  if (kind === "clear") art = orb;
  else if (kind === "mostly-clear") art = orb + smallCloud;
  else if (kind === "partly-cloudy") art = orb + cloud;
  else if (kind === "cloudy") {
    art = `<path d="M20 74a18 18 0 0 1 2-36 24 24 0 0 1 45 6 16 16 0 0 1-4 30Z" fill="url(#cloudGrad)"/>`;
  } else if (kind === "fog") {
    art = cloud + `<g stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"><path d="M22 80h50M30 89h42M20 98h50"/></g>`;
  } else if (kind === "drizzle") {
    art = cloud + `<g stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"><path d="M36 78l-3 10M52 78l-3 10M68 78l-3 10"/></g>`;
  } else if (kind === "rain") {
    art = cloud + `<g stroke="#38bdf8" stroke-width="4" stroke-linecap="round"><path d="M35 78l-5 14M53 78l-5 14M71 78l-5 14"/></g>`;
  } else if (kind === "snow") {
    art = cloud + `<g fill="#e0f2fe"><circle cx="35" cy="84" r="4"/><circle cx="53" cy="88" r="4"/><circle cx="70" cy="84" r="4"/><circle cx="61" cy="96" r="3"/></g>`;
  } else if (kind === "thunder") {
    art = `<path d="M20 72a18 18 0 0 1 2-36 24 24 0 0 1 45 6 16 16 0 0 1-4 30Z" fill="url(#stormGrad)"/>
      <path d="M55 62 38 86h13l-5 18 22-28H54l7-14Z" fill="#fbbf24"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="sunGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>
      <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e0e7ff"/><stop offset="1" stop-color="#818cf8"/></linearGradient>
      <linearGradient id="cloudGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8fafc"/><stop offset="1" stop-color="#94a3b8"/></linearGradient>
      <linearGradient id="stormGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#64748b"/><stop offset="1" stop-color="#334155"/></linearGradient>
    </defs>
    ${art}
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function wmoIcon(code, isDay) {
  const day = isDay !== false;
  let kind = "clear";
  if (code === 1) kind = "mostly-clear";
  else if (code === 2) kind = "partly-cloudy";
  else if (code === 3) kind = "cloudy";
  else if (code === 45 || code === 48) kind = "fog";
  else if (code >= 51 && code <= 57) kind = "drizzle";
  else if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) kind = "rain";
  else if ((code >= 71 && code <= 77) || code === 85 || code === 86) kind = "snow";
  else if (code >= 95) kind = "thunder";
  return weatherIconDataUrl(kind, day);
}

function categoryFromCode(code) {
  if (code >= 95) return "thunder";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snowy";
  if ((code >= 51 && code <= 57) || (code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rainy";
  if (code === 45 || code === 48) return "foggy";
  if (code >= 2 && code <= 3) return "cloudy";
  return "clear";
}

// ================ Searched city's local time ================
function activeTimeZone() {
  const zone = weatherData?.location?.timezone;
  if (zone) {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: zone }).format(new Date());
      return zone;
    } catch (err) {
      // Unknown zone on an older WebView — fall back to the device zone.
    }
  }
  return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
}

function timeZoneOffsetLabel(zone, now) {
  const seconds = Number(weatherData?.location?.utcOffsetSeconds);
  if (Number.isFinite(seconds)) {
    const sign = seconds < 0 ? "-" : "+";
    const abs = Math.abs(seconds);
    const hours = Math.floor(abs / 3600);
    const minutes = Math.floor((abs % 3600) / 60);
    return `GMT${sign}${hours}${minutes ? ":" + String(minutes).padStart(2, "0") : ""}`;
  }
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      timeZoneName: "shortOffset",
    }).formatToParts(now);
    return parts.find((part) => part.type === "timeZoneName")?.value || "GMT";
  } catch (err) {
    return "GMT";
  }
}

function renderLocalTime() {
  if (!localClock && !localDateEl && !localZone && !localTimeLabel) return;
  const now = new Date();
  const locale = dateLocale();
  const zone = activeTimeZone();
  const zoned = (options) => (zone ? { ...options, timeZone: zone } : options);

  if (localTimeLabel) {
    const city = weatherData?.location?.name;
    localTimeLabel.textContent = city ? t("timeIn", { city }) : t("localTime");
  }

  if (localClock) {
    localClock.textContent = new Intl.DateTimeFormat(
      locale,
      zoned({ hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
    ).format(now);
  }

  if (localDateEl) {
    localDateEl.textContent = new Intl.DateTimeFormat(
      locale,
      zoned({ weekday: "long", day: "numeric", month: "long", year: "numeric" })
    ).format(now);
  }

  if (localZone) {
    const name = zone ? zone.replaceAll("_", " ") : "Local";
    localZone.textContent = `${timeZoneOffsetLabel(zone, now)} · ${name}`;
    localZone.title = zone || "Local";
  }
}

// ================ App updates (settings) ================
function currentAppVersion() {
  try {
    const bridge = window.WeatherBridge;
    if (bridge && typeof bridge.getVersionName === "function") {
      const v = String(bridge.getVersionName() || "").trim();
      if (v) return v;
    }
  } catch (e) {}
  return String(window.APP_VERSION || "").trim();
}

function compareVersions(a, b) {
  const pa = String(a).split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split(".").map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

let updateCheckState = { type: "idle", latest: "" };

function renderUpdateCheck() {
  const version = currentAppVersion();
  if (appVersionValue) appVersionValue.textContent = version ? "v" + version : "—";

  const available = updateCheckState.type === "available" && !!updateCheckState.latest;
  if (updateNowBtn) updateNowBtn.hidden = !available;
  if (updateNowSub) updateNowSub.textContent = available ? "v" + updateCheckState.latest : "";

  if (!checkUpdatesSub) return;
  switch (updateCheckState.type) {
    case "checking":
      checkUpdatesSub.textContent = t("checkingUpdates");
      break;
    case "available":
      checkUpdatesSub.textContent = t("updateAvailable") + " v" + updateCheckState.latest;
      break;
    case "latest":
      checkUpdatesSub.textContent = t("upToDate");
      break;
    case "error":
      checkUpdatesSub.textContent = t("updateCheckFailed");
      break;
    default:
      checkUpdatesSub.textContent = t("checkUpdatesHint");
  }
}

// Called from MainActivity after a native update check finishes.
window.onAppUpdateResult = function (raw) {
  let data = {};
  try {
    data = typeof raw === "string" ? JSON.parse(raw) : (raw || {});
  } catch (e) {
    data = {};
  }
  if (data && data.update && data.latest) {
    updateCheckState = { type: "available", latest: String(data.latest) };
  } else if (data && data.error) {
    updateCheckState = { type: "error", latest: "" };
  } else {
    updateCheckState = {
      type: "latest",
      latest: String(data && data.current ? data.current : currentAppVersion()),
    };
  }
  if (checkUpdatesBtn) checkUpdatesBtn.classList.remove("is-busy");
  if (updateNowBtn) updateNowBtn.classList.remove("is-busy");
  renderUpdateCheck();
};

if (checkUpdatesBtn) {
  checkUpdatesBtn.addEventListener("click", function () {
    if (checkUpdatesBtn.classList.contains("is-busy")) return;
    checkUpdatesBtn.classList.add("is-busy");
    updateCheckState = { type: "checking", latest: "" };
    renderUpdateCheck();

    const bridge = window.WeatherBridge;
    if (bridge && typeof bridge.checkForUpdates === "function") {
      // The Android app performs the real check and (if needed) opens the
      // installer dialog; the result comes back through onAppUpdateResult.
      try {
        bridge.checkForUpdates();
      } catch (e) {
        updateCheckState = { type: "error", latest: "" };
        checkUpdatesBtn.classList.remove("is-busy");
        renderUpdateCheck();
        return;
      }
      setTimeout(function () {
        if (updateCheckState.type === "checking") {
          updateCheckState = { type: "error", latest: "" };
          checkUpdatesBtn.classList.remove("is-busy");
          renderUpdateCheck();
        }
      }, 15000);
      return;
    }

    // Website fallback: compare against the latest GitHub Release tag.
    const current = currentAppVersion();
    fetch("https://api.github.com/repos/HISHAM-WAHBA/Weather-app/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then(function (response) {
        return response.ok ? response.json() : Promise.reject(new Error("http"));
      })
      .then(function (data) {
        const latest = String((data && data.tag_name) || "").replace(/^v/i, "").trim();
        if (!latest) throw new Error("no-tag");
        if (current && compareVersions(latest, current) > 0) {
          updateCheckState = { type: "available", latest: latest };
        } else {
          updateCheckState = { type: "latest", latest: current || latest };
        }
      })
      .catch(function () {
        updateCheckState = { type: "error", latest: "" };
      })
      .finally(function () {
        checkUpdatesBtn.classList.remove("is-busy");
        renderUpdateCheck();
      });
  });
}

if (updateNowBtn) {
  updateNowBtn.addEventListener("click", function () {
    if (updateNowBtn.classList.contains("is-busy")) return;

    const bridge = window.WeatherBridge;
    if (bridge && typeof bridge.checkForUpdates === "function") {
      // Native check re-opens the install dialog for the available release.
      updateNowBtn.classList.add("is-busy");
      try {
        bridge.checkForUpdates();
      } catch (e) {
        updateNowBtn.classList.remove("is-busy");
        return;
      }
      setTimeout(function () {
        if (updateNowBtn) updateNowBtn.classList.remove("is-busy");
      }, 15000);
      return;
    }

    // Website fallback: open the release download page.
    window.open(
      "https://github.com/HISHAM-WAHBA/Weather-app/releases/latest",
      "_blank",
      "noopener"
    );
  });
}

// ================ Language ================
function applyLanguage() {
  const isArabic = currentLang === "ar";
  document.documentElement.lang = currentLang;
  document.documentElement.dir = isArabic ? "rtl" : "ltr";
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key in I18N.en) el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (key in I18N.en) el.innerHTML = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const value = t(el.dataset.i18nPlaceholder);
    el.placeholder = value;
    el.setAttribute("aria-label", value);
  });

  if (languageCurrent) languageCurrent.textContent = isArabic ? "العربية" : "English";
  if (languageSelect) {
    languageSelect.value = currentLang;
    languageSelect.setAttribute("aria-label", t("language"));
  }
  document.querySelectorAll('[data-i18n="copy"]').forEach((el)=>{ if(el.id !== "copyWalletLabel") el.textContent = t("copy"); });
  if (copyWalletLabel && !copyWalletLabel.dataset.copied) copyWalletLabel.textContent = t('copy');
  renderUpdateCheck();

  localStorage.setItem("weather-lang", currentLang);
  renderLocalTime();

  if (weatherData && !weatherData.error) {
    todayWeather();
    forecastWeather();
  }
}

// ================ Skeleton loader ================
function renderForecastSkeletons(count = MAX_FORECAST_DAYS) {
  if (!weekList) return;
  weekList.innerHTML = Array.from({ length: count })
    .map(
      (_, i) => `
      <div class="week-skeleton" style="--i: ${i}">
        <div class="skeleton skeleton-text w-40"></div>
        <div class="skeleton skeleton-text w-25"></div>
        <div class="skeleton skeleton-img-sm"></div>
        <div class="skeleton skeleton-text w-25"></div>
      </div>`,
    )
    .join("");
}

// ================ Condition + weather effects ================
function isDayTime(data) {
  return Boolean(data && data.current && data.current.is_day === 1);
}

function detectConditionCategory(data) {
  return categoryFromCode(Number(data?.current?.condition?.code));
}

function getWeatherVariant(data) {
  const category = detectConditionCategory(data);
  const day = isDayTime(data);
  if (category === "foggy" || category === "thunder") return category;
  if (category === "clear") {
    if (!day) return "clear-night";
    const hour = Number(String(data?.location?.localtime || "").slice(11, 13));
    return hour < 8 || hour >= 16 ? "clear-sunset" : "clear-day";
  }
  return `${category}-${day ? "day" : "night"}`;
}

function applyWeatherEffects(variant) {
  if (!weatherEffects) return;
  weatherEffects.className = "weather-effects";
  void weatherEffects.offsetWidth;
  weatherEffects.classList.add(`fx-${variant}`);
}

function applyWeatherTheme(data) {
  if (!weatherSection) return;
  ALL_THEMES.forEach((theme) => weatherSection.classList.remove(theme));
  if (!data || !data.current) {
    if (weatherEffects) weatherEffects.className = "weather-effects";
    return;
  }
  const variant = getWeatherVariant(data);
  weatherSection.classList.add(THEME_PREFIX + variant);
  applyWeatherEffects(variant);
}

// ================ Loading/Error UI ================
function showLoading() {
  if (loadingSpinner) loadingSpinner.classList.remove("d-none");
  if (errorAlert) errorAlert.classList.add("d-none");
  if (forecastContainer) forecastContainer.classList.add("is-loading");
  if (todaySkeleton) todaySkeleton.classList.remove("d-none");
  renderForecastSkeletons();
}

function hideLoading() {
  if (loadingSpinner) loadingSpinner.classList.add("d-none");
  if (forecastContainer) forecastContainer.classList.remove("is-loading");
  if (todaySkeleton) todaySkeleton.classList.add("d-none");
}

function showError(msg) {
  if (errorAlert) {
    errorMessage.textContent = msg || t("genericError");
    errorAlert.classList.remove("d-none");
  }
  if (weatherEffects) weatherEffects.className = "weather-effects";
  hideLoading();
}

function hideError() {
  if (errorAlert) errorAlert.classList.add("d-none");
}

// ================ Data (Open-Meteo) ================
function normalizeForecast(raw, name, country, lang, latitude, longitude) {
  const current = raw.current;
  const daily = raw.daily;
  const hourly = raw.hourly || {};
  const currentCode = Number(current.weather_code);
  const localDate = String(current.time).slice(0, 10);
  const localHour = String(current.time).slice(11, 16);

  // Flattened hourly series: drives the "hours ahead" strip and the midday
  // snapshots (humidity / wind / feels-like) shown for a tapped future day.
  const hourlySeries = (hourly.time || []).map((time, index) => ({
    time,
    temp: hourly.temperature_2m?.[index],
    feels: hourly.apparent_temperature?.[index],
    code: Number(hourly.weather_code?.[index]),
    is_day: hourly.is_day?.[index],
    humidity: hourly.relative_humidity_2m?.[index],
    wind: hourly.wind_speed_10m?.[index],
    wind_dir: windCompass(hourly.wind_direction_10m?.[index]),
    pop: hourly.precipitation_probability?.[index] ?? 0,
  }));

  return {
    location: {
      name,
      country,
      latitude,
      longitude,
      localtime: `${localDate} ${localHour}`,
      // Open-Meteo resolves these from the coordinates (timezone=auto).
      timezone: raw.timezone || "",
      utcOffsetSeconds: Number(raw.utc_offset_seconds) || 0,
    },
    current: {
      temp_c: current.temperature_2m,
      feels_like: current.apparent_temperature ?? current.temperature_2m,
      humidity: current.relative_humidity_2m,
      wind_kph: current.wind_speed_10m,
      wind_dir: windCompass(current.wind_direction_10m),
      is_day: current.is_day,
      condition: {
        code: currentCode,
        text: wmoText(currentCode, lang),
        icon: wmoIcon(currentCode, current.is_day === 1),
      },
    },
    hourly: hourlySeries,
    forecast: {
      forecastday: daily.time.map((date, index) => {
        const code = Number(daily.weather_code[index]);
        return {
          date,
          day: {
            maxtemp_c: daily.temperature_2m_max[index],
            mintemp_c: daily.temperature_2m_min[index],
            chance_of_rain: daily.precipitation_probability_max?.[index] ?? 0,
            sunrise: daily.sunrise?.[index] || "",
            sunset: daily.sunset?.[index] || "",
            uv_index: daily.uv_index_max?.[index],
            condition: {
              code,
              text: wmoText(code, lang),
              icon: wmoIcon(code, true),
            },
          },
        };
      }),
    },
  };
}

async function getData(city, days = FORECAST_DAYS, lang = currentLang) {
  const query = String(city).trim();
  const coords = query.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);

  let latitude;
  let longitude;
  let name;
  let country = "";

  if (coords) {
    latitude = Number(coords[1]);
    longitude = Number(coords[2]);
    name = t("yourLocation");
  } else {
    const geoUrl =
      `${GEO_ENDPOINT}?name=${encodeURIComponent(query)}` +
      `&count=1&language=${lang}&format=json`;
    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) throw new Error(`Geocoding HTTP ${geoResponse.status}`);
    const geoData = await geoResponse.json();
    const place = geoData.results?.[0];
    if (!place) return { error: { message: t("errCity") } };
    latitude = place.latitude;
    longitude = place.longitude;
    name = place.name;
    country = place.country || "";
  }

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,is_day",
    hourly:
      "temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation_probability",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max",
    timezone: "auto",
    forecast_days: String(days),
  });

  const response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const raw = await response.json();
  if (!raw.current || !raw.daily?.time?.length) {
    return { error: { message: t("errCity") } };
  }
  return normalizeForecast(raw, name, country, lang, latitude, longitude);
}

// Native Android apps remember this city for the four daily notifications.
// On the website window.WeatherBridge does not exist, so this is a harmless no-op.
function rememberCityForApp(data) {
  try {
    const bridge = window.WeatherBridge;
    const loc = data && data.location;
    if (!bridge || !loc || typeof bridge.saveLastCity !== "function") return;
    bridge.saveLastCity(
      String(loc.name || ""),
      String(loc.country || ""),
      String(loc.latitude),
      String(loc.longitude),
      currentLang
    );
  } catch (err) {
    // Ignore — the bridge only exists inside the APK.
  }
}

// The app can hand the last saved city back to the page. Starting with it avoids
// two network fetches on every launch (default city, then device location).
function appSavedCity() {
  try {
    const bridge = window.WeatherBridge;
    if (!bridge || typeof bridge.getLastCity !== "function") return null;
    const raw = String(bridge.getLastCity() || "").trim();
    if (!raw) return null;
    const saved = JSON.parse(raw);
    const latitude = Number(saved.latitude);
    const longitude = Number(saved.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    return {
      latitude,
      longitude,
      name: String(saved.name || ""),
      country: String(saved.country || ""),
      query: `${latitude},${longitude}`,
    };
  } catch (err) {
    return null;
  }
}

async function startApp(city, force = false) {
  const query = String(city).trim();
  if (!query) return;
  if (!force && query.toLowerCase() === lastFetchedQuery && weatherData) return;

  currentQuery = query;
  selectedDayIndex = 0;
  hideError();
  showLoading();
  try {
    weatherData = await getData(query, FORECAST_DAYS, currentLang);
    if (!weatherData.error) {
      lastFetchedQuery = query.toLowerCase();
      // A coordinates query would otherwise say "Your location"; restore the
      // friendly city name saved by the app before rendering and re-saving it.
      const saved = appSavedCity();
      if (saved && query === saved.query) {
        if (saved.name) weatherData.location.name = saved.name;
        if (saved.country) weatherData.location.country = saved.country;
      }
      rememberCityForApp(weatherData);
      applyWeatherTheme(weatherData);
      replayCardAnimations();
      todayWeather();
      forecastWeather();
      renderLocalTime();
    } else {
      showError(weatherData.error.message || t("errCity"));
    }
  } catch (err) {
    console.error("Network error:", err);
    showError(t("errNetwork"));
  } finally {
    hideLoading();
  }
}

// ================ Selected-day helpers ================
function dayLabelFor(index, dateStr) {
  if (index === 0) return t("today");
  if (index === 1) return t("tomorrow");
  return weekday(parseApiDate(dateStr));
}

// "today" / "tomorrow" / "on Thursday" (en) — "اليوم" / "غداً" / "في الخميس" (ar).
function dayPhrase(index, dateStr, withPreposition) {
  const label = dayLabelFor(index, dateStr);
  if (index <= 1) {
    return currentLang === "ar"
      ? label
      : label.charAt(0).toLowerCase() + label.slice(1);
  }
  if (!withPreposition) return label;
  return currentLang === "ar" ? `في ${label}` : `on ${label}`;
}

function clampSelectedIndex(days) {
  if (!days.length) return 0;
  return Math.min(Math.max(selectedDayIndex, 0), days.length - 1);
}

function hoursForDay(dateStr, remainingOnly) {
  const hours = (weatherData?.hourly || []).filter(
    (hour) => String(hour.time).slice(0, 10) === dateStr,
  );
  if (!remainingOnly) return hours;
  const nowHour = Number(String(weatherData?.location?.localtime || "").slice(11, 13));
  const rest = hours.filter(
    (hour) => Number(String(hour.time).slice(11, 13)) >= nowHour,
  );
  return rest.length ? rest : hours;
}

function middayHour(dateStr) {
  const hours = hoursForDay(dateStr, false);
  return (
    hours.find((hour) => String(hour.time).slice(11, 13) === "12") ||
    hours[Math.floor(hours.length / 2)] ||
    null
  );
}

function hourLabel(time) {
  return `${String(time).slice(11, 13)}:00`;
}

function fmtClock(time) {
  if (!time) return "—";
  const date = new Date(String(time).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(dateLocale(), {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function windDirLabel(dir) {
  if (!dir) return "—";
  return currentLang === "ar" ? WIND_DIR_AR[dir] || dir : dir;
}

// ================ Today card (shows the selected day) ================
function todayWeather() {
  if (!weatherData || weatherData.error) return;
  const { location, current, forecast } = weatherData;
  const days = forecast?.forecastday || [];
  const index = clampSelectedIndex(days);
  const dayData = days[index];
  const isToday = index === 0 || !dayData;
  const day = dayData?.day;

  const localDate = isToday
    ? new Date(location.localtime.replace(" ", "T"))
    : parseApiDate(dayData.date);
  const midday = dayData ? middayHour(dayData.date) : null;

  dayName.textContent = weekday(localDate);
  dayNumber.textContent = localDate.getDate();
  todayMonthOfCity.textContent = localDate.toLocaleDateString(dateLocale(), {
    month: "long",
  });
  todayLocation.textContent = location.name;

  const temp = isToday ? current.temp_c : day.maxtemp_c;
  const conditionText = isToday ? current.condition.text : day.condition.text;
  todayTemp.textContent = Math.round(temp);
  todayConditionImg.src = isToday ? current.condition.icon : day.condition.icon;
  todayConditionImg.alt = conditionText;
  todayWeatherDescription.textContent = conditionText;

  const feels = isToday ? current.feels_like : midday?.feels;
  if (todayFeels) {
    todayFeels.textContent =
      feels == null || !Number.isFinite(Number(feels))
        ? ""
        : t("feelsLike", { temp: Math.round(Number(feels)) });
  }

  // Footer: live values for today, a midday snapshot for a picked day.
  const humidity = isToday ? current.humidity : midday?.humidity;
  const wind = isToday ? current.wind_kph : midday?.wind;
  const windDir = isToday ? current.wind_dir : midday?.wind_dir;
  todayHumidity.textContent =
    humidity == null || !Number.isFinite(Number(humidity))
      ? "—"
      : `${Math.round(Number(humidity))}%`;
  todayWind.textContent =
    wind == null || !Number.isFinite(Number(wind))
      ? "—"
      : `${Math.round(Number(wind))} ${t("windUnit")}`;
  todayWindDirection.textContent = windDirLabel(windDir);

  if (todayEyebrow) {
    todayEyebrow.textContent = isToday ? t("currentWeather") : t("forecastLabel");
  }

  renderHourlyStrip(dayData, isToday);

  replayAnimation(tempWrapper, "weather-temp-animate");
  replayAnimation(todayConditionImg, "weather-icon-animate");
  replayAnimation(todayLocation, "weather-text-animate");
  replayAnimation(todayWeatherDescription, "weather-text-animate");
}

// Remaining hours of today (or every hour of a picked day), horizontally scrollable.
function renderHourlyStrip(dayData, isToday) {
  if (!hourlyStrip) return;
  if (!dayData) {
    hourlyStrip.innerHTML = "";
    return;
  }
  const hours = hoursForDay(dayData.date, isToday);
  if (!hours.length) {
    hourlyStrip.innerHTML = "";
    return;
  }
  const nowHour = isToday
    ? Number(String(weatherData.location.localtime).slice(11, 13))
    : -1;

  hourlyStrip.innerHTML = hours
    .map((hour) => {
      const hourNum = Number(String(hour.time).slice(11, 13));
      const isNow = hourNum === nowHour;
      const temp =
        hour.temp == null || !Number.isFinite(Number(hour.temp))
          ? ""
          : `${Math.round(Number(hour.temp))}°`;
      return `
        <div class="hour-cell${isNow ? " is-now" : ""}">
          <span class="hour-cell__time">${escapeHTML(isNow ? t("now") : hourLabel(hour.time))}</span>
          <img
            class="hour-cell__icon"
            src="${escapeHTML(wmoIcon(hour.code, hour.is_day !== 0))}"
            alt="${escapeHTML(wmoText(hour.code, currentLang))}"
            loading="lazy"
          />
          <span class="hour-cell__temp">${escapeHTML(temp)}</span>
        </div>`;
    })
    .join("");
}

// ================ Forecast column (expected + week list + details) ================
function forecastWeather() {
  if (!weatherData || weatherData.error) return;
  const { location, forecast } = weatherData;
  const days = (forecast?.forecastday || []).slice(0, MAX_FORECAST_DAYS);

  if (forecastLocation) {
    const country = location.country ? `, ${location.country}` : "";
    forecastLocation.innerHTML = `<i class="fa-solid fa-location-dot me-1"></i>${escapeHTML(location.name)}${escapeHTML(country)}`;
  }
  if (forecastRangeLabel) {
    const total = days.length || 1;
    forecastRangeLabel.textContent =
      total > 1 ? t("daysOutlook", { n: total }) : t("forecastOutlook");
  }

  if (!days.length) {
    if (weekList) {
      weekList.innerHTML = `<p class="forecast-empty mb-0">${t("noForecast")}</p>`;
    }
    if (expectedText) expectedText.textContent = "—";
    if (detailsGrid) detailsGrid.innerHTML = "";
    return;
  }

  if (expectedText) expectedText.textContent = expectedSummary(days);
  renderWeekList(days);
  renderDetails(days);
}

// One short sentence summarising the week ahead (the EXPECTED box).
function expectedSummary(days) {
  const votes = {};
  days.forEach((dayData) => {
    const category = categoryFromCode(Number(dayData.day.condition.code));
    votes[category] = (votes[category] || 0) + 1;
  });
  const topCategory =
    Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0] || "clear";
  const condKey =
    {
      clear: "condClear",
      cloudy: "condCloudy",
      rainy: "condRainy",
      snowy: "condSnowy",
      thunder: "condThunder",
      foggy: "condFog",
    }[topCategory] || "condClear";

  const low = Math.min(...days.map((d) => d.day.mintemp_c));
  const high = Math.max(...days.map((d) => d.day.maxtemp_c));

  let warmIndex = 0;
  days.forEach((dayData, index) => {
    if (dayData.day.maxtemp_c > days[warmIndex].day.maxtemp_c) warmIndex = index;
  });

  let summary = t("expectedSummary", {
    cond: t(condKey),
    low: Math.round(low),
    high: Math.round(high),
    warm: dayPhrase(warmIndex, days[warmIndex].date, false),
  });

  let wetIndex = -1;
  days.forEach((dayData, index) => {
    const chance = Number(dayData.day.chance_of_rain) || 0;
    const wettest = wetIndex >= 0 ? Number(days[wetIndex].day.chance_of_rain) || 0 : 0;
    if (chance >= 50 && chance > wettest) wetIndex = index;
  });
  if (wetIndex >= 0) {
    summary += t("expectedRain", {
      when: dayPhrase(wetIndex, days[wetIndex].date, true),
    });
  }
  return summary;
}

// Clickable list of the week's days; tapping one reloads the big card.
function renderWeekList(days) {
  if (!weekList) return;
  const selected = clampSelectedIndex(days);

  weekList.innerHTML = days
    .map((dayData, index) => {
      const date = parseApiDate(dayData.date);
      const day = dayData.day;
      const label = dayLabelFor(index, dayData.date);
      const rain = Math.round(Number(day.chance_of_rain) || 0);
      return `
        <button
          type="button"
          class="week-row${index === selected ? " is-active" : ""}"
          data-index="${index}"
          role="listitem"
          aria-pressed="${index === selected}"
        >
          <span class="week-row__meta">
            <span class="week-row__day">${escapeHTML(label)}</span>
            <span class="week-row__date">${escapeHTML(shortDate(date))}</span>
          </span>
          <span class="week-row__rain">
            <i class="fa-solid fa-droplet" aria-hidden="true"></i>${rain}%
          </span>
          <img
            class="week-row__icon"
            src="${escapeHTML(day.condition.icon)}"
            alt="${escapeHTML(day.condition.text)}"
            loading="lazy"
          />
          <span class="week-row__temps">
            <span class="week-row__max">${Math.round(day.maxtemp_c)}&deg;</span>
            <span class="week-row__min">${Math.round(day.mintemp_c)}&deg;</span>
          </span>
        </button>`;
    })
    .join("");
}

// Font Awesome Free has no sunrise/sunset glyphs — draw them as tiny SVGs.
const SUNRISE_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20h20"/><path d="M6.5 20a5.5 5.5 0 0 1 11 0"/><path d="M12 6v5"/><path d="M9 6l3-3 3 3"/></svg>`;
const SUNSET_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20h20"/><path d="M6.5 20a5.5 5.5 0 0 1 11 0"/><path d="M12 3v6"/><path d="M9 6l3 3 3-3"/></svg>`;

// Closing section: sun times, UV, humidity, rain and wind for the selected day.
function renderDetails(days) {
  if (!detailsGrid || !days.length) return;
  const index = clampSelectedIndex(days);
  const day = days[index].day;
  const isToday = index === 0;
  const midday = middayHour(days[index].date);
  const { current } = weatherData;

  const humidity = isToday ? current.humidity : midday?.humidity;
  const wind = isToday ? current.wind_kph : midday?.wind;
  const uv = Number(day.uv_index);

  const items = [
    { svg: SUNRISE_SVG, label: t("sunrise"), value: fmtClock(day.sunrise) },
    { svg: SUNSET_SVG, label: t("sunset"), value: fmtClock(day.sunset) },
    {
      icon: "fa-sun",
      label: t("uvIndex"),
      value: Number.isFinite(uv) ? String(Math.round(uv)) : "—",
    },
    {
      icon: "fa-droplet",
      label: t("humidityLabel"),
      value:
        humidity == null || !Number.isFinite(Number(humidity))
          ? "—"
          : `${Math.round(Number(humidity))}%`,
    },
    {
      icon: "fa-umbrella",
      label: t("rainChanceLabel"),
      value: `${Math.round(Number(day.chance_of_rain) || 0)}%`,
    },
    {
      icon: "fa-wind",
      label: t("windLabel"),
      value:
        wind == null || !Number.isFinite(Number(wind))
          ? "—"
          : `${Math.round(Number(wind))} ${t("windUnit")}`,
    },
  ];

  detailsGrid.innerHTML = items
    .map(
      (item) => `
      <div class="detail-item">
        <span class="detail-item__icon">${
          item.svg || `<i class="fa-solid ${item.icon}" aria-hidden="true"></i>`
        }</span>
        <span class="detail-item__copy">
          <span class="detail-item__label">${escapeHTML(item.label)}</span>
          <span class="detail-item__value">${escapeHTML(item.value)}</span>
        </span>
      </div>`,
    )
    .join("");
}

// ================ Init & events ================
applyLanguage();
setInterval(renderLocalTime, 1000);

// Tapping a day in the week list shows it in the big card above.
if (weekList) {
  weekList.addEventListener("click", function (event) {
    const row = event.target.closest(".week-row");
    if (!row || !weatherData || weatherData.error) return;
    const index = Number(row.dataset.index);
    const days = weatherData.forecast?.forecastday || [];
    if (!Number.isInteger(index) || index < 0 || index >= days.length) return;
    if (index === clampSelectedIndex(days)) return;

    selectedDayIndex = index;
    todayWeather();
    renderWeekList(days.slice(0, MAX_FORECAST_DAYS));
    renderDetails(days.slice(0, MAX_FORECAST_DAYS));
    if (todayCard && typeof todayCard.scrollIntoView === "function") {
      todayCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

// ================ Website/app-only adjustments ================
function applyRuntimeTweaks() {
  // Both app and website: remove any legacy floating version badge, including
  // one injected later by an older installed APK's app-skin.js.
  const removeBadge = () => {
    const badge = document.getElementById("appVersionBadge");
    if (badge && badge.parentNode) badge.parentNode.removeChild(badge);
  };
  removeBadge();
  if (typeof MutationObserver === "function" && document.body) {
    const observer = new MutationObserver(removeBadge);
    observer.observe(document.body, { childList: true, subtree: false });
    setTimeout(() => observer.disconnect(), 10000);
  }

  const bridge = window.WeatherBridge;
  const isApp = !!(bridge && typeof bridge.getVersionName === "function");
  const bottomNav = document.querySelector(".bottom-nav");

  // Website only: hide alerts button and use two columns. App keeps it.
  if (appBellBtn) {
    appBellBtn.hidden = !isApp;
    appBellBtn.setAttribute("aria-hidden", isApp ? "false" : "true");
  }
  if (bottomNav) bottomNav.classList.toggle("bottom-nav--two", !isApp);
}

function openSettings(open) {
  if (!settingsSheet) return;
  settingsSheet.classList.toggle("is-open", !!open);
  settingsSheet.setAttribute("aria-hidden", open ? "false" : "true");
  document.body.classList.toggle("settings-open", !!open);
  if (settingsBtn) {
    settingsBtn.classList.toggle("is-active", !!open);
    settingsBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
}

function updateBellUI() {
  const bridge = window.WeatherBridge;
  let on = false;
  try { on = !!(bridge && bridge.getNotificationsEnabled && bridge.getNotificationsEnabled()); } catch (e) {}
  if (!appBellBtn) return;
  appBellBtn.classList.toggle("is-on", on);
  const icon = appBellBtn.querySelector("i");
  if (icon) icon.className = on ? "fa-solid fa-bell" : "fa-regular fa-bell";
  const label = on ? t("alertsOn") : t("alertsOff");
  appBellBtn.setAttribute("aria-label", label);
  appBellBtn.title = label;
}

if (settingsBtn) settingsBtn.addEventListener("click", () => openSettings(!settingsSheet?.classList.contains("is-open")));
if (settingsClose) settingsClose.addEventListener("click", () => openSettings(false));
if (settingsBackdrop) settingsBackdrop.addEventListener("click", () => openSettings(false));
if (navHomeBtn) navHomeBtn.addEventListener("click", () => { openSettings(false); window.scrollTo({ top: 0, behavior: "smooth" }); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") openSettings(false); });

if (appBellBtn) {
  appBellBtn.addEventListener("click", function () {
    const bridge = window.WeatherBridge;
    if (!bridge || !bridge.setNotificationsEnabled) {
      openSettings(true);
      return;
    }
    try {
      const next = !bridge.getNotificationsEnabled();
      bridge.setNotificationsEnabled(next);
      setTimeout(updateBellUI, 700);
      setTimeout(updateBellUI, 1800);
    } catch (e) {}
  });
}

if (copyWalletBtn) {
  copyWalletBtn.addEventListener("click", async function () {
    const value = copyWalletBtn.getAttribute("data-copy") || "";
    try {
      await navigator.clipboard.writeText(value);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = value; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    if (copyWalletLabel) {
      copyWalletLabel.dataset.copied = "1";
      copyWalletLabel.textContent = t("copied");
      setTimeout(() => { delete copyWalletLabel.dataset.copied; copyWalletLabel.textContent = t("copy"); }, 1600);
    }
  });
}

if (languageSelect) {
  languageSelect.addEventListener("change", function () {
    currentLang = languageSelect.value === "ar" ? "ar" : "en";
    applyLanguage();
    startApp(currentQuery || "Cairo", true);
  });
}
applyRuntimeTweaks();
updateBellUI();

// In the app, resume the last city so startup needs only one forecast request.
// The website has no bridge and keeps the original Cairo-first behaviour.
const savedCity = appSavedCity();
startApp(savedCity ? savedCity.query : "Cairo");

// Then try to upgrade to the device location. The app skips this when a saved
// city exists, so it never fetches Cairo and GPS back-to-back.
function detectDeviceLocation() {
  if (savedCity) return;
  if (!navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== "function") {
    return;
  }

  let settled = false;
  const finish = () => { settled = true; };
  const useCoords = (coords) => {
    if (settled) return;
    finish();
    if (coords && Number.isFinite(coords.latitude) && Number.isFinite(coords.longitude)) {
      startApp(`${coords.latitude},${coords.longitude}`, true);
    }
  };

  try {
    navigator.geolocation.getCurrentPosition(
      (position) => useCoords(position && position.coords),
      (error) => {
        console.warn("Location unavailable, keeping default city:", error && error.message);
        finish();
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 10 * 60 * 1000 }
    );
    setTimeout(finish, 9000);
  } catch (err) {
    console.warn("Geolocation blocked:", err);
    finish();
  }
}

detectDeviceLocation();

function handleSearch() {
  const query = searchInput.value.trim();
  if (query.length >= 3) {
    if (query.toLowerCase() !== lastFetchedQuery) startApp(query);
  } else if (query.length > 0) {
    showError(t("errShort"));
  }
}

searchInput.addEventListener("input", function () {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(handleSearch, 500);
});

searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    clearTimeout(searchDebounceTimer);
    handleSearch();
  }
});

if (searchBtn) {
  searchBtn.addEventListener("click", function (e) {
    e.preventDefault();
    clearTimeout(searchDebounceTimer);
    handleSearch();
  });
}
