// The weather check's logic: which towns, which address to ask, how to read
// the answer, and when a trip counts as "hot". No page code here, so the
// Node tests can check every rule.
//
// This is the ONLY file in Refill Camp that talks to another website
// (tests/app-files.test.js allows this folder, and only api.open-meteo.com).
// It asks only when the family presses "Check the forecast", and it sends
// only a town's fixed map point. Never the phone's location, never a name.

export const API_URL = 'https://api.open-meteo.com/v1/forecast';

// Team choice: the same line as the plan's "Hot, over 30 °C" option.
export const HOT_LINE_C = 30;

// Where the last forecast is kept on this phone ("refillcamp.forecast").
// Not "feature.weather": app.js deletes that old name on every start.
export const SAVED_KEY = 'forecast';

// Open-Meteo's forecast goes up to 16 days ahead (today + 15 more days).
export const FORECAST_DAYS = 16;

// Give up after 10 seconds: weak desert signal can hang for a long time.
export const TIMEOUT_MS = 10000;

// Fixed map points, rounded to 2 decimals (about 1 km). Where each one comes
// from is on the Sources screen (see `sources` in index.js).
export const TOWNS = [
  { id: 'liwa', lat: 23.13, lon: 53.80 }, // Mezairaa, the main town of Liwa Oasis
  { id: 'madinat-zayed', lat: 23.65, lon: 53.65 },
  { id: 'ruwais', lat: 24.11, lon: 52.73 },
  { id: 'al-dhafra', lat: 23.65, lon: 53.70 }, // the region's own map point
];

export function townById(id) {
  return TOWNS.find((town) => town.id === id) ?? null;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const isDay = (text) => typeof text === 'string' && DAY.test(text);

// Today's date in the UAE, like "2026-12-08". The UAE is always 4 hours
// ahead of UTC (no summer time), so we add 4 hours and read the date.
export function dubaiToday(now = new Date()) {
  return new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// "2026-12-30" plus 3 days is "2027-01-02".
export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// Every date of the trip: the first day and the days after it.
export function tripDates(start, days) {
  return Array.from({ length: days }, (_, i) => addDays(start, i));
}

// Can we ask for this trip yet? Returns null if yes, or the problem:
// 'noDate' (no first day picked), 'past' (before today) or 'tooFar'
// (the first day is after the last day the forecast reaches).
export function dateProblem(start, today) {
  if (!isDay(start)) return 'noDate';
  if (start < today) return 'past'; // "YYYY-MM-DD" text sorts like dates
  if (start > addDays(today, FORECAST_DAYS - 1)) return 'tooFar';
  return null;
}

// The address we ask. Only the town's map point and what we want back:
// the highest temperature of each day, in UAE time, for the next 16 days.
export function forecastUrl(town) {
  const url = new URL(API_URL);
  url.searchParams.set('latitude', String(town.lat));
  url.searchParams.set('longitude', String(town.lon));
  url.searchParams.set('daily', 'temperature_2m_max');
  url.searchParams.set('timezone', 'Asia/Dubai');
  url.searchParams.set('forecast_days', String(FORECAST_DAYS));
  return url.href;
}

// Reads Open-Meteo's answer. Returns [{ date, maxC }] (maxC is null when
// Open-Meteo has no number for that day), or null if the answer looks wrong.
export function parseForecast(json) {
  const daily = json?.daily;
  const dates = daily?.time;
  const temps = daily?.temperature_2m_max;
  if (!Array.isArray(dates) || !Array.isArray(temps) || dates.length !== temps.length || dates.length === 0) return null;
  if (json.daily_units?.temperature_2m_max !== '°C') return null;
  const days = [];
  for (let i = 0; i < dates.length; i += 1) {
    if (!isDay(dates[i])) return null;
    const t = temps[i];
    days.push({ date: dates[i], maxC: typeof t === 'number' && Number.isFinite(t) ? t : null });
  }
  return days;
}

// The trip's own days, picked out of the 16-day forecast. A day the forecast
// does not reach yet gets maxC: null.
export function tripForecast(forecastDays, dates) {
  const byDate = new Map(forecastDays.map((day) => [day.date, day.maxC]));
  return dates.map((date) => ({ date, maxC: byDate.get(date) ?? null }));
}

// We show whole degrees (like a weather app), and we compare the same whole
// number with the line, so what you see always matches the decision:
// "Hot, over 30 °C" means 31 °C or more on screen.
export const roundC = (maxC) => Math.round(maxC);
export const isHot = (maxC, line = HOT_LINE_C) => maxC !== null && roundC(maxC) > line;

// Hot or normal? Any one day over the line makes the trip "hot".
// "normal" only when we know EVERY trip day: with days missing we can't
// say it stays cool, so weather is null (leave the family's choice alone).
// Also returns the hottest known day, for "up to 33 °C" on screen.
// Returns null when no day is known.
export function chooseWeather(days, line = HOT_LINE_C) {
  const known = days.filter((day) => day.maxC !== null);
  if (known.length === 0) return null;
  const hottest = known.reduce((x, y) => (y.maxC > x.maxC ? y : x));
  if (isHot(hottest.maxC, line)) return { weather: 'hot', day: hottest };
  return { weather: known.length === days.length ? 'normal' : null, day: hottest };
}

// Is this a forecast we saved earlier (and not broken data)?
// Saved shape: { town, start, fetchedAt, days: [{ date, maxC }] }.
export function isSavedForecast(saved) {
  return Boolean(saved)
    && townById(saved.town) !== null
    && isDay(saved.start)
    && typeof saved.fetchedAt === 'string' && !Number.isNaN(Date.parse(saved.fetchedAt))
    && Array.isArray(saved.days) && saved.days.length > 0
    && saved.days.every((day) => isDay(day?.date) && (day.maxC === null || typeof day.maxC === 'number'));
}

// Asks Open-Meteo for one town's 16-day forecast.
// Returns { ok: true, days } or { ok: false, problem }, where problem is
//   'offline'  no signal, no internet, or it took too long
//   'error'    Open-Meteo answered, but not with a forecast we can read
// It never throws, so the plan keeps working whatever happens.
// fetchFn and isOnline can be swapped for fakes in the tests.
export async function getForecast(town, {
  fetchFn = globalThis.fetch,
  isOnline = () => globalThis.navigator?.onLine !== false,
  timeoutMs = TIMEOUT_MS,
} = {}) {
  if (!isOnline()) return { ok: false, problem: 'offline' };
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), timeoutMs);
  try {
    let response;
    try {
      // credentials: 'omit' = no cookies; referrerPolicy 'no-referrer' = no
      // link to our page. (Like any request to another website, the browser
      // still says which website asked, e.g. the GitHub Pages address.)
      response = await fetchFn(forecastUrl(town), {
        signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
      });
    } catch {
      return { ok: false, problem: 'offline' }; // no network, or too slow
    }
    if (!response.ok) return { ok: false, problem: 'error' };
    let json;
    try {
      json = await response.json();
    } catch {
      return { ok: false, problem: stop.signal.aborted ? 'offline' : 'error' };
    }
    const days = parseForecast(json);
    return days ? { ok: true, days } : { ok: false, problem: 'error' };
  } finally {
    clearTimeout(timer);
  }
}
