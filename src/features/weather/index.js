// FEATURE: Live weather forecast (a box on the Plan tab, under Normal / Hot).
//
// The family picks where they camp and the first day of the trip, then
// presses "Check the forecast". Only then the app asks Open-Meteo.com for
// that town's forecast (see forecast.js, the only file that goes online).
// If any trip day is forecast over 30 °C, the plan's weather is set to
// "Hot"; if every trip day is known and none is, to "Normal". The box then
// says why, and the family can still change it by hand. With no signal, a
// date too far ahead or missing days, the choice is left as it is.
//
// The box never saves the plan: the plan's own button does that as usual.
// The last forecast is kept on this phone under "refillcamp.forecast", so
// it still shows with no signal at camp, with the time it was checked.
// Example mode (?demo=1) never asks the website.
//
// The box sits inside the plan's <form>, so: every button is type="button",
// Enter in its boxes does not send the form, and its own input/change
// events stop here (the plan only listens for its own numbers).

import { h, svg } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button } from '../../ui/components.js';
import { t, formatNumber, formatDate, languageInfo } from '../../strings.js';
import {
  TOWNS, HOT_LINE_C, FORECAST_DAYS, SAVED_KEY, townById, dubaiToday, tripDates, dateProblem,
  getForecast, tripForecast, chooseWeather, isHot, roundC, isSavedForecast,
} from './forecast.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

const ID = 'weather';
const CHECKED = '2026-12-08';

// The credit's names stay exactly as they are, in every language.
const OPEN_METEO = 'Open-Meteo.com';
const LICENCE = 'CC BY 4.0';

// What the box remembers between redraws (and between visits to the tab).
const view = {
  town: null, // the picked town's id
  start: null, // the picked first day, like "2026-12-11"
  busy: false, // waiting for Open-Meteo
  problem: null, // why there is no new forecast: see the 'weather.problem.*' words
  unsaved: null, // a new forecast that could not be saved (phone full)
  picked: undefined, // just checked: 'hot', 'normal', or null (left as it was)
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

function datesText(from, to) {
  return from === to ? formatDate(from) : t('weather.dates', { from: formatDate(from), to: formatDate(to) });
}

// When it was checked, in UAE time (the trip is in the UAE).
function checkedText(fetchedAt) {
  const when = new Date(fetchedAt);
  const time = new Intl.DateTimeFormat(languageInfo().locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' }).format(when);
  return t('weather.checkedOn', { date: formatDate(dubaiToday(when)), time });
}

// The newest forecast: one that could not be saved (phone full) wins over
// an older saved one, so the words match what was just set.
function savedForecast(ctx) {
  if (view.unsaved) return view.unsaved;
  const saved = ctx.keys.get(SAVED_KEY, null);
  return isSavedForecast(saved) ? saved : null;
}

// Enter in the date box would send the plan's form. Not here.
function noEnter(event) {
  if (event.key === 'Enter') event.preventDefault();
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

// Wraps "Open-Meteo.com" in the text in a <bdi> that never breaks, so an
// Arabic line can't split it at the dash.
function keepWhole(text) {
  const parts = text.split('Open-Meteo.com');
  return parts.flatMap((part, i) => (i === 0 ? [part] : [h('bdi', { lang: 'en', dir: 'ltr', class: 'weather-name' }, 'Open-Meteo.com'), part]));
}

// The open licence asks for a credit and a link next to the data,
// and to say what we changed.
function credit() {
  const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
  // <bdi> keeps the English names from jumbling the brackets in Arabic.
  const site = h('bdi', { lang: 'en', dir: 'ltr' }, link('https://open-meteo.com/', OPEN_METEO));
  const licence = h('bdi', { lang: 'en', dir: 'ltr' }, link('https://creativecommons.org/licenses/by/4.0/', LICENCE));
  // The words have {site} and {licence} holes; the links go in them.
  const parts = t('weather.credit').split(/(\{site\}|\{licence\})/);
  return h('p', { class: 'weather-credit' },
    parts.map((part) => (part === '{site}' ? site : part === '{licence}' ? licence : part)),
    ' ', t('weather.creditNote'));
}

// The sentence that says why. Straight after a check it says what we set;
// a forecast shown again later only says what it points to, because the
// weather above may have been changed since.
function whySentence(saved, choice) {
  const days = saved.days;
  const vars = {
    town: t(`weather.town.${saved.town}`),
    dates: datesText(days[0].date, days[days.length - 1].date),
    temp: degrees(choice.day.maxC),
    line: degrees(HOT_LINE_C),
    choice: t(choice.weather === 'hot' ? 'plan.weatherHot' : 'plan.weatherNormal'),
  };
  const fresh = view.picked !== undefined;
  if (choice.weather === null) return t(fresh ? 'weather.keptPartial' : 'weather.lastPartial', vars);
  const kind = choice.weather === 'hot' ? 'Hot' : 'Normal';
  return t(fresh ? `weather.picked${kind}` : `weather.last${kind}`, vars);
}

// The saved (or new) forecast: the strip and one plain sentence.
function forecastView(saved) {
  const days = saved.days;
  const choice = chooseWeather(days);
  const known = days.filter((day) => day.maxC !== null);
  return h('div', { class: 'weather-result' },
    h('h3', { class: 'weather-result-title' }, t('weather.forecastFor', { town: t(`weather.town.${saved.town}`) })),
    h('p', { class: 'hint weather-checked' }, checkedText(saved.fetchedAt)),
    h('ol', { class: 'weather-days', 'aria-label': t('weather.stripLabel') }, days.map(dayTile)),
    choice && h('p', { class: 'weather-why' }, whySentence(saved, choice)),
    known.length < days.length && known.length > 0
      && h('p', { class: 'safety' }, icon('warn'), h('span', {}, t('weather.partial', { date: formatDate(known[known.length - 1].date) }))),
    credit());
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

  const startInput = h('input', {
    id: 'weather-start',
    type: 'date',
    min: today,
    value: view.start ?? '',
    'aria-describedby': 'weather-start-hint',
    on: {
      keydown: noEnter,
      change: (event) => {
        view.start = event.target.value;
        // A new date: an old "pick another day" message no longer applies.
        if (['noDate', 'past', 'tooFar'].includes(view.problem)) {
          view.problem = null;
          document.getElementById('weather-problem')?.remove();
        }
      },
    },
  });

  // Example mode shows the box but never asks the website.
  const action = ctx.isDemo
    ? h('p', { id: 'weather-demo', class: 'safety' }, icon('warn'), h('span', {}, t('weather.demo')))
    : button({
      id: 'weather-check', kind: 'soft', iconName: 'sun',
      label: view.busy ? t('weather.checking') : t('weather.check'),
      onClick: () => check(),
    });
  if (view.busy) action.setAttribute('aria-disabled', 'true');
  const status = h('p', { id: 'weather-status', class: 'weather-status', role: 'status' }, view.busy ? t('weather.checking') : '');

  const problemVars = { n: FORECAST_DAYS, date: formatDate(view.start) };
  const answer = h('div', { id: 'weather-answer', class: 'weather-answer', tabindex: '-1' },
    view.problem && h('p', { id: 'weather-problem', class: 'safety' }, icon('warn'), h('span', {}, t(`weather.problem.${view.problem}`, problemVars))),
    saved && ['offline', 'error'].includes(view.problem) && h('p', {}, t('weather.lastSaved')),
    saved && forecastView(saved));
  view.picked = undefined; // "we picked" is said once, straight after a check

  box = h('section', {
    id: 'weather-box',
    class: 'weather-box',
    'aria-labelledby': 'weather-title',
    // Our own boxes' changes are not plan changes: keep them out of the form.
    on: { input: (event) => event.stopPropagation(), change: (event) => event.stopPropagation() },
  },
  h('h2', { id: 'weather-title', class: 'weather-title' }, icon('sun'), h('span', {}, t('weather.title'))),
  h('p', { class: 'hint' }, keepWhole(t('weather.intro'))),
  h('div', { class: 'field' },
    h('label', { for: 'weather-town', class: 'field-label' }, t('weather.where')),
    townSelect,
    townHint),
  h('div', { class: 'field' },
    h('label', { for: 'weather-start', class: 'field-label' }, t('weather.when')),
    startInput,
    h('p', { id: 'weather-start-hint', class: 'hint' }, t('weather.whenHint'))),
  action,
  status,
  answer);

  // After a check, move the keyboard (and screen reader) to the answer.
  if (view.focusAnswer) {
    view.focusAnswer = false;
    requestAnimationFrame(() => {
      if (answer.isConnected) answer.focus();
    });
  }
  return box;
}

// Draws the box again in the same place.
function redraw() {
  if (box?.isConnected && lastCtx) box.replaceWith(render(lastCtx));
}

function showProblem(problem) {
  view.problem = problem;
  view.focusAnswer = true;
  redraw();
}

// The button: check the dates, ask Open-Meteo, then set the plan's weather.
async function check() {
  if (view.busy || !lastCtx || lastCtx.isDemo) return;
  const ctx = lastCtx;
  const plan = ctx.planForm.read(); // also marks a wrong number in the plan
  if (!plan) {
    showProblem('noPlan');
    return;
  }
  const town = townById(view.town);
  const start = view.start;
  const problem = dateProblem(start, dubaiToday());
  if (problem) {
    showProblem(problem);
    return;
  }

  // Show "Checking..." without redrawing, so the focus stays on the button.
  view.busy = true;
  const btn = box.querySelector('#weather-check');
  btn.querySelector('.btn-label').textContent = t('weather.checking');
  btn.setAttribute('aria-disabled', 'true');
  box.querySelector('#weather-status').textContent = t('weather.checking');

  let result;
  try {
    result = await getForecast(town);
  } catch {
    result = { ok: false, problem: 'error' }; // never let the plan break
  }
  view.busy = false;
  if (!result.ok) {
    showProblem(result.problem);
    return;
  }
  const days = tripForecast(result.days, tripDates(start, plan.days));
  const choice = chooseWeather(days);
  if (!choice) {
    showProblem('tooFar'); // none of the trip days is in the forecast yet
    return;
  }
  const forecast = { town: town.id, start, fetchedAt: new Date().toISOString(), days };
  view.unsaved = ctx.keys.set(SAVED_KEY, forecast) ? null : forecast;
  view.problem = null;
  // Only the plan on the page now, and only when the forecast is clear.
  const onPage = box?.isConnected && lastCtx === ctx;
  if (onPage && choice.weather) ctx.planForm.setWeather(choice.weather);
  view.picked = onPage ? choice.weather : undefined;
  view.focusAnswer = onPage;
  redraw();
}

export default {
  id: ID,
  strings: { en, ar },
  styles: [new URL('./weather.css', import.meta.url).href],

  planWidgets: [{ id: 'weather-plan', render }],

  // Every number this feature shows, with where it comes from (Sources screen).
  sources: [
    {
      value: HOT_LINE_C,
      labelKey: 'weather.src.hotLine.label',
      valueKey: 'weather.src.hotLine.value',
      noteKey: 'weather.src.hotLine.note',
      source: 'Refill Camp team',
      where: 'The same line as the plan\'s "Hot, over 30 °C" choice',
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
