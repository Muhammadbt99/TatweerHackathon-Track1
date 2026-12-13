// Weather for days too far ahead for the normal forecast.
//
// The normal forecast only reaches FORECAST_DAYS ahead. For a later trip:
//   1. The long-range model: Open-Meteo's seasonal forecast (ECMWF, 50 runs
//      of a big weather model, about 7 months ahead). We average the runs for
//      each day: the high and the strongest gust.
//   2. If the model can't say (too far, or no answer): past years. The same
//      days in each of the last HISTORY_YEARS years, averaged.
// Neither is a real forecast: the box always says so. Only the picked town's
// fixed map point is sent, never the phone's location, like the forecast.

import { addDays } from './forecast.js';

export const SEASONAL_URL = 'https://seasonal-api.open-meteo.com/v1/seasonal';
export const HISTORY_URL = 'https://archive-api.open-meteo.com/v1/archive';

// Team choice: a trip can start at most this many days ahead (about 2 months).
export const MAX_AHEAD_DAYS = 60;

// Team choice: 5 years smooths out one odd year and is still recent.
export const HISTORY_YEARS = 5;
// A day needs at least this many past years with a number.
export const MIN_YEARS = 3;
// A day from the model needs at least this many runs with a number.
export const MIN_RUNS = 10;

const TIMEOUT_MS = 12000;

// --- addresses --------------------------------------------------------------------

// "2026-12-28" -> "2021-12-28" (n years back). 29 February becomes the 28th.
export function yearsBack(day, n) {
  const [y, m, d] = day.split('-');
  const md = m === '02' && d === '29' ? '02-28' : `${m}-${d}`;
  return `${Number(y) - n}-${md}`;
}

function townUrl(base, town) {
  const url = new URL(base);
  url.searchParams.set('latitude', String(town.lat));
  url.searchParams.set('longitude', String(town.lon));
  url.searchParams.set('timezone', 'Asia/Dubai');
  return url;
}

export function seasonalUrl(town, dates) {
  const url = townUrl(SEASONAL_URL, town);
  url.searchParams.set('daily', 'temperature_2m_max,wind_gusts_10m_max');
  url.searchParams.set('start_date', dates[0]);
  url.searchParams.set('end_date', dates[dates.length - 1]);
  return url.href;
}

// One request for the whole span: the trip's first day HISTORY_YEARS years
// ago to its last day one year ago. We then keep only the trip's days.
export function historyUrl(town, dates) {
  const url = townUrl(HISTORY_URL, town);
  url.searchParams.set('daily', 'temperature_2m_max');
  url.searchParams.set('start_date', yearsBack(dates[0], HISTORY_YEARS));
  url.searchParams.set('end_date', yearsBack(dates[dates.length - 1], 1));
  return url.href;
}

// --- reading the answers ------------------------------------------------------------

const asNumber = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const average = (values) => Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
// The value below which a share p (0 to 1) of the numbers fall (nearest rank).
export function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))];
}
const monthDay = (day) => (day.slice(5) === '02-29' ? '02-28' : day.slice(5));

// The model's answer -> [{ date, maxC, lowC, highC, gustKmh }] for the trip's
// days: the average of the runs (members), and the range most runs agree on
// (from the 10th to the 90th percentile, so one odd run doesn't stretch it).
// null when it is not an answer we can read.
export function modelDays(answer, dates) {
  const daily = answer?.daily;
  const time = daily?.time;
  if (!Array.isArray(time)) return null;
  const runs = (name) => Object.keys(daily).filter((key) => key.startsWith(`${name}_member`) && Array.isArray(daily[key]));
  const tempRuns = runs('temperature_2m_max');
  const gustRuns = runs('wind_gusts_10m_max');
  if (tempRuns.length < MIN_RUNS) return null;
  if (daily.wind_gusts_10m_max && answer?.daily_units?.wind_gusts_10m_max && answer.daily_units.wind_gusts_10m_max !== 'km/h') return null;
  return dates.map((date) => {
    const i = time.indexOf(date);
    const at = (keys) => (i < 0 ? [] : keys.map((key) => asNumber(daily[key][i])).filter((x) => x !== null));
    const temps = at(tempRuns);
    const gusts = at(gustRuns);
    const enough = temps.length >= MIN_RUNS;
    return {
      date,
      maxC: enough ? average(temps) : null,
      lowC: enough ? percentile(temps, 0.1) : null,
      highC: enough ? percentile(temps, 0.9) : null,
      gustKmh: gusts.length >= MIN_RUNS ? average(gusts) : null,
    };
  });
}

// Past years' answer -> [{ date, maxC, lowC, highC, gustKmh: null }]: the
// average high of that calendar day and the coolest and hottest year, or
// null with fewer than MIN_YEARS years.
export function pastDays(answer, dates) {
  const time = answer?.daily?.time;
  const temps = answer?.daily?.temperature_2m_max;
  if (!Array.isArray(time) || !Array.isArray(temps) || time.length !== temps.length) return null;
  if (answer?.daily_units?.temperature_2m_max && answer.daily_units.temperature_2m_max !== '°C') return null;
  const byDay = new Map();
  time.forEach((day, i) => {
    const value = asNumber(temps[i]);
    if (typeof day !== 'string' || value === null) return;
    byDay.set(monthDay(day), [...(byDay.get(monthDay(day)) ?? []), value]);
  });
  return dates.map((date) => {
    const values = byDay.get(monthDay(date)) ?? [];
    const enough = values.length >= MIN_YEARS;
    return {
      date,
      maxC: enough ? average(values) : null,
      lowC: enough ? Math.min(...values) : null,
      highC: enough ? Math.max(...values) : null,
      gustKmh: null,
    };
  });
}

// The trip's days, from its first day and length.
export const tripDays = (start, days) => Array.from({ length: days }, (_, i) => addDays(start, i));

// --- asking ---------------------------------------------------------------------------

async function getJson(url, { fetchFn, timeoutMs }) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), timeoutMs);
  try {
    let response;
    try {
      // No cookies, no link back to our page (like the forecast).
      response = await fetchFn(url, { signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
    } catch {
      return { problem: 'offline' };
    }
    if (!response.ok) return { problem: 'error' };
    try {
      return { json: await response.json() };
    } catch {
      return { problem: stop.signal.aborted ? 'offline' : 'error' };
    }
  } finally {
    clearTimeout(timer);
  }
}

const complete = (days) => Boolean(days) && days.every((day) => day.maxC !== null);

// { ok: true, days, kind: 'model' | 'past' } or { ok: false, problem: 'offline' | 'error' }.
export async function getLongRange(town, dates, {
  fetchFn = globalThis.fetch,
  isOnline = () => globalThis.navigator?.onLine !== false,
  timeoutMs = TIMEOUT_MS,
} = {}) {
  if (!isOnline()) return { ok: false, problem: 'offline' };
  const options = { fetchFn, timeoutMs };
  const model = await getJson(seasonalUrl(town, dates), options);
  const fromModel = model.json ? modelDays(model.json, dates) : null;
  if (complete(fromModel)) return { ok: true, days: fromModel, kind: 'model' };
  if (model.problem === 'offline') return { ok: false, problem: 'offline' };
  const past = await getJson(historyUrl(town, dates), options);
  const fromPast = past.json ? pastDays(past.json, dates) : null;
  if (fromPast && fromPast.some((day) => day.maxC !== null)) return { ok: true, days: fromPast, kind: 'past' };
  return { ok: false, problem: past.problem ?? 'error' };
}

// --- kept on the phone, for offline -----------------------------------------------
// Each estimate the family has seen is saved under "town|first day|days", so
// it still shows with no signal. Only the newest few are kept.
export const USUAL_KEY = 'forecastUsual';
export const USUAL_KEEP = 12; // team choice: enough for a family's trips, still tiny
export const USUAL_FRESH_HOURS = 24; // team choice: the model only changes every few days

const isUsualEntry = (entry) => Boolean(entry) && Array.isArray(entry.days) && entry.days.length > 0
  && (entry.kind === 'model' || entry.kind === 'past') && typeof entry.savedAt === 'string';

// The saved estimate for this key, or null.
export function savedUsual(saved, key) {
  const entry = saved && typeof saved === 'object' ? saved[key] : null;
  return isUsualEntry(entry) ? entry : null;
}

// The saved list with this estimate added, keeping only the newest USUAL_KEEP.
export function rememberUsual(saved, key, { days, kind }, now = new Date()) {
  const all = { ...(saved && typeof saved === 'object' ? saved : {}), [key]: { days, kind, savedAt: now.toISOString() } };
  const newest = Object.entries(all).filter(([, entry]) => isUsualEntry(entry))
    .sort(([, a], [, b]) => b.savedAt.localeCompare(a.savedAt)).slice(0, USUAL_KEEP);
  return Object.fromEntries(newest);
}

// Young enough to show without asking again (with signal).
export function usualIsFresh(entry, now = new Date()) {
  const age = now.getTime() - Date.parse(entry.savedAt);
  return age >= 0 && age < USUAL_FRESH_HOURS * 60 * 60 * 1000;
}
