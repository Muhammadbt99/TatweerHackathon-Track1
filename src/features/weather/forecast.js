// The weather check's logic: which towns, which address to ask, how to read
// the answer, and when a trip counts as "hot". No page code here, so the
// Node tests can check every rule.
//
// This is the ONLY file in Refill Camp that talks to another website
// (tests/app-files.test.js allows this folder, and only api.open-meteo.com).
// It asks for ALL the towns below in one request, when the Plan tab opens
// (at most once every FRESH_HOURS), so picking a town is instant and the
// request says nothing about where the family is going. It sends only the
// towns' fixed map points. Never the phone's location, never a name.

export const API_URL = 'https://api.open-meteo.com/v1/forecast';

// Team choice: the same line as the plan's "Hot, over 30 °C" option.
export const HOT_LINE_C = 30;

// A day whose strongest gust is forecast at or above this many km/h gets a
// wind warning. 50 km/h is where force 7, "Near Gale", starts on the
// Beaufort scale (MeteoSwiss table, on the Sources screen): "Whole trees in
// motion, difficult to walk against the wind." The table is for the average
// wind; we use the same number for the day's strongest gust (our choice).
// The warning is advice only: it never changes litres, jugs or Normal / Hot.
export const WIND_LINE_KMH = 50;

// Where the last forecast is kept on this phone ("refillcamp.forecast").
// Not "feature.weather": app.js deletes that old name on every start.
export const SAVED_KEY = 'forecast';

// Open-Meteo's forecast goes up to 16 days ahead (today + 15 more days).
export const FORECAST_DAYS = 16;

// Where the family's last pick (town and first day) is kept ("refillcamp.forecastPick").
export const PICK_KEY = 'forecastPick';

// Team choice: a forecast younger than this is used as it is; an older one
// is fetched again when the Plan tab opens. Forecasts change a few times a day.
export const FRESH_HOURS = 3;

// Give up after 10 seconds: weak desert signal can hang for a long time.
export const TIMEOUT_MS = 10000;

// Fixed map points, rounded to 2 decimals (about 1 km). Where each one comes
// from is on the Sources screen (see `sources` in index.js).
// Camping places first, then towns. Places added on 13 Dec 2026, checked
// in GeoNames (through Open-Meteo's place search), except Tal
// Moreeb: Wikipedia, "Moreeb Dune", 22°58′46.8″N 53°47′10.4″E.
export const TOWNS = [
  { id: 'liwa', lat: 23.13, lon: 53.80 }, // Mezairaa, the main town of Liwa Oasis
  { id: 'tal-moreeb', lat: 22.98, lon: 53.79 }, // Moreeb Dune: the festival and its camps
  { id: 'hameem', lat: 22.96, lon: 54.30 }, // Hameem, east of Liwa, at the edge of the sands
  { id: 'madinat-zayed', lat: 23.65, lon: 53.65 },
  { id: 'ghayathi', lat: 23.84, lon: 52.81 },
  { id: 'mirfa', lat: 24.10, lon: 53.49 }, // Al Mirfa, on the coast
  { id: 'ruwais', lat: 24.11, lon: 52.73 },
  { id: 'jebel-dhanna', lat: 24.17, lon: 52.64 }, // beach camping by Jebel Dhanna
  { id: 'sila', lat: 24.08, lon: 51.76 }, // Sila, on the coast in the far west
  { id: 'delma', lat: 24.49, lon: 52.31 }, // Delma Island
  { id: 'al-dhafra', lat: 23.65, lon: 53.70 }, // the region's own map point
];

export function townById(id) {
  return TOWNS.find((town) => town.id === id) ?? null;
}

// The answer to "Where do you usually camp?" (src/trip.js CAMP_REGIONS),
// as a town to pick first. Only answers inside Al Dhafra have one.
export function townForRegion(region) {
  return { liwa: 'liwa', dhafra: 'al-dhafra' }[region] ?? null;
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

// The address we ask. Only the towns' map points and what we want back:
// the highest temperature and the strongest wind gust of each day, in UAE
// time, for the next 16 days.
// Takes one town or a list (Open-Meteo answers a list in the same order).
export function forecastUrl(towns = TOWNS) {
  const list = Array.isArray(towns) ? towns : [towns];
  const url = new URL(API_URL);
  url.searchParams.set('latitude', list.map((town) => String(town.lat)).join(','));
  url.searchParams.set('longitude', list.map((town) => String(town.lon)).join(','));
  url.searchParams.set('daily', 'temperature_2m_max,wind_gusts_10m_max');
  url.searchParams.set('timezone', 'Asia/Dubai');
  url.searchParams.set('forecast_days', String(FORECAST_DAYS));
  return url.href;
}

const asNumber = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);

// The strongest gust of each day in km/h, or all null when the answer has
// none we can trust (missing, wrong length, or not in km/h). A problem with
// the wind never throws away the temperatures.
function readGusts(json, length) {
  const gusts = json.daily?.wind_gusts_10m_max;
  if (!Array.isArray(gusts) || gusts.length !== length || json.daily_units?.wind_gusts_10m_max !== 'km/h') {
    return Array(length).fill(null);
  }
  return gusts.map(asNumber);
}

// Reads Open-Meteo's answer. Returns [{ date, maxC, gustKmh }] (null when
// Open-Meteo has no number for that day), or null if the answer looks wrong.
export function parseForecast(json) {
  const daily = json?.daily;
  const dates = daily?.time;
  const temps = daily?.temperature_2m_max;
  if (!Array.isArray(dates) || !Array.isArray(temps) || dates.length !== temps.length || dates.length === 0) return null;
  if (json.daily_units?.temperature_2m_max !== '°C') return null;
  const gusts = readGusts(json, dates.length);
  const days = [];
  for (let i = 0; i < dates.length; i += 1) {
    if (!isDay(dates[i])) return null;
    days.push({ date: dates[i], maxC: asNumber(temps[i]), gustKmh: gusts[i] });
  }
  return days;
}

// Reads the answer for a list of towns: { [town id]: days }, or null if
// any part looks wrong. One town gets one object back, more get a list.
export function parseForecasts(json, towns = TOWNS) {
  const answers = Array.isArray(json) ? json : [json];
  if (answers.length !== towns.length) return null;
  const byTown = {};
  for (let i = 0; i < towns.length; i += 1) {
    const days = parseForecast(answers[i]);
    if (!days) return null;
    byTown[towns[i].id] = days;
  }
  return byTown;
}

// The trip's own days, picked out of the 16-day forecast. A day the forecast
// does not reach yet gets maxC: null and gustKmh: null. So does the wind of
// a forecast saved by version 2.4.1, which had no gusts.
export function tripForecast(forecastDays, dates) {
  const byDate = new Map(forecastDays.map((day) => [day.date, day]));
  return dates.map((date) => {
    const day = byDate.get(date);
    return { date, maxC: day?.maxC ?? null, gustKmh: day?.gustKmh ?? null };
  });
}

// To be safe we add 1 degree to the forecast and round up (team choice).
// We compare that same whole number with the line, so what you see always
// matches the decision: Hot means 31 °C or more on screen.
export const SAFETY_C = 1;
export const roundC = (maxC) => Math.ceil(maxC + SAFETY_C);
export const isHot = (maxC, line = HOT_LINE_C) => maxC !== null && roundC(maxC) > line;

// Wind: whole km/h on screen, and the same whole number against the line,
// so "gusts up to 50 km/h" always comes with a warning.
export const roundKmh = (gustKmh) => Math.round(gustKmh);
export const isWindy = (gustKmh, line = WIND_LINE_KMH) => typeof gustKmh === 'number' && roundKmh(gustKmh) >= line;

// The wind warning: the trip days whose strongest gust is at or above the
// line, and the strongest of them (for "gusts up to 55 km/h"). Returns null
// when no known day reaches it (unknown days never warn). Advice only: it
// has nothing to do with chooseWeather.
export function windWarning(days, line = WIND_LINE_KMH) {
  const windy = days.filter((day) => isWindy(day.gustKmh, line));
  if (windy.length === 0) return null;
  const strongest = windy.reduce((x, y) => (y.gustKmh > x.gustKmh ? y : x));
  return { days: windy, strongest };
}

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

const numberOrNull = (x) => x === null || typeof x === 'number';
const isDays = (days) => Array.isArray(days) && days.length > 0
  && days.every((day) => isDay(day?.date) && numberOrNull(day.maxC) && (day.gustKmh === undefined || numberOrNull(day.gustKmh)));

// Is this a forecast we saved earlier (and not broken data)?
// Saved shape: { fetchedAt, towns: { [town id]: [{ date, maxC, gustKmh }] } }.
// Version 2.4.1 saved the same shape with no gustKmh: it is still shown (its
// wind is unknown, so no warning), and hasWind() says to fetch again.
// (Version 2.4.0 saved one town's trip days; that shape is refused, so the
// app simply fetches again.)
export function isSavedForecast(saved) {
  if (!saved || typeof saved.fetchedAt !== 'string' || Number.isNaN(Date.parse(saved.fetchedAt))) return false;
  const towns = saved.towns;
  if (!towns || typeof towns !== 'object' || Array.isArray(towns)) return false;
  const ids = Object.keys(towns);
  return ids.length > 0 && ids.every((id) => townById(id) !== null && isDays(towns[id]));
}

// Was it saved with every town in it? A forecast saved before places were
// added has fewer, so the Plan tab asks again (when there is signal).
export function hasAllTowns(saved) {
  return TOWNS.every((town) => Array.isArray(saved?.towns?.[town.id]));
}

// Was it saved with the wind in it? Every day read by this version has a
// gustKmh (a number, or null when Open-Meteo had none); version 2.4.1's
// days have no gustKmh at all. Without it, the Plan tab fetches again even
// if the forecast is young, so the wind warning can show.
export function hasWind(saved) {
  return Object.values(saved.towns).every((days) => days.every((day) => 'gustKmh' in day));
}

// Is it young enough to use without asking again?
export function isFresh(saved, now = new Date(), hours = FRESH_HOURS) {
  const age = now.getTime() - Date.parse(saved.fetchedAt);
  return age >= 0 && age < hours * 60 * 60 * 1000;
}

// Is this a pick we saved earlier? Shape: { town, start }.
export function isSavedPick(pick) {
  return Boolean(pick) && townById(pick.town) !== null && isDay(pick.start);
}

// Asks Open-Meteo for every town's 16-day forecast, in one request.
// Returns { ok: true, byTown } or { ok: false, problem }, where problem is
//   'offline'  no signal, no internet, or it took too long
//   'error'    Open-Meteo answered, but not with a forecast we can read
// It never throws, so the plan keeps working whatever happens.
// fetchFn and isOnline can be swapped for fakes in the tests.
export async function getForecasts(towns = TOWNS, {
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
      response = await fetchFn(forecastUrl(towns), {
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
    const byTown = parseForecasts(json, towns);
    return byTown ? { ok: true, byTown } : { ok: false, problem: 'error' };
  } finally {
    clearTimeout(timer);
  }
}
