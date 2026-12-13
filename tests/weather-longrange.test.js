// Weather for trips too far ahead for a forecast: the long-range model, then past years.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MAX_AHEAD_DAYS, yearsBack, seasonalUrl, historyUrl, modelDays, pastDays, tripDays, getLongRange, HISTORY_YEARS, MIN_RUNS,
} from '../src/features/weather/history.js';

const town = { id: 'liwa', lat: 23.14, lon: 53.79 };
const dates = ['2027-01-20', '2027-01-21'];

// A pretend model answer: `runs` runs, each run's high = base + run number / 10.
function model(runs, { base = 24, gust = 30, time = dates } = {}) {
  const daily = { time, temperature_2m_max: time.map(() => 99) };
  for (let r = 1; r <= runs; r++) {
    const id = String(r).padStart(2, '0');
    daily[`temperature_2m_max_member${id}`] = time.map(() => base + r / 10);
    daily[`wind_gusts_10m_max_member${id}`] = time.map(() => gust);
  }
  return { daily, daily_units: { wind_gusts_10m_max: 'km/h' } };
}

const answer = (json, ok = true) => ({ ok, json: async () => json });

describe('addresses', () => {
  test('years back, with 29 February becoming the 28th', () => {
    assert.equal(yearsBack('2027-01-20', 5), '2022-01-20');
    assert.equal(yearsBack('2028-02-29', 1), '2027-02-28');
  });
  test('only the town map point and the trip days are sent', () => {
    const s = new URL(seasonalUrl(town, dates));
    assert.equal(s.host, 'seasonal-api.open-meteo.com');
    assert.equal(s.searchParams.get('start_date'), '2027-01-20');
    assert.equal(s.searchParams.get('end_date'), '2027-01-21');
    assert.equal(s.searchParams.get('latitude'), '23.14');
    const p = new URL(historyUrl(town, dates));
    assert.equal(p.host, 'archive-api.open-meteo.com');
    assert.equal(p.searchParams.get('start_date'), `${2027 - HISTORY_YEARS}-01-20`);
    assert.equal(p.searchParams.get('end_date'), '2026-01-21');
  });
  test('trip days', () => assert.deepEqual(tripDays('2026-12-31', 2), ['2026-12-31', '2027-01-01']));
});

describe('reading the answers', () => {
  test('the model: the average of the runs (not the control field), high and gust', () => {
    const days = modelDays(model(20), dates);
    assert.equal(days[0].maxC, 25.1); // 24 + (1..20)/10 averaged = 24 + 1.05, one decimal
    assert.equal(days[0].gustKmh, 30);
    // Runs are 24.1 .. 26.0: the range most runs agree on (10th to 90th percentile).
    assert.equal(days[0].lowC, 24.3);
    assert.equal(days[0].highC, 25.8);
  });
  test('the model needs enough runs', () => {
    assert.equal(modelDays(model(MIN_RUNS - 1), dates), null);
    const short = modelDays(model(20, { time: ['2027-01-20'] }), dates);
    assert.equal(short[1].maxC, null, 'a day the model does not have');
  });
  test('past years: average of the same calendar day, at least 3 years', () => {
    const time = ['2022-01-20', '2023-01-20', '2024-01-20', '2022-01-21', '2023-01-21'];
    const days = pastDays({ daily: { time, temperature_2m_max: [20, 22, 24, 30, 30] } }, dates);
    assert.equal(days[0].maxC, 22);
    assert.deepEqual([days[0].lowC, days[0].highC], [20, 24], 'coolest and hottest year');
    assert.equal(days[1].maxC, null, 'only 2 years');
    assert.equal(pastDays({ daily: {} }, dates), null);
  });
});

describe('asking', () => {
  test('uses the model when it covers every day', async () => {
    const asked = [];
    const result = await getLongRange(town, dates, { fetchFn: async (url) => { asked.push(new URL(url).host); return answer(model(50)); }, isOnline: () => true });
    assert.equal(result.kind, 'model');
    assert.deepEqual(asked, ['seasonal-api.open-meteo.com']);
  });
  test('falls back to past years when the model says no (too far ahead)', async () => {
    const past = { daily: { time: ['2022-01-20', '2023-01-20', '2024-01-20', '2022-01-21', '2023-01-21', '2024-01-21'], temperature_2m_max: [20, 21, 22, 23, 24, 25] } };
    const result = await getLongRange(town, dates, {
      fetchFn: async (url) => (url.includes('seasonal') ? answer({ error: true }, false) : answer(past)),
      isOnline: () => true,
    });
    assert.equal(result.kind, 'past');
    assert.deepEqual(result.days.map((d) => d.maxC), [21, 24]);
  });
  test('no signal: says so and asks nothing', async () => {
    let asked = 0;
    const result = await getLongRange(town, dates, { fetchFn: async () => { asked++; }, isOnline: () => false });
    assert.deepEqual(result, { ok: false, problem: 'offline' });
    assert.equal(asked, 0);
  });
  test('a broken network gives "offline", never a crash', async () => {
    const result = await getLongRange(town, dates, { fetchFn: async () => { throw new Error('down'); }, isOnline: () => true });
    assert.deepEqual(result, { ok: false, problem: 'offline' });
  });
});

test('trips can start at most about 2 months ahead (the date box says so too)', () => {
  assert.equal(MAX_AHEAD_DAYS, 60);
  const code = readFileSync(new URL('../src/features/weather/index.js', import.meta.url), 'utf8');
  assert.match(code, /max: addDays\(today, MAX_AHEAD_DAYS\)/);
  assert.match(code, /problem: 'tooFarAhead'/);
});

test('a far-off trip says when to come back for a real forecast', () => {
  const code = readFileSync(new URL('../src/features/weather/index.js', import.meta.url), 'utf8');
  assert.match(code, /t\('weather\.comeBack', \{ date: formatDate\(addDays\(days\[0\]\.date, -\(FORECAST_DAYS - 1\)\)\) \}\)/);
});
