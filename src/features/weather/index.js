// FEATURE: Live weather plan (a box under the water plan).
//
// The family picks where they camp and the first day of the trip, then
// presses "Check the forecast". Only then the app asks Open-Meteo.com for
// that town's forecast (see forecast.js, the only file that goes online).
// If any trip day reaches 30 °C, the plan's weather is set to "Hot day";
// otherwise to "Normal winter day". The family can still change it by hand.
//
// The forecast is saved in this feature's own storage box, so it still
// shows with no signal at camp, with the date it was checked.
//
// Why the box keeps its choices in `view` (below): the plan screen draws
// this box again every time a plan number changes, so anything kept only
// on the page would be lost.

import { h, svg } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { card, button, note, setButtonLabel } from '../../ui/components.js';
import { t, plural, formatNumber, formatDate, languageInfo } from '../../strings.js';
import {
  TOWNS, HOT_LINE_C, FORECAST_DAYS, townById, dubaiToday, addDays, tripDates, dateProblem,
  getForecast, tripForecast, chooseWeather, isHot, roundC, isSavedForecast,
} from './forecast.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

const ID = 'weather';
const CHECKED = '2026-12-08';

// What the box remembers between redraws.
const view = {
  town: null, // the picked town's id
  start: null, // the picked first day, like "2026-12-11"
  busy: false, // waiting for Open-Meteo
  problem: null, // why there is no new forecast: see forecast.js and strings
  unsaved: null, // a new forecast that could not be saved (phone full)
  focusAnswer: false, // move the keyboard focus to the answer after a redraw
};
let lastCtx = null; // the newest ctx from the plan screen
let box = null; // this box on the page now

// --- small helpers for words and dates ------------------------------------------

const degrees = (maxC) => t('weather.degrees', { n: formatNumber(roundC(maxC), 0) });

// "2026-12-11" as "Fri" and "11 Dec", in the chosen language.
function dayPart(day, options) {
  const [y, m, d] = day.split('-').map(Number);
  return new Intl.DateTimeFormat(languageInfo().locale, { ...options, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}
const weekday = (day) => dayPart(day, { weekday: 'short' });
const dayMonth = (day) => dayPart(day, { day: 'numeric', month: 'short' });
const dayName = (day) => dayPart(day, { weekday: 'long', day: 'numeric', month: 'short' });

function datesText(from, to) {
  return from === to ? formatDate(from) : t('weather.dates', { from: formatDate(from), to: formatDate(to) });
}

// When it was checked, in UAE time (the trip is in the UAE).
function checkedText(fetchedAt) {
  const when = new Date(fetchedAt);
  const time = new Intl.DateTimeFormat(languageInfo().locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' }).format(when);
  return t('weather.checkedOn', { date: formatDate(dubaiToday(when)), time });
}

function savedForecast(ctx) {
  const saved = ctx.featureStorage(ID).get(null);
  return isSavedForecast(saved) ? saved : view.unsaved;
}

// --- the drawing --------------------------------------------------------------

// A little sun for each day. A hot day gets a bigger sun with more rays; a
// day with no forecast yet gets a dashed outline. (The words say the same.)
function sunArt(kind) {
  const rays = { sun: 8, hot: 12, unknown: 0 }[kind];
  const [inner, outer, r] = kind === 'hot' ? [12, 18, 8.5] : [11, 15.5, 7];
  const lines = Array.from({ length: rays }, (_, i) => {
    const a = (i / rays) * 2 * Math.PI;
    const p = (len) => (20 + len * Math.cos(a)).toFixed(1);
    const q = (len) => (20 + len * Math.sin(a)).toFixed(1);
    return svg('line', { x1: p(inner), y1: q(inner), x2: p(outer), y2: q(outer) });
  });
  return svg('svg', { class: ['weather-sun', `weather-sun-${kind}`], viewBox: '0 0 40 40', 'aria-hidden': 'true', focusable: 'false' },
    svg('g', { class: 'weather-rays' }, lines),
    svg('circle', { class: 'weather-disc', cx: 20, cy: 20, r }));
}

// One day in the strip: day name, date, sun, highest temperature.
function dayTile(day) {
  const known = day.maxC !== null;
  const hot = isHot(day.maxC);
  return h('li', { class: ['weather-day', hot && 'is-hot', !known && 'is-unknown'] },
    h('span', { class: 'weather-dayname' }, weekday(day.date)),
    h('span', { class: 'weather-date' }, dayMonth(day.date)),
    sunArt(known ? (hot ? 'hot' : 'sun') : 'unknown'),
    h('span', { class: 'weather-temp' }, known ? degrees(day.maxC) : t('weather.notYet')),
    hot && h('span', { class: 'weather-tag' }, t('weather.hotTag')));
}

// The open licence asks for a credit and a link next to the data,
// and to say what we changed.
function credit() {
  const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
  // <bdi> keeps the English link text from jumbling the brackets in Arabic.
  return h('p', { class: 'weather-credit' },
    h('bdi', {}, link('https://open-meteo.com/', t('weather.credit'))), ' (',
    h('bdi', {}, link('https://creativecommons.org/licenses/by/4.0/', t('weather.licence'))), '). ',
    t('weather.creditNote'));
}

// The saved (or new) forecast: the strip and one plain sentence.
function forecastView(saved, ctx) {
  const days = saved.days;
  const choice = chooseWeather(days);
  const line = degrees(HOT_LINE_C);
  const known = days.filter((day) => day.maxC !== null);
  let why = null;
  if (choice?.weather === 'hot') why = t('weather.saidHot', { day: dayName(choice.day.date), temp: degrees(choice.day.maxC), line });
  if (choice?.weather === 'normal') why = t('weather.saidNormal', { day: dayName(choice.day.date), temp: degrees(choice.day.maxC), line });
  return h('div', { class: 'weather-result' },
    h('h3', { class: 'weather-result-title' }, t('weather.forecastFor', { town: t(`weather.town.${saved.town}`) })),
    h('p', { class: 'weather-when' }, datesText(days[0].date, days[days.length - 1].date)),
    h('p', { class: 'hint weather-checked' }, checkedText(saved.fetchedAt)),
    h('ol', { class: 'weather-days', 'aria-label': t('weather.stripLabel') }, days.map(dayTile)),
    why && h('p', { class: 'weather-why' }, why),
    known.length < days.length && known.length > 0
      && note(t('weather.partial', { date: formatDate(known[known.length - 1].date) }), { kind: 'info' }),
    choice && h('p', { class: 'hint' }, ctx.plan.weather === choice.weather ? t('weather.canChange') : t('weather.changedByHand')),
    credit());
}

function whenHintText(start, days) {
  if (!start) return '';
  const vars = { n: days, from: formatDate(start), to: formatDate(addDays(start, days - 1)) };
  return plural('weather.whenHint', days, vars);
}

// --- the box ------------------------------------------------------------------

function render(ctx) {
  lastCtx = ctx;
  const saved = savedForecast(ctx);
  const today = dubaiToday();
  if (view.town === null) view.town = saved?.town ?? TOWNS[0].id;
  if (view.start === null) view.start = saved && saved.start >= today ? saved.start : today;

  const townHint = h('p', { id: 'weather-town-hint', class: 'hint' }, t(`weather.townHint.${view.town}`));
  const townSelect = h('select', {
    id: 'weather-town',
    'aria-describedby': 'weather-town-hint',
    on: {
      change: (event) => {
        view.town = event.target.value;
        townHint.textContent = t(`weather.townHint.${view.town}`);
      },
    },
  }, TOWNS.map((town) => h('option', { value: town.id }, t(`weather.town.${town.id}`))));
  townSelect.value = view.town;

  const whenHint = h('p', { id: 'weather-start-hint', class: 'hint' }, whenHintText(view.start, ctx.plan.days));
  const startInput = h('input', {
    id: 'weather-start',
    type: 'date',
    min: today,
    value: view.start ?? '',
    'aria-describedby': 'weather-start-hint',
    on: {
      change: (event) => {
        view.start = event.target.value;
        whenHint.textContent = whenHintText(view.start, ctx.plan.days);
        // A new date: an old "pick another day" message no longer applies.
        if (['noDate', 'past', 'tooFar'].includes(view.problem)) {
          view.problem = null;
          document.getElementById('weather-problem')?.remove();
        }
      },
    },
  });

  const checkButton = button({
    id: 'weather-check', kind: 'secondary', iconName: 'sun',
    label: view.busy ? t('weather.checking') : t('weather.check'),
    onClick: () => check(),
  });
  if (view.busy) checkButton.setAttribute('aria-disabled', 'true');
  const status = h('p', { id: 'weather-status', class: 'weather-status', role: 'status' }, view.busy ? t('weather.checking') : '');

  const problemVars = { n: FORECAST_DAYS, date: formatDate(view.start) };
  const answer = h('div', { id: 'weather-answer', class: 'weather-answer', tabindex: '-1' },
    view.problem && note(t(`weather.problem.${view.problem}`, problemVars), { kind: 'warn', id: 'weather-problem' }),
    saved && ['offline', 'error'].includes(view.problem) && h('p', {}, t('weather.lastSaved')),
    saved && forecastView(saved, ctx));

  box = card({
    className: 'weather-box',
    title: [icon('sun'), h('span', {}, t('weather.title'))],
    children: [
      h('p', { class: 'hint' }, t('weather.intro')),
      h('div', { class: 'field' },
        h('label', { for: 'weather-town', class: 'field-label' }, t('weather.where')),
        townSelect,
        townHint),
      h('div', { class: 'field' },
        h('label', { for: 'weather-start', class: 'field-label' }, t('weather.when')),
        startInput,
        whenHint),
      checkButton,
      status,
      answer,
    ],
  });

  // After a check, move the keyboard (and screen reader) to the answer.
  if (view.focusAnswer) {
    view.focusAnswer = false;
    requestAnimationFrame(() => {
      if (answer.isConnected) answer.focus();
    });
  }
  return box;
}

// Draws the box again in the same place (when the plan itself did not change).
function redraw() {
  if (box?.isConnected && lastCtx) box.replaceWith(render(lastCtx));
}

// The button: check the dates, ask Open-Meteo, then set the plan.
async function check() {
  if (view.busy || !lastCtx) return;
  const town = townById(view.town);
  const start = view.start;
  view.problem = dateProblem(start, dubaiToday());
  if (view.problem) {
    view.focusAnswer = true;
    redraw();
    return;
  }

  // Show "Checking..." without redrawing, so the focus stays on the button.
  view.busy = true;
  setButtonLabel(box.querySelector('#weather-check'), t('weather.checking'));
  box.querySelector('#weather-check').setAttribute('aria-disabled', 'true');
  box.querySelector('#weather-status').textContent = t('weather.checking');

  const result = await getForecast(town);
  view.busy = false;
  view.focusAnswer = true;
  const ctx = lastCtx; // the plan may have changed while we waited
  if (!result.ok) {
    view.problem = result.problem;
    redraw();
    return;
  }
  const days = tripForecast(result.days, tripDates(start, ctx.plan.days));
  const choice = chooseWeather(days);
  if (!choice) {
    view.problem = 'tooFar'; // none of the trip days is in the forecast
    redraw();
    return;
  }
  const forecast = { town: town.id, start, fetchedAt: new Date().toISOString(), days };
  view.unsaved = ctx.featureStorage(ID).set(forecast) ? null : forecast;
  view.problem = null;
  // setPlan redraws the whole plan, including this box.
  if (box?.isConnected) ctx.setPlan({ weather: choice.weather });
}

export default {
  id: ID,
  strings: { en, ar },
  styles: [new URL('./weather.css', import.meta.url).href],

  planWidgets: [{ id: 'weather-plan', render }],

  // Every number this feature shows, with where it comes from.
  sources: [
    {
      value: HOT_LINE_C,
      labelKey: 'weather.src.hotLine.label',
      valueKey: 'weather.src.hotLine.value',
      noteKey: 'weather.src.hotLine.note',
      source: 'Refill Camp team',
      where: 'The same line as the plan\'s "Hot day, over 30 °C" choice',
      checked: CHECKED,
      basis: 'team choice',
    },
    {
      value: FORECAST_DAYS,
      labelKey: 'weather.src.openMeteo.label',
      valueKey: 'weather.src.openMeteo.value',
      noteKey: 'weather.src.openMeteo.note',
      source: 'Open-Meteo: Weather Forecast API (documentation, terms and licence)',
      url: 'https://open-meteo.com/en/docs',
      where: 'Docs, "forecast_days": "Up to 16 days of forecast are possible". Terms (open-meteo.com/en/terms): free for non-commercial use, under 10,000 calls a day. Licence (open-meteo.com/en/licence): CC BY 4.0, credit "Weather data by Open-Meteo.com" with a link',
      checked: CHECKED,
      basis: 'source',
    },
    {
      labelKey: 'weather.src.liwa.label',
      valueKey: 'weather.src.liwa.value',
      noteKey: 'weather.src.liwa.note',
      source: 'Wikipedia: Liwa Oasis',
      url: 'https://en.wikipedia.org/wiki/Liwa_Oasis',
      where: 'Infobox point "Mezairaa": 23°07′56″N 53°47′48″E (23.13231, 53.79662), rounded. GeoNames "Muzayri‘" (23.1436, 53.7880) is within 1.5 km. The article says Moreeb Dune is "22 kilometres (14 miles) south of Muzayri‘"',
      checked: CHECKED,
      basis: 'source',
    },
    {
      labelKey: 'weather.src.madinat-zayed.label',
      valueKey: 'weather.src.madinat-zayed.value',
      noteKey: 'weather.src.madinat-zayed.note',
      source: 'Wikipedia: Madinat Zayed',
      url: 'https://en.wikipedia.org/wiki/Madinat_Zayed',
      where: 'Infobox: 23°39′8″N 53°39′13″E (23.65222, 53.65361), rounded. GeoNames "Madinat Zayed" (23.645, 53.645) agrees',
      checked: CHECKED,
      basis: 'source',
    },
    {
      labelKey: 'weather.src.ruwais.label',
      valueKey: 'weather.src.ruwais.value',
      noteKey: 'weather.src.ruwais.note',
      source: 'GeoNames: Ar Ruways (populated place, ID 292688)',
      url: 'https://www.geonames.org/292688/ar-ruways.html',
      where: 'N 24°06′37″ E 52°43′50″ (24.11028, 52.73056), rounded. OpenStreetMap\'s town point for Ruwais is about 1 km away. We did not use Wikipedia\'s point (24.10333, 52.58361): it is about 15 km further west',
      checked: CHECKED,
      basis: 'source',
    },
    {
      labelKey: 'weather.src.al-dhafra.label',
      valueKey: 'weather.src.al-dhafra.value',
      noteKey: 'weather.src.al-dhafra.note',
      source: 'Wikipedia: Al Dhafra Region',
      url: 'https://en.wikipedia.org/wiki/Al_Dhafra_Region',
      where: 'Infobox: 23°39′N 53°42′E (23.650, 53.700)',
      checked: CHECKED,
      basis: 'source',
    },
  ],
};
