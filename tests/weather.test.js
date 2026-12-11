// Checks on the weather feature: the address it asks, how it reads the
// answer, the hot/normal choice, what happens with no signal, where it saves,
// and that its words follow the Arabic rules (docs/arabic-glossary.md).
// The sample answer in tests/fixtures/ was saved from one real call to
// Open-Meteo on 8 Dec 2026 (Liwa, the exact address forecastUrl makes).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import weather from '../src/features/weather/index.js';
import en from '../src/features/weather/strings.en.js';
import ar from '../src/features/weather/strings.ar.js';
import { featureProblems } from '../src/ui/features.js';
import coreEn from '../src/lang/en.js';
import {
  API_URL, HOT_LINE_C, FORECAST_DAYS, SAVED_KEY, TOWNS, townById, dubaiToday, addDays, tripDates, dateProblem,
  forecastUrl, parseForecast, parseForecasts, tripForecast, chooseWeather, isHot, isSavedForecast, isFresh, isSavedPick,
  getForecasts, townForRegion, PICK_KEY, FRESH_HOURS,
} from '../src/features/weather/forecast.js';

const fixtureUrl = new URL('./fixtures/open-meteo-liwa-2026-12-08.json', import.meta.url);
const fixture = () => JSON.parse(readFileSync(fixtureUrl, 'utf8'));
const liwa = townById('liwa');

// --- the feature ------------------------------------------------------------------

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

test('the weather feature has the right shape and loads with no problems', () => {
  assert.equal(weather.id, 'weather');
  assert.deepEqual(featureProblems(weather), []);
  // A feature can't replace core words, so none of its keys may be a core key.
  assert.deepEqual(Object.keys(en).filter((key) => key in coreEn), []);
  assert.equal(weather.planWidgets.length, 1);
  assert.equal(weather.screens, undefined, 'a box on the Plan tab, not a screen');
});

test('it saves under "forecast", a name app.js does not delete on start', () => {
  assert.equal(SAVED_KEY, 'forecast');
  // app.js removes old names on every start: for (const old of [...]) keys.remove(old);
  const list = /for \(const old of \[([^\]]*)\]\)\s*keys\.remove/.exec(read('../app.js'));
  assert.ok(list, 'the clean-up list in app.js was not found');
  const removed = [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(removed.includes('feature.weather'), 'the old name is still cleaned up');
  assert.ok(!removed.includes(SAVED_KEY), `"${SAVED_KEY}" would be deleted on every start`);
});

test('the box is safe inside the plan form: no submit buttons, no form names', () => {
  const code = withoutComments(read('../src/features/weather/index.js'));
  assert.doesNotMatch(code, /'submit'/, 'a submit button would save the plan');
  assert.doesNotMatch(code, /\bname:/, 'a named box would be read as part of the plan');
  assert.match(code, /keydown: noEnter/, 'Enter in a box must not send the plan');
  assert.match(code, /stopPropagation/, 'the box\'s own changes stay out of the plan form');
  // Ids the plan's weather choice already uses.
  assert.doesNotMatch(code, /'weather-(normal|hot|error)'/);
  // Example mode never asks the website.
  assert.match(code, /lastCtx\.isDemo\) return;/);
});

test('every weather word the box uses exists', () => {
  const code = withoutComments(read('../src/features/weather/index.js'));
  const used = [...code.matchAll(/t\('(weather\.[\w.-]+)'/g)].map((m) => m[1]);
  assert.ok(used.length > 10);
  for (const key of used) assert.ok(key in en, `missing ${key}`);
  for (const kind of ['Hot', 'Normal', 'Partial']) {
    for (const when of ['picked', 'last', 'kept']) {
      const key = `weather.${when}${kind}`;
      if (when === 'kept' && kind !== 'Partial') continue;
      if (when === 'picked' && kind === 'Partial') continue;
      assert.ok(key in en, `missing ${key}`);
    }
  }
});

test('the Arabic draft has the same words (keys and {placeholders}) as the English', () => {
  const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  for (const key of Object.keys(en)) assert.equal(holes(ar[key]), holes(en[key]), key);
  assert.match(readFileSync(new URL('../src/features/weather/strings.ar.js', import.meta.url), 'utf8'), /^\/\/ DRAFT FOR REVIEW/);
});

test('the Arabic follows the glossary: quotes, a no-break space before units, only allowed English', () => {
  for (const [key, text] of Object.entries(ar)) {
    assert.doesNotMatch(text, /"/, `${key}: quotes in Arabic are « »`);
    assert.doesNotMatch(text, /(\d|\})[ \t](لتر|درهم|مل|درجة|كم|°م)(?=[\s.,،)]|$)/, `${key}: use \\u00A0 before the unit`);
    const latin = text.replace(/\{\w+\}|Open-Meteo(\.com)?|CC BY 4\.0/g, '').match(/[A-Za-z]+/g);
    assert.equal(latin, null, `${key} has English: ${latin?.join(' ')}`);
  }
  assert.equal(ar['weather.degrees'], '{n}\u00A0°م');
});

// --- the address -------------------------------------------------------------------

test('the forecast address sends only the town\'s map point, no personal data', () => {
  const url = new URL(forecastUrl(liwa));
  assert.equal(`${url.origin}${url.pathname}`, API_URL);
  assert.equal(url.hostname, 'api.open-meteo.com');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    latitude: '23.13',
    longitude: '53.8',
    daily: 'temperature_2m_max',
    timezone: 'Asia/Dubai',
    forecast_days: String(FORECAST_DAYS),
  });
  // The sample answer was saved from exactly this address.
  assert.equal(forecastUrl(liwa), 'https://api.open-meteo.com/v1/forecast?latitude=23.13&longitude=53.8&daily=temperature_2m_max&timezone=Asia%2FDubai&forecast_days=16');
});

test('every town has a fixed map point in Al Dhafra (2 decimals), words and a source row', () => {
  assert.deepEqual(TOWNS.map((town) => town.id), ['liwa', 'madinat-zayed', 'ruwais', 'mirfa', 'sila', 'al-dhafra']);
  for (const town of TOWNS) {
    for (const value of [town.lat, town.lon]) assert.equal(Math.round(value * 100) / 100, value, `${town.id} is rounded to 2 decimals`);
    assert.ok(town.lat > 22.5 && town.lat < 24.5 && town.lon > 51.5 && town.lon < 55, `${town.id} is in Al Dhafra`);
    for (const key of [`weather.town.${town.id}`, `weather.townHint.${town.id}`, `weather.src.${town.id}.label`, `weather.src.${town.id}.note`]) {
      assert.ok(key in en, `missing ${key}`);
    }
    // The Sources screen shows the same numbers the app sends.
    const shown = `${town.lat.toFixed(2)}° N, ${town.lon.toFixed(2)}° E`;
    assert.equal(en[`weather.src.${town.id}.value`], shown);
    // Arabic says north and east in words (شمالًا، شرقًا), with the same numbers.
    assert.equal(ar[`weather.src.${town.id}.value`], `${town.lat.toFixed(2)}° شمالًا، ${town.lon.toFixed(2)}° شرقًا`);
    const row = weather.sources.find((r) => r.labelKey === `weather.src.${town.id}.label`);
    assert.ok(row, `no source row for ${town.id}`);
    assert.match(row.url, /^https:\/\/(en\.wikipedia\.org|www\.geonames\.org|www\.openstreetmap\.org)\//);
    assert.equal(row.basis, 'source');
  }
});

test('the hot-day line and the 16-day range have source rows', () => {
  const hot = weather.sources.find((r) => r.labelKey === 'weather.src.hotLine.label');
  assert.equal(hot.value, HOT_LINE_C);
  assert.equal(HOT_LINE_C, 30);
  assert.equal(hot.basis, 'team choice');
  const om = weather.sources.find((r) => r.labelKey === 'weather.src.openMeteo.label');
  assert.equal(om.value, FORECAST_DAYS);
  assert.match(om.url, /^https:\/\/open-meteo\.com\//);
});

// --- dates -------------------------------------------------------------------------

test('dates: today in the UAE, adding days, and the trip\'s dates', () => {
  // The UAE is UTC+4: 20:00 UTC on 8 Dec is already midnight on 9 Dec.
  assert.equal(dubaiToday(new Date('2026-12-08T19:59:00Z')), '2026-12-08');
  assert.equal(dubaiToday(new Date('2026-12-08T20:00:00Z')), '2026-12-09');
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.deepEqual(tripDates('2026-12-31', 2), ['2026-12-31', '2027-01-01']);
  assert.deepEqual(tripDates('2026-12-11', 1), ['2026-12-11']);
});

test('we only ask for dates the forecast can reach', () => {
  const today = '2026-12-08';
  assert.equal(dateProblem('', today), 'noDate');
  assert.equal(dateProblem(null, today), 'noDate');
  assert.equal(dateProblem('2026-12-07', today), 'past');
  assert.equal(dateProblem('2026-12-08', today), null);
  assert.equal(dateProblem('2026-12-23', today), null); // today + 15: the last forecast day
  assert.equal(dateProblem('2026-12-24', today), 'tooFar');
  assert.equal(dateProblem('2027-03-01', today), 'tooFar');
});

// --- reading the answer --------------------------------------------------------------

test('reads the saved real answer: 16 days of highest temperatures', () => {
  const days = parseForecast(fixture());
  assert.equal(days.length, 16);
  assert.deepEqual(days[0], { date: '2026-12-08', maxC: 32 });
  assert.deepEqual(days[15], { date: '2026-12-23', maxC: 28.2 });
  assert.ok(days.every((day) => typeof day.maxC === 'number'));
});

test('an answer that looks wrong is refused, and a missing number is kept as "no forecast"', () => {
  for (const bad of [null, {}, { daily: {} }, 'text']) assert.equal(parseForecast(bad), null);
  const short = fixture();
  short.daily.temperature_2m_max.pop();
  assert.equal(parseForecast(short), null, 'dates and temperatures must line up');
  const fahrenheit = fixture();
  fahrenheit.daily_units.temperature_2m_max = '°F';
  assert.equal(parseForecast(fahrenheit), null, 'we only read °C');
  const badDate = fixture();
  badDate.daily.time[0] = 'Tuesday';
  assert.equal(parseForecast(badDate), null);
  const gap = fixture();
  gap.daily.temperature_2m_max[3] = null;
  assert.equal(parseForecast(gap)[3].maxC, null);
});

// --- hot or normal -------------------------------------------------------------------

test('a trip with a day over 30 °C is hot; otherwise normal', () => {
  const days = parseForecast(fixture());
  // 11-13 Dec: 23.1, 23.8, 25.2 °C
  const cool = chooseWeather(tripForecast(days, tripDates('2026-12-11', 3)));
  assert.equal(cool.weather, 'normal');
  assert.deepEqual(cool.day, { date: '2026-12-13', maxC: 25.2 }, 'the hottest day is named');
  // 9-11 Dec: 31.3 °C on the first day
  const warm = chooseWeather(tripForecast(days, tripDates('2026-12-09', 3)));
  assert.equal(warm.weather, 'hot');
  assert.deepEqual(warm.day, { date: '2026-12-09', maxC: 31.3 }, 'the hottest day is named');
  // 8-9 Dec: 32 then 31.3 °C, so "up to 32 °C"
  assert.deepEqual(chooseWeather(tripForecast(days, tripDates('2026-12-08', 2))).day, { date: '2026-12-08', maxC: 32 });
});

test('we round to whole degrees first, so the decision matches the number shown', () => {
  assert.equal(HOT_LINE_C, 30, 'the plan\'s "Hot, over 30 °C" line');
  assert.equal(isHot(31), true);
  assert.equal(isHot(30.5), true, 'shown as 31 °C, over the line');
  assert.equal(isHot(30), false, '30 °C is not over 30 °C');
  assert.equal(isHot(30.4), false, 'shown as 30 °C');
  assert.equal(isHot(29.6), false, 'shown as 30 °C');
  assert.equal(isHot(null), false);
  // The real answer has 29.6 °C on 17 Dec: shown as 30 °C, so not hot.
  const days = parseForecast(fixture());
  assert.equal(chooseWeather(tripForecast(days, ['2026-12-17'])).weather, 'normal');
});

test('the choice is a plain function of the days: hot, normal, or leave it (null)', () => {
  const day = (date, maxC) => ({ date, maxC });
  assert.equal(chooseWeather([day('2026-12-12', 25), day('2026-12-13', 33)]).weather, 'hot');
  assert.equal(chooseWeather([day('2026-12-12', 25), day('2026-12-13', 28)]).weather, 'normal');
  assert.equal(chooseWeather([day('2026-12-12', 25), day('2026-12-13', null)]).weather, null, 'a missing day might be hot');
  assert.equal(chooseWeather([day('2026-12-12', 33), day('2026-12-13', null)]).weather, 'hot', 'one known hot day is enough');
  assert.equal(chooseWeather([day('2026-12-12', 31), day('2026-12-13', 35)]).day.maxC, 35, '"up to" names the hottest day');
  assert.equal(chooseWeather([day('2026-12-12', null)]), null);
  assert.equal(chooseWeather([]), null);
});

test('days past the end of the forecast have no number, and are not guessed', () => {
  const days = parseForecast(fixture());
  const trip = tripForecast(days, tripDates('2026-12-22', 4));
  assert.deepEqual(trip.map((d) => d.maxC), [25.7, 28.2, null, null]);
  assert.equal(chooseWeather(trip).weather, null, 'cool so far, but two days unknown: leave the choice alone');
  assert.deepEqual(chooseWeather(trip).day, { date: '2026-12-23', maxC: 28.2 });
  assert.equal(chooseWeather(tripForecast(days, tripDates('2027-01-05', 2))), null, 'nothing known: no choice');
});

test('only a good saved forecast is shown again', () => {
  const days = [{ date: '2026-12-11', maxC: 23.1 }, { date: '2026-12-12', maxC: null }];
  const good = { fetchedAt: '2026-12-08T19:30:21.000Z', towns: { liwa: days, sila: days } };
  assert.equal(isSavedForecast(good), true);
  assert.equal(isSavedForecast(null), false);
  assert.equal(isSavedForecast({ ...good, towns: { paris: days } }), false);
  assert.equal(isSavedForecast({ ...good, towns: {} }), false);
  assert.equal(isSavedForecast({ ...good, fetchedAt: 'yesterday' }), false);
  assert.equal(isSavedForecast({ ...good, towns: { liwa: [] } }), false);
  assert.equal(isSavedForecast({ ...good, towns: { liwa: [{ date: '2026-12-11', maxC: 'hot' }] } }), false);
  // Version 2.4.0 saved one town's trip days: refused, so the app fetches again.
  assert.equal(isSavedForecast({ town: 'liwa', start: '2026-12-11', fetchedAt: good.fetchedAt, days }), false);
});

test('a saved forecast is used for a few hours, then fetched again', () => {
  const saved = { fetchedAt: '2026-12-11T10:00:00.000Z' };
  assert.equal(FRESH_HOURS, 3);
  assert.equal(isFresh(saved, new Date('2026-12-11T12:59:00.000Z')), true);
  assert.equal(isFresh(saved, new Date('2026-12-11T13:00:00.000Z')), false);
  assert.equal(isFresh(saved, new Date('2026-12-11T09:00:00.000Z')), false, 'a time in the future (wrong clock) is not fresh');
});

test('the family\'s pick is kept under its own name, and checked when read back', () => {
  assert.equal(PICK_KEY, 'forecastPick');
  const removed = read('../app.js').match(/for \(const old of \[([^\]]*)\]\)/)?.[1] ?? '';
  assert.ok(!removed.includes(`'${PICK_KEY}'`));
  assert.equal(isSavedPick({ town: 'sila', start: '2026-12-20' }), true);
  assert.equal(isSavedPick({ town: 'paris', start: '2026-12-20' }), false);
  assert.equal(isSavedPick({ town: 'liwa', start: 'soon' }), false);
  assert.equal(isSavedPick(null), false);
});

test('the town starts from "Where do you usually camp?" only inside Al Dhafra', () => {
  assert.equal(townForRegion('liwa'), 'liwa');
  assert.equal(townForRegion('dhafra'), 'al-dhafra');
  assert.equal(townForRegion('other-emirate'), null);
  assert.equal(townForRegion('none'), null);
  assert.equal(townForRegion(undefined), null);
});

test('one request asks for every town, in order, and the answer is read town by town', () => {
  const url = new URL(forecastUrl());
  assert.equal(url.searchParams.get('latitude'), TOWNS.map((town) => String(town.lat)).join(','));
  assert.equal(url.searchParams.get('longitude'), TOWNS.map((town) => String(town.lon)).join(','));
  assert.deepEqual([...url.searchParams.keys()].sort(), ['daily', 'forecast_days', 'latitude', 'longitude', 'timezone']);
  const one = fixture();
  const byTown = parseForecasts(TOWNS.map(() => one));
  assert.deepEqual(Object.keys(byTown), TOWNS.map((town) => town.id));
  assert.equal(byTown.sila.length, 16);
  assert.equal(parseForecasts([one, one]), null, 'too few answers');
  assert.equal(parseForecasts([...TOWNS.slice(1).map(() => one), { daily: {} }]), null, 'one broken answer');
});

// --- asking Open-Meteo (with a pretend network) ----------------------------------------

const answer = (body, { ok = true, status = 200 } = {}) => ({ ok, status, json: async () => body });

test('a good answer gives the 16 days, and the request sends no cookies and no page link', async () => {
  const calls = [];
  const fetchFn = async (url, options) => {
    calls.push({ url, options });
    return answer(fixture());
  };
  const result = await getForecasts([liwa], { fetchFn, isOnline: () => true });
  assert.equal(result.ok, true);
  assert.equal(result.byTown.liwa.length, 16);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, forecastUrl(liwa));
  assert.equal(calls[0].options.credentials, 'omit');
  assert.equal(calls[0].options.referrerPolicy, 'no-referrer');
});

test('with no signal, it does not even try, and says "offline"', async () => {
  let called = false;
  const result = await getForecasts([liwa], { fetchFn: async () => { called = true; }, isOnline: () => false });
  assert.deepEqual(result, { ok: false, problem: 'offline' });
  assert.equal(called, false);
});

test('a failed connection or a very slow answer says "offline"', async () => {
  const broken = await getForecasts([liwa], { fetchFn: async () => { throw new TypeError('Failed to fetch'); }, isOnline: () => true });
  assert.deepEqual(broken, { ok: false, problem: 'offline' });
  // A pretend network that never answers until it is told to stop.
  const hangs = (url, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
  });
  const slow = await getForecasts([liwa], { fetchFn: hangs, isOnline: () => true, timeoutMs: 20 });
  assert.deepEqual(slow, { ok: false, problem: 'offline' });
});

test('an error answer or a strange answer says "error", and never crashes', async () => {
  const outOfRange = { error: true, reason: "Parameter 'start_date' is out of allowed range from 2026-09-06 to 2026-12-23" };
  const cases = [
    async () => answer(outOfRange, { ok: false, status: 400 }),
    async () => answer({}, { ok: false, status: 500 }),
    async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('not JSON'); } }),
    async () => answer({ daily: { time: ['2026-12-08'], temperature_2m_max: ['hot'] } }),
  ];
  for (const fetchFn of cases) {
    assert.deepEqual(await getForecasts([liwa], { fetchFn, isOnline: () => true }), { ok: false, problem: 'error' });
  }
});
