// FEATURE: Live weather forecast (a box on the Plan tab, under Normal / Hot).
//
// When the Plan tab opens, the app asks Open-Meteo.com for the forecast of
// ALL the towns in the list at once (see forecast.js, the only file that
// goes online), at most once every few hours. So when the family picks a
// town or a first day, the answer is already on the phone: no waiting. The
// request is the same for everyone, so it says nothing about where they go.
//
// The town starts as the answer to "Where do you usually camp?" when that
// is in Al Dhafra. If any trip day is forecast over 30 °C, the plan's
// weather is set to "Hot"; if every trip day is known and none is, to
// "Normal". The box says why, and the family can still change it by hand:
// once they do, the box stops changing it, until they pick a town or day
// again. With no signal, a date too far ahead or missing days, the choice
// is left as it is.
//
// If any trip day's strongest gust is forecast at 50 km/h or more, the box
// also shows a wind warning (tie down the tent, keep the jugs low). That is
// advice only: it never changes litres, jugs or Normal / Hot.
//
// The box never saves the plan: the plan's own button does that as usual.
// The forecast is kept on this phone ("refillcamp.forecast"), so it still
// shows with no signal at camp, with the time it was checked. Example mode
// (?demo=1) never goes online: the example has no forecast (its words say
// so), so the example plan stays the same whatever today's weather is.
//
// The box sits inside the plan's <form>, so: every button is type="button",
// Enter in its boxes does not send the form, and its own input/change
// events stop here (the plan only listens for its own numbers).

import { isOnline, EVENT as CONNECTION_EVENT } from '../../ui/connection.js';
import { h, svg } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { t, formatNumber, formatDate, languageInfo } from '../../strings.js';
import {
  TOWNS, HOT_LINE_C, WIND_LINE_KMH, FORECAST_DAYS, FRESH_HOURS, SAVED_KEY, PICK_KEY, townById, townForRegion, dubaiToday,
  tripDates, dateProblem, getForecasts, tripForecast, chooseWeather, isHot, roundC, isWindy, roundKmh, windWarning,
  isSavedForecast, isFresh, hasWind, hasAllTowns, isSavedPick, addDays,
} from './forecast.js';
import {
  HISTORY_YEARS, MAX_AHEAD_DAYS, getLongRange, tripDays, USUAL_KEY, savedUsual, rememberUsual, usualIsFresh,
} from './history.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

const ID = 'weather';
const CHECKED = '2026-12-08';
const WIND_CHECKED = '2026-12-12';
// How far wind can carry plastic from camp spots (source row below).
const PLASTIC_WIND_KM = 100;

// The credit's names stay exactly as they are, in every language.
const OPEN_METEO = 'Open-Meteo.com';
const LICENCE = 'CC BY 4.0';

// What the box remembers between redraws (and between visits to the tab).
const view = {
  town: null, // the picked town's id
  start: null, // the picked first day, like "2026-12-11"
  busy: false, // waiting for Open-Meteo
  problem: null, // why there is no forecast to show: see the 'weather.problem.*' words
  tried: false, // already asked once on this visit (don't keep asking with no signal)
  unsaved: null, // a forecast that could not be saved (phone full)
  picked: undefined, // what the box just set: 'hot', 'normal', or null (left as it was)
  manual: false, // the family changed Normal / Hot by hand: stop changing it
  usual: null, // a trip too far ahead: { key, days, kind: 'model' | 'past' }
  usualBusy: false, // waiting for the archive
  usualFailed: null, // the trip it got no answer for: never asked again on its own, or it would ask forever
  usualProblem: null, // why there is no usual weather to show
  usualByFamily: false, // the family's own pick started this
};
let lastCtx = null; // the newest ctx from the plan screen
let box = null; // this box on the page now
let answerBox = null; // the part under the boxes that shows the forecast
let deletions = 0; // an answer asked for before "Delete all my data" is not saved after it
const watchedForms = new WeakSet(); // plan forms we already listen to

// --- small helpers for words and dates ------------------------------------------

const degrees = (maxC) => t('weather.degrees', { n: formatNumber(roundC(maxC), 0) });
// A far-off day shows a range ("23–27 °C"), rounded the same way as one number.
function dayDegrees(day) {
  if (typeof day.lowC !== 'number' || typeof day.highC !== 'number') return degrees(day.maxC);
  const [low, high] = [roundC(day.lowC), roundC(day.highC)];
  return low === high ? degrees(day.maxC) : t('weather.degreesRange', { low: formatNumber(low, 0), high: formatNumber(high, 0) });
}
const kmh = (gustKmh) => t('weather.kmh', { n: formatNumber(roundKmh(gustKmh), 0) });

// "2026-12-11" as "Fri" and "11 Dec", in the chosen language.
function dayPart(day, options) {
  const [y, m, d] = day.split('-').map(Number);
  return new Intl.DateTimeFormat(languageInfo().locale, { ...options, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}
const weekday = (day) => dayPart(day, { weekday: 'short' });
const dayMonth = (day) => dayPart(day, { day: 'numeric', month: 'short' });

// "Sat 13 Dec and Sun 14 Dec", joined the way the chosen language joins a list.
function dayList(days) {
  const names = days.map((day) => `${weekday(day.date)} ${dayMonth(day.date)}`);
  return new Intl.ListFormat(languageInfo().locale, { type: 'conjunction' }).format(names);
}

// When it was checked, in UAE time (the trip is in the UAE).
function whenParts(fetchedAt) {
  const when = new Date(fetchedAt);
  const time = new Intl.DateTimeFormat(languageInfo().locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' }).format(when);
  return { date: formatDate(dubaiToday(when)), time };
}
const checkedText = (fetchedAt) => t('weather.checkedOn', whenParts(fetchedAt));

// No internet right now (src/ui/connection.js checks for real).
const isOffline = () => !isOnline();

// A forecast from the phone that may be out of date: offline, or older than
// the app would normally use. Says when it was saved.
function oldNote(savedAt, fresh) {
  if (!savedAt || (fresh && !isOffline())) return null;
  return h('p', { id: 'weather-old', class: 'safety weather-old' }, icon('warn'),
    h('span', {}, t(isOffline() ? 'weather.oldOffline' : 'weather.oldSaved', whenParts(savedAt))));
}

// The newest forecast: one that could not be saved (phone full) wins over
// an older saved one, so the words match what was just set.
function savedForecast(ctx) {
  if (view.unsaved) return view.unsaved;
  const saved = ctx.keys.get(SAVED_KEY, null);
  return isSavedForecast(saved) ? saved : null;
}

// The first town to show: the family's last pick, else their answer to
// "Where do you usually camp?" (this trip's, or the newest earlier one's).
function firstTown(ctx, pick) {
  if (pick) return pick.town;
  const trips = [ctx.state?.trip, ...[...(ctx.state?.pastTrips ?? [])].reverse()];
  for (const trip of trips) {
    const town = townForRegion(trip?.baseline?.campRegion);
    if (town) return town;
  }
  return TOWNS[0].id;
}

// An unfinished trip's plan is the family's: only change it when they pick.
const tripOngoing = (ctx) => Boolean(ctx.trip && !ctx.trip.end);

// Enter on a day button would send the plan's form. Not here.
function noEnter(event) {
  if (event.key === 'Enter') event.preventDefault();
}

// The first day: big buttons in a row. Real radio buttons, so arrow keys
// and screen readers just work. The next 7 days as big buttons, then "Other date" for any later day (up to
// 2 months ahead). Days 8 to 16 still get a real forecast; later ones get
// the long-range estimate.
export const BUTTON_DAYS = 7;
function dayPicker(today, onPick) {
  const last = addDays(today, BUTTON_DAYS - 1);
  const other = Boolean(view.start && view.start > last);
  const { locale } = languageInfo();
  const at = (day, options) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
  const days = Array.from({ length: BUTTON_DAYS }, (_, i) => addDays(today, i));
  const row = h('div', { class: 'weather-picker', role: 'radiogroup', 'aria-labelledby': 'weather-when' },
    days.map((day, i) => {
      const top = i === 0 ? t('weather.today') : i === 1 ? t('weather.tomorrow') : at(day, { weekday: 'short' });
      return h('label', { class: 'weather-pick' },
        h('input', {
          // form: a form id that doesn't exist, so these never belong to the plan's form.
          type: 'radio', name: 'weather-start', form: 'weather-none', value: day, class: 'visually-hidden',
          checked: day === view.start,
          'aria-label': `${top}, ${at(day, { weekday: 'long', day: 'numeric', month: 'long' })}`,
          on: { keydown: noEnter, change: () => onPick(day) },
        }),
        h('span', { class: 'weather-pick-face' },
          h('span', { class: 'weather-pick-top' }, top),
          h('b', { class: 'weather-pick-day' }, at(day, { day: 'numeric' })),
          h('span', { class: 'weather-pick-month' }, at(day, { month: 'short' }))));
    }),
    // Any later day: opens a date box.
    h('label', { class: 'weather-pick weather-pick-other' },
      h('input', {
        type: 'radio', name: 'weather-start', form: 'weather-none', value: 'other', class: 'visually-hidden',
        checked: other, 'aria-controls': 'weather-other',
        on: { keydown: noEnter, change: () => { dateField.hidden = false; dateInput.focus({ preventScroll: true }); } },
      }),
      h('span', { class: 'weather-pick-face' }, icon('calendar'), h('span', { class: 'weather-pick-top' }, t('weather.otherDate')))));
  const dateInput = h('input', {
    id: 'weather-other-date', type: 'date', min: addDays(last, 1), max: addDays(today, MAX_AHEAD_DAYS), form: 'weather-none',
    value: other ? view.start : '',
    on: { keydown: noEnter, change: (event) => { if (event.target.value) onPick(event.target.value); } },
  });
  const dateField = h('div', { id: 'weather-other', class: 'weather-other', hidden: !other },
    h('label', { for: 'weather-other-date', class: 'field-label' }, t('weather.pickDate')), dateInput);
  // A mouse wheel moves the days sideways (a trackpad already can). Only while
  // there is room to move, so the page still scrolls at either end.
  row.addEventListener('wheel', (event) => {
    if (event.deltaX !== 0 || event.deltaY === 0 || event.ctrlKey) return;
    const room = row.scrollWidth - row.clientWidth;
    const pos = Math.abs(row.scrollLeft); // negative in Arabic (right to left)
    const forward = event.deltaY > 0;
    if (room <= 0 || (forward && pos >= room - 1) || (!forward && pos <= 0)) return;
    event.preventDefault();
    const rtl = getComputedStyle(row).direction === 'rtl';
    row.scrollLeft += (rtl ? -1 : 1) * event.deltaY;
  }, { passive: false });
  // Once on the page, bring the picked day into view inside the row only.
  setTimeout(() => {
    const picked = row.querySelector('input:checked')?.closest('.weather-pick');
    if (!picked) return;
    // Measured on screen, so it works the same in Arabic (right to left).
    const [box, spot] = [row.getBoundingClientRect(), picked.getBoundingClientRect()];
    const rtl = getComputedStyle(row).direction === 'rtl';
    row.scrollLeft += rtl ? spot.right - box.right + 8 : spot.left - box.left - 8;
  }, 0);
  return h('div', { class: 'weather-when' }, row, dateField);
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

// Three gusting lines, for a day with strong wind. (The words say it too.)
function windArt() {
  const path = (d) => svg('path', { d });
  return svg('svg', { class: 'weather-wind', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
    path('M3 8h11a3 3 0 1 0-3-3'),
    path('M3 12h16a3 3 0 1 1-3 3'),
    path('M3 16h7'));
}

// One day in the strip: day name, date, sun, highest temperature, and a
// wind tag with the gust on a day at or over the wind line.
function dayTile(day) {
  const known = day.maxC !== null;
  const hot = isHot(day.maxC);
  const windy = isWindy(day.gustKmh);
  return h('li', { class: ['weather-day', hot && 'is-hot', !known && 'is-unknown', windy && 'is-windy'] },
    h('span', { class: 'weather-dayname' }, weekday(day.date)),
    h('span', { class: 'weather-date' }, dayMonth(day.date)),
    sunArt(known ? (hot ? 'hot' : 'sun') : 'unknown'),
    h('span', { class: 'weather-temp' }, known ? dayDegrees(day) : t('weather.notYet')),
    hot && h('span', { class: 'weather-tag' }, t('weather.hotTag')),
    windy && h('span', { class: 'weather-wind-tag' },
      h('span', { class: 'weather-wind-word' }, windArt(), t('weather.windTag')),
      h('span', { class: 'weather-wind-speed' }, kmh(day.gustKmh))));
}

// The open licence asks for a credit and a link. It is on the Numbers and
// sources page (sourcesNotes), with the app's other sources.
function credit() {
  const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
  // <bdi> keeps the English names from jumbling the brackets in Arabic.
  const site = h('bdi', { lang: 'en', dir: 'ltr' }, link('https://open-meteo.com/', OPEN_METEO));
  const licence = h('bdi', { lang: 'en', dir: 'ltr' }, link('https://creativecommons.org/licenses/by/4.0/', LICENCE));
  // The words have {site} and {licence} holes; the links go in them.
  const parts = t('weather.credit').split(/(\{site\}|\{licence\})/);
  return h('p', { class: 'weather-credit' },
    parts.map((part) => (part === '{site}' ? site : part === '{licence}' ? licence : part)));
}

// One short line, only when the forecast made the plan Hot.
function hotLine(choice) {
  if (choice.weather !== 'hot') return null;
  return t(view.picked !== undefined ? 'weather.pickedHot' : 'weather.lastHot');
}

// The trip's forecast: the strip and one plain sentence.
// shown = { town, fetchedAt, days } (the trip's days only).
function forecastView(shown) {
  const days = shown.days;
  const choice = chooseWeather(days);
  if (shown.usual) {
    const model = shown.kind === 'model';
    const wind = model && windWarning(days);
    return h('div', { class: 'weather-result' },
      h('h3', { class: 'weather-result-title' }, t(model ? 'weather.modelFor' : 'weather.usualFor', { town: t(`weather.town.${shown.town}`) })),
      shown.savedAt && oldNote(shown.savedAt, usualIsFresh({ savedAt: shown.savedAt })),
      h('p', { id: 'weather-usual-warning', class: 'safety' }, icon('warn'),
        h('span', {}, t(model ? 'weather.modelWarning' : 'weather.usualWarning', { years: HISTORY_YEARS }))),
      h('ol', { class: 'weather-days', 'aria-label': t('weather.stripLabel') }, days.map(dayTile)),
      // When the real forecast first reaches the trip's first day.
      h('p', { id: 'weather-come-back', class: 'weather-come-back' }, icon('calendar'),
        h('span', {}, t('weather.comeBack', { date: formatDate(addDays(days[0].date, -(FORECAST_DAYS - 1))) }))),
      choice && hotLine(choice) && h('p', { class: 'weather-why' }, hotLine(choice)),
      wind && h('p', { id: 'weather-wind', class: 'safety weather-wind-warning' }, icon('warn'),
        h('span', {}, t('weather.windWarning', { days: dayList(wind.days), speed: kmh(wind.strongest.gustKmh) }),
          ' ', t('weather.windRubbish', { km: PLASTIC_WIND_KM }))));
  }
  const known = days.filter((day) => day.maxC !== null);
  const wind = windWarning(days);
  return h('div', { class: 'weather-result' },
    h('h3', { class: 'weather-result-title' }, t('weather.forecastFor', { town: t(`weather.town.${shown.town}`) })),
    h('p', { class: 'hint weather-checked' }, checkedText(shown.fetchedAt)),
    oldNote(shown.fetchedAt, isFresh({ fetchedAt: shown.fetchedAt })),
    h('ol', { class: 'weather-days', 'aria-label': t('weather.stripLabel') }, days.map(dayTile)),
    choice && hotLine(choice) && h('p', { class: 'weather-why' }, hotLine(choice)),
    wind && h('p', { id: 'weather-wind', class: 'safety weather-wind-warning' }, icon('warn'),
      h('span', {}, t('weather.windWarning', { days: dayList(wind.days), speed: kmh(wind.strongest.gustKmh) }),
        ' ', t('weather.windRubbish', { km: PLASTIC_WIND_KM }))),
    known.length < days.length && known.length > 0
      && h('p', { class: 'safety' }, icon('warn'), h('span', {}, t('weather.partial', { date: formatDate(known[known.length - 1].date) }))));
}

// --- the box ------------------------------------------------------------------

// What to show for the picked town and days, from the forecast on the phone.
// Returns { shown, choice } or { problem }.
function trip(ctx) {
  const plan = ctx.planForm.read();
  if (!plan) return { problem: 'noPlan' };
  const problem = dateProblem(view.start, dubaiToday());
  if (problem === 'tooFar' && view.start > addDays(dubaiToday(), MAX_AHEAD_DAYS)) return { problem: 'tooFarAhead' };
  if (problem === 'tooFar') return usualTrip(ctx, plan); // too far for a forecast: the long-range estimate
  if (problem) return { problem };
  const saved = savedForecast(ctx);
  const forecast = saved?.towns?.[view.town];
  if (!forecast) return { problem: view.busy ? null : (view.problem ?? 'offline') };
  const days = tripForecast(forecast, tripDates(view.start, plan.days));
  const choice = chooseWeather(days);
  if (!choice) return usualTrip(ctx, plan); // none of the trip days is in the forecast yet
  return { shown: { town: view.town, fetchedAt: saved.fetchedAt, days }, choice };
}

// A trip too far ahead: the usual weather of past years, asked once per
// town, first day and length.
function usualTrip(ctx, plan) {
  const key = `${view.town}|${view.start}|${plan.days}`;
  if (view.usual?.key === key) {
    const days = view.usual.days;
    return { shown: { town: view.town, days, usual: true, kind: view.usual.kind, savedAt: view.usual.savedAt }, choice: chooseWeather(days) };
  }
  // Saved on the phone: shown straight away when there is no signal, or
  // when it is young enough not to ask again.
  const saved = savedUsual(ctx.keys.get(USUAL_KEY, null), key);
  if (saved && (isOffline() || usualIsFresh(saved))) {
    view.usual = { key, days: saved.days, kind: saved.kind, savedAt: saved.savedAt };
    return usualTrip(ctx, plan);
  }
  if (view.usualFailed === key) return { problem: view.usualProblem };
  if (!view.usualBusy) fetchUsual(key, view.town, tripDays(view.start, plan.days));
  return { problem: view.usualBusy ? null : view.usualProblem };
}

async function fetchUsual(key, townId, dates) {
  const town = townById(townId);
  if (!town) return;
  if (lastCtx?.isDemo) { // example mode never goes online
    view.usualProblem = 'example';
    view.usualFailed = key;
    apply({ byFamily: view.usualByFamily });
    return;
  }
  const before = deletions;
  view.usualBusy = true;
  view.usualProblem = null;
  let result;
  try {
    result = await getLongRange(town, dates);
  } catch {
    result = { ok: false, problem: 'error' };
  }
  view.usualBusy = false;
  if (before !== deletions) { apply(); return; }
  if (result.ok) {
    view.usual = { key, days: result.days, kind: result.kind };
    const ctx = lastCtx;
    if (ctx) ctx.keys.set(USUAL_KEY, rememberUsual(ctx.keys.get(USUAL_KEY, null), key, result));
  } else if (savedUsual(lastCtx?.keys.get(USUAL_KEY, null), key)) {
    // No signal after all: the saved one is better than nothing.
    const saved = savedUsual(lastCtx.keys.get(USUAL_KEY, null), key);
    view.usual = { key, days: saved.days, kind: saved.kind, savedAt: saved.savedAt };
  } else {
    view.usualProblem = result.problem === 'offline' ? 'usualOffline' : 'usualError';
    view.usualFailed = key;
  }
  apply({ byFamily: view.usualByFamily });
}

// Works out the forecast for the trip, sets Normal / Hot when allowed, and
// fills the answer part. byFamily: they just picked a town or day, or
// pressed "Check again" (that always applies the forecast).
function apply({ byFamily = false } = {}) {
  const ctx = lastCtx;
  if (!ctx || !answerBox?.isConnected) return;
  if (byFamily) view.usualByFamily = true;
  const now = trip(ctx);
  if (byFamily) view.manual = false;
  view.picked = undefined;
  if (now.choice && !view.manual && (byFamily || !tripOngoing(ctx))) {
    if (now.choice.weather) ctx.planForm.setWeather(now.choice.weather);
    view.picked = now.choice.weather;
  }
  const problemVars = { n: FORECAST_DAYS, date: view.start ? formatDate(view.start) : '', last: formatDate(addDays(dubaiToday(), MAX_AHEAD_DAYS)) };
  answerBox.replaceChildren(...[
    view.busy && !now.shown && h('p', { class: 'hint' }, t('weather.checking')),
    view.usualBusy && !now.shown && h('p', { class: 'hint' }, t('weather.checkingUsual')),
    now.problem && h('p', { id: 'weather-problem', class: now.problem === 'example' ? 'hint weather-example' : 'safety' },
      icon(now.problem === 'example' ? 'sun' : 'warn'), h('span', {}, t(`weather.problem.${now.problem}`, problemVars))),
    now.shown && forecastView(now.shown),
  ].filter(Boolean));
}

// Listens to the plan's own boxes: a new number of days changes which days
// matter; a hand-picked Normal / Hot means "stop changing it".
function watchForm(form) {
  if (!form || watchedForms.has(form)) return;
  watchedForms.add(form);
  const onPlan = (event) => {
    if (box?.contains(event.target)) return;
    if (event.target?.name === 'weather') {
      view.manual = true;
      view.picked = undefined;
      apply();
    } else {
      apply();
    }
  };
  form.addEventListener('change', onPlan);
  form.addEventListener('input', onPlan);
}

function savePick(ctx) {
  if (townById(view.town) && view.start) ctx.keys.set(PICK_KEY, { town: view.town, start: view.start });
}

function render(ctx) {
  lastCtx = ctx;
  view.usualFailed = null; // opening the Plan tab again may ask once more
  const saved = savedForecast(ctx);
  const pick = ctx.keys.get(PICK_KEY, null);
  const savedPick = isSavedPick(pick) ? pick : null;
  const today = dubaiToday();
  if (view.town === null) view.town = firstTown(ctx, savedPick);
  if (view.start === null || view.start < today) view.start = savedPick && savedPick.start >= today ? savedPick.start : today;

  const townSelect = h('select', {
    id: 'weather-town',
    on: {
      change: (event) => {
        view.town = event.target.value;
        savePick(ctx);
        apply({ byFamily: true });
      },
    },
  }, TOWNS.map((town) => h('option', { value: town.id }, t(`weather.town.${town.id}`))));
  townSelect.value = view.town;

  const startPicker = dayPicker(today, (day) => {
    view.start = day;
    savePick(ctx);
    apply({ byFamily: true });
  });

  // No button: the forecast is fetched by itself (when the Plan tab opens
  // and when the signal comes back). This line is for screen readers only;
  // the box shows "Getting the forecast..." itself.
  const status = h('p', { id: 'weather-status', class: 'weather-status visually-hidden', role: 'status' }, view.busy ? t('weather.checking') : '');

  answerBox = h('div', { id: 'weather-answer', class: 'weather-answer', 'aria-live': 'polite' });

  box = h('section', {
    id: 'weather-box',
    class: 'weather-box',
    'aria-labelledby': 'weather-title',
    // Our own boxes' changes are not plan changes: keep them out of the form.
    on: { input: (event) => event.stopPropagation(), change: (event) => event.stopPropagation() },
  },
  h('h2', { id: 'weather-title', class: 'weather-title' }, icon('sun'), h('span', {}, t('weather.title'))),
  h('div', { class: 'field' },
    h('label', { for: 'weather-town', class: 'field-label' }, t('weather.where')),
    townSelect),
  h('div', { class: 'field' },
    h('p', { id: 'weather-when', class: 'field-label' }, t('weather.when')),
    startPicker),
  answerBox,
  status);

  // Once the box is on the page: listen to the plan, show what we have, and
  // fetch a new forecast if ours is missing or old. (A timer, not
  // requestAnimationFrame: that one waits while the page is in the background.)
  setTimeout(() => {
    if (!box.isConnected || lastCtx !== ctx) return;
    watchForm(box.closest('form'));
    apply();
    // A young forecast saved by version 2.4.1 has no wind in it: fetch again.
    // Every time the Plan tab opens, unless the saved one is young enough.
    if (!view.busy && !(saved && isFresh(saved) && hasWind(saved) && hasAllTowns(saved))) fetchAll();
  }, 0);
  return box;
}

// Says "Getting the forecast..." to screen readers without redrawing the box.
function showBusy(busy) {
  const status = box?.querySelector('#weather-status');
  if (status) status.textContent = busy ? t('weather.checking') : '';
}

// Signal lost: redraw so the "may be out of date" note shows. Signal back:
// ask again straight away, so the forecast is new.
if (typeof window !== 'undefined') {
  window.addEventListener('refillcamp:deleted', () => {
    deletions += 1;
    Object.assign(view, { town: null, start: null, unsaved: null, picked: undefined, manual: false, usual: null, usualFailed: null, usualProblem: null, usualByFamily: false });
  });
  window.addEventListener(CONNECTION_EVENT, (event) => {
    if (!event.detail.online) {
      apply();
      return;
    }
    view.tried = false;
    view.problem = null;
    view.usualProblem = null;
    view.usualFailed = null;
    if (view.usual?.savedAt) view.usual = null; // ask for a new estimate too
    if (lastCtx && box?.isConnected) fetchAll();
  });
}

// Asks Open-Meteo for every town at once and keeps the answer on the phone.
// On its own: when the Plan tab opens, or when the signal comes back.
async function fetchAll({ byFamily = false } = {}) {
  if (view.busy || !lastCtx) return;
  if (lastCtx.isDemo) { // example mode: no forecast, as the demo says
    view.problem = 'example';
    apply({ byFamily });
    return;
  }
  const ctx = lastCtx;
  const before = deletions;
  view.busy = true;
  view.tried = true;
  showBusy(true);
  apply();
  let result;
  try {
    result = await getForecasts();
  } catch {
    result = { ok: false, problem: 'error' }; // never let the plan break
  }
  view.busy = false;
  showBusy(false);
  if (before !== deletions) { // deleted while waiting: ask again only if the Plan tab is open
    if (box?.isConnected) fetchAll();
    return;
  }
  if (result.ok) {
    const forecast = { fetchedAt: new Date().toISOString(), towns: result.byTown };
    view.unsaved = ctx.keys.set(SAVED_KEY, forecast) ? null : forecast;
    view.problem = null;
  } else {
    view.problem = result.problem;
  }
  apply({ byFamily }); // the page may have been drawn again while we waited
}

export default {
  id: ID,
  strings: { en, ar },
  styles: [new URL('./weather.css', import.meta.url).href],

  planWidgets: [{ id: 'weather-plan', render }],
  sourcesNotes: [{ id: 'weather-credit', render: () => credit() }],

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
      value: WIND_LINE_KMH,
      labelKey: 'weather.src.windLine.label',
      valueKey: 'weather.src.windLine.value',
      noteKey: 'weather.src.windLine.note',
      source: 'MeteoSwiss (Federal Office of Meteorology and Climatology): Table of medium wind speeds according to Beaufort Wind Scale (November 2023)',
      url: 'https://www.meteoswiss.admin.ch/dam/jcr:c1064242-4a6e-4df2-8d21-96e68d1def7a/Beaufort_Tabelle_en.pdf',
      where: 'Table, row 7 "Near Gale": 28-33 kt, 13.9-17.1 m/s, "50-61" km/h, on land "Whole trees in motion, difficult to walk against the wind." Row 4 "Moderate Breeze" (20-28 km/h) already "Rises dust and loose paper". The table gives the average wind; using its 50 km/h for the day\'s strongest gust (Open-Meteo wind_gusts_10m_max) is our choice. We found no published wind or dust warning line from the UAE National Center of Meteorology',
      checked: WIND_CHECKED,
      basis: 'team choice',
    },
    {
      value: PLASTIC_WIND_KM,
      labelKey: 'weather.src.windPlastic.label',
      valueKey: 'weather.src.windPlastic.value',
      noteKey: 'weather.src.windPlastic.note',
      source: 'The National: UAE volunteers dismayed as portable toilet and mountains of plastic found in desert clean-up (19 January 2021)',
      url: 'https://www.thenationalnews.com/uae/environment/uae-volunteers-dismayed-as-portable-toilet-and-mountains-of-plastic-found-in-desert-clean-up-1.1149273',
      where: 'Laboratory director Dr Ulrich Wernery: "Plastic can travel 100km on the wind from the hotspots."',
      checked: '2026-12-13',
      basis: 'source',
    },
    {
      value: FORECAST_DAYS,
      labelKey: 'weather.src.openMeteo.label',
      valueKey: 'weather.src.openMeteo.value',
      noteKey: 'weather.src.openMeteo.note',
      source: 'Open-Meteo: Weather Forecast API (documentation, terms and licence)',
      url: 'https://open-meteo.com/en/docs',
      where: 'Docs, "forecast_days": "Up to 16 days of forecast are possible". Terms (open-meteo.com/en/terms): free for non-commercial use, under 10,000 calls a day. Licence (open-meteo.com/en/licence): CC BY 4.0, credit "Weather data by Open-Meteo.com" with a link. Daily variables (checked 2026-12-12): "wind_gusts_10m_max", "km/h", "Maximum wind speed and gusts on a day"',
      checked: CHECKED,
      basis: 'source',
    },
    {
      value: HISTORY_YEARS,
      labelKey: 'weather.src.usual.label',
      valueKey: 'weather.src.usual.value',
      noteKey: 'weather.src.usual.note',
      source: 'Open-Meteo: Seasonal Forecast API (ECMWF long-range model) and Historical Weather API (documentation)',
      url: 'https://open-meteo.com/en/docs/seasonal-forecast-api',
      where: 'Seasonal: daily "temperature_2m_max" and "wind_gusts_10m_max" for each of 50 model runs ("_member01" to "_member50"), about 7 months ahead (checked 2026-12-13: allowed up to 2027-07-17). Historical: open-meteo.com/en/docs/historical-weather-api, daily "temperature_2m_max" for past dates. Averaging the runs, the 5 years and needing at least 3 of them (10 runs for the model) are our choice.',
      checked: '2026-12-13',
      basis: 'team choice',
    },
    {
      value: FRESH_HOURS,
      labelKey: 'weather.src.fresh.label',
      valueKey: 'weather.src.fresh.value',
      noteKey: 'weather.src.fresh.note',
      source: 'Refill Camp team',
      where: 'How old a saved forecast may be before the Plan tab asks again',
      checked: '2026-12-11',
      basis: 'team choice',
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
      labelKey: 'weather.src.tal-moreeb.label',
      valueKey: 'weather.src.tal-moreeb.value',
      noteKey: 'weather.src.tal-moreeb.note',
      source: 'Wikipedia: Moreeb Dune',
      url: 'https://en.wikipedia.org/wiki/Moreeb_Dune',
      where: 'Infobox: 22°58′46.8″N 53°47′10.4″E (22.979667, 53.786222), rounded',
      checked: '2026-12-13',
      basis: 'source',
    },
    {
      labelKey: 'weather.src.hameem.label',
      valueKey: 'weather.src.hameem.value',
      noteKey: 'weather.src.hameem.note',
      source: 'GeoNames (checked with Open-Meteo place search)',
      url: 'https://www.geonames.org/search.html?q=Hamim&country=AE',
      where: '"Ḩamīm", Al Dhafra: 22.95805, 54.29721, rounded',
      checked: '2026-12-13',
      basis: 'source',
    },
    {
      labelKey: 'weather.src.ghayathi.label',
      valueKey: 'weather.src.ghayathi.value',
      noteKey: 'weather.src.ghayathi.note',
      source: 'GeoNames (checked with Open-Meteo place search)',
      url: 'https://www.geonames.org/search.html?q=Ghayathi&country=AE',
      where: '"Ghayathi", Al Dhafra: 23.8425, 52.81, rounded',
      checked: '2026-12-13',
      basis: 'source',
    },
    {
      labelKey: 'weather.src.jebel-dhanna.label',
      valueKey: 'weather.src.jebel-dhanna.value',
      noteKey: 'weather.src.jebel-dhanna.note',
      source: 'GeoNames (checked with Open-Meteo place search)',
      url: 'https://www.geonames.org/search.html?q=Jebel%20Dhanna&country=AE',
      where: '"Jebel Dhanna", Al Dhafra: 24.1651, 52.642, rounded',
      checked: '2026-12-13',
      basis: 'source',
    },
    {
      labelKey: 'weather.src.delma.label',
      valueKey: 'weather.src.delma.value',
      noteKey: 'weather.src.delma.note',
      source: 'GeoNames (checked with Open-Meteo place search)',
      url: 'https://www.geonames.org/search.html?q=Dalma&country=AE',
      where: '"Dalma Island" town, Al Dhafra: 24.49049, 52.31183, rounded',
      checked: '2026-12-13',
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
      labelKey: 'weather.src.mirfa.label',
      valueKey: 'weather.src.mirfa.value',
      noteKey: 'weather.src.mirfa.note',
      source: 'OpenStreetMap: Al Mirfa (المرفأ), town (relation 11900265), via Nominatim search',
      url: 'https://www.openstreetmap.org/relation/11900265',
      where: 'Town point 24.0961596, 53.4870650, rounded. Wikipedia has no article with a map point for Al Mirfa',
      checked: '2026-12-11',
      basis: 'source',
    },
    {
      labelKey: 'weather.src.sila.label',
      valueKey: 'weather.src.sila.value',
      noteKey: 'weather.src.sila.note',
      source: 'Wikipedia: Sila, Abu Dhabi',
      url: 'https://en.wikipedia.org/wiki/Sila,_Abu_Dhabi',
      where: 'Infobox: 24°04′38″N 51°45′47″E (24.07722, 51.76306), rounded. OpenStreetMap\'s town point for Sila (node 4454361289: 24.0650, 51.7623) is within 1.5 km',
      checked: '2026-12-11',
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
