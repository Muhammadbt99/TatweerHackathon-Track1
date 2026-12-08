// app.js: connects the screens in index.html to the logic in src/.
// The maths lives in src/plan.js and src/trip.js; this file only reads
// inputs, calls those functions and shows the answers.
//
// Safety rule: text is always put on the page with textContent, never
// innerHTML, so nothing a user types can turn into code.

import { t, formatNumber, formatMoney, formatDate } from './src/strings.js';
import { CONSTANTS, LIMITS, APP_VERSION } from './src/constants.js';
import { planWater } from './src/plan.js';
import { newTripCode, createTrip, tripResults, toShareText, toCsvRow } from './src/trip.js';
import { createStore } from './src/store.js';

const SCREENS = ['welcome', 'plan', 'before', 'trip', 'after', 'results', 'sources'];
const STEPS = ['welcome', 'plan', 'before', 'trip', 'after', 'results'];
const NEEDS_TRIP = ['before', 'trip', 'after', 'results'];

// ?demo=1 shows example data. The store makes sure demo data is never
// saved, sent or deleted (see src/store.js).
const isDemo = new URLSearchParams(location.search).get('demo') === '1';
const store = createStore({ demo: isDemo });

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

// Makes an element with safe text.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

// Shows a red message at the top of the page (for problems like a full phone).
function showAlert(key) {
  const box = $('app-alert');
  box.textContent = t(key);
  box.hidden = false;
}

// Saves to the phone. In demo mode nothing is written (and that is fine).
function persist() {
  if (store.isDemo) return true;
  const ok = store.save();
  if (!ok) showAlert('common.saveFailed');
  return ok;
}

// Phones set to Arabic may type ٣ instead of 3. Turn those digits into 0-9.
function toAsciiDigits(text) {
  return text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}

// Reads a whole number from a box.
// Returns { value } when fine, { value: null } when empty and allowed,
// or { error } with a message to show.
function readWholeNumber(input, { min, max }, { optional = false, emptyValue = null } = {}) {
  const raw = toAsciiDigits(input.value).trim();
  if (raw === '') {
    if (optional) return { value: emptyValue, empty: true };
    return { error: t('err.range', { min, max }), empty: true };
  }
  const n = /^\d+$/.test(raw) ? Number(raw) : NaN;
  if (!Number.isInteger(n) || n < min || n > max) return { error: t('err.range', { min, max }) };
  return { value: n };
}

// Shows (or hides, with message = null) the red message under one box.
function setFieldError(input, message) {
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  const box = $(`${input.id}-error`);
  if (box) {
    box.textContent = message ?? '';
    box.hidden = !message;
  }
}

// Same for a group of radio buttons.
function setGroupError(id, message) {
  const box = $(id);
  box.textContent = message ?? '';
  box.hidden = !message;
}

function setFormError(id, message) {
  const box = $(id);
  box.textContent = message ?? '';
  box.hidden = !message;
}

function radioValue(name) {
  const checked = document.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : null;
}

function setRadio(name, value) {
  for (const input of document.querySelectorAll(`input[name="${name}"]`)) {
    input.checked = input.value === value;
  }
}

// Puts the cursor in the first box with a problem, so it is easy to fix.
function focusFirstError(form) {
  const bad = form.querySelector('[aria-invalid="true"]');
  if (bad) bad.focus();
}

function hasConsent() {
  const c = store.state.consent;
  return store.isDemo || Boolean(c?.parentOk && c?.understood);
}

// ---------------------------------------------------------------------------
// Words on the page (from src/strings.js)
// ---------------------------------------------------------------------------

function applyStrings() {
  document.documentElement.lang = t('meta.lang');
  document.documentElement.dir = t('meta.dir');
  for (const node of document.querySelectorAll('[data-s]')) {
    node.textContent = t(node.dataset.s);
  }
  for (const node of document.querySelectorAll('[data-s-aria-label]')) {
    node.setAttribute('aria-label', t(node.dataset.sAriaLabel));
  }
  // The + and - buttons only show a symbol, so they get a spoken label.
  for (const button of document.querySelectorAll('[data-counter]')) {
    const label = t(button.dataset.counter === 'bottlesOpened' ? 'trip.bottleLabel' : 'trip.jugLabel');
    const key = Number(button.dataset.delta) > 0 ? 'trip.add' : 'trip.remove';
    button.setAttribute('aria-label', t(key, { label }));
  }
  $('p-cooking-hint').textContent = t('plan.perDayHint', { n: formatNumber(CONSTANTS.cooking.value) });
  $('p-washing-hint').textContent = t('plan.perDayHint', { n: formatNumber(CONSTANTS.washing.value) });
}

// ---------------------------------------------------------------------------
// Moving between screens (#welcome, #plan, ...)
// ---------------------------------------------------------------------------

let flashText = null;

// Go to a screen, optionally with a short message to show there.
function go(screen, message = null) {
  flashText = message;
  if (location.hash === `#${screen}`) route();
  else location.hash = `#${screen}`;
}

// Some screens only make sense after earlier steps, so we send people to
// the step they still need.
function pickScreen(wanted) {
  const trip = store.state.trip;
  if (wanted === 'sources') return 'sources';
  if (!hasConsent()) return 'welcome';
  if (!wanted) {
    // Opened with no #screen: pick the most useful one.
    if (!trip) return 'plan';
    if (trip.end) return 'results';
    if (!trip.baseline) return 'before';
    return 'trip';
  }
  if (!trip && NEEDS_TRIP.includes(wanted)) return 'plan';
  if (wanted === 'results' && !trip.end) return 'after';
  return wanted;
}

function route({ moveFocus = true } = {}) {
  const fromHash = location.hash.replace('#', '');
  const wanted = SCREENS.includes(fromHash) ? fromHash : null;
  const screen = pickScreen(wanted);
  if (screen !== wanted) {
    // Fix the address bar without adding an extra Back step.
    history.replaceState(null, '', `${location.pathname}${location.search}#${screen}`);
  }
  showScreen(screen, moveFocus);
}

const RENDER = {
  welcome: renderWelcome,
  plan: renderPlan,
  before: renderBefore,
  trip: renderTrip,
  after: renderAfter,
  results: renderResults,
  sources: renderSources,
};

function showScreen(name, moveFocus) {
  for (const screen of SCREENS) $(`screen-${screen}`).hidden = screen !== name;
  RENDER[name]();
  updateSteps(name);
  updateTripChip();
  document.title = t('common.title', { screen: t(name === 'sources' ? 'nav.sources' : `step.${name}`) });

  const flash = $('flash');
  flash.textContent = flashText ?? '';
  flash.hidden = !flashText;
  flashText = null;

  if (moveFocus) {
    // Move to the top and put screen-reader focus on the new heading.
    window.scrollTo(0, 0);
    $(`screen-${name}`).querySelector('h1').focus({ preventScroll: true });
  }
}

function stepDone(step) {
  const trip = store.state.trip;
  if (step === 'welcome') return hasConsent();
  if (step === 'plan') return Boolean(trip);
  if (step === 'before') return Boolean(trip?.baseline);
  if (step === 'trip' || step === 'after') return Boolean(trip?.end);
  return false;
}

function updateSteps(current) {
  for (const link of document.querySelectorAll('[data-step]')) {
    const step = link.dataset.step;
    link.classList.toggle('done', stepDone(step));
    if (step === current) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
}

function updateTripChip() {
  const chip = $('trip-chip');
  const code = store.state.trip?.code;
  chip.hidden = !code;
  chip.textContent = code ?? '';
  if (code) chip.setAttribute('aria-label', `${t('trip.code')}: ${code}`);
}

// ---------------------------------------------------------------------------
// 1. Welcome + consent
// ---------------------------------------------------------------------------

function renderWelcome() {
  const c = store.state.consent;
  $('w-parent').checked = Boolean(c?.parentOk);
  $('w-understood').checked = Boolean(c?.understood);
  setFormError('w-error', null);
}

$('form-welcome').addEventListener('submit', (event) => {
  event.preventDefault();
  const parentOk = $('w-parent').checked;
  const understood = $('w-understood').checked;
  if (!parentOk || !understood) {
    setFormError('w-error', t('welcome.needBoth'));
    return;
  }
  // Keep the first time they agreed; don't overwrite it on every visit.
  if (!store.state.consent?.at) {
    store.state.consent = { parentOk, understood, at: new Date().toISOString() };
    persist();
  }
  go('plan');
});

// ---------------------------------------------------------------------------
// 2. Plan your water
// ---------------------------------------------------------------------------

function fillPlanForm(plan) {
  $('p-people').value = plan.people ?? '';
  $('p-days').value = plan.days ?? '';
  setRadio('weather', plan.weather === 'hot' ? 'hot' : 'normal');
  $('p-cooking').checked = plan.cooking !== false;
  $('p-washing').checked = plan.washing !== false;
  $('p-extra').value = plan.extraLitresPerPersonDay ?? 0;
}

// Reads the plan form. Shows a box's error only if it has something typed
// in it, or if `showAll` is true (when the Start button is pressed).
function readPlanForm(showAll) {
  const fields = [
    ['p-people', LIMITS.people, {}],
    ['p-days', LIMITS.days, {}],
    ['p-extra', LIMITS.extraLitres, { optional: true, emptyValue: 0 }],
  ];
  const values = {};
  let ok = true;
  for (const [id, limits, options] of fields) {
    const result = readWholeNumber($(id), limits, options);
    if (result.error) ok = false;
    const show = result.error && (showAll || !result.empty);
    setFieldError($(id), show ? result.error : null);
    values[id] = result.value;
  }
  if (!ok) return null;
  return {
    people: values['p-people'],
    days: values['p-days'],
    weather: radioValue('weather') === 'hot' ? 'hot' : 'normal',
    cooking: $('p-cooking').checked,
    washing: $('p-washing').checked,
    extraLitresPerPersonDay: values['p-extra'],
  };
}

// One row of the "How we worked it out" list.
function breakdownRow(label, litres, className) {
  const row = el('li', className);
  row.append(el('span', null, label), el('span', 'amount', t('common.litres', { n: formatNumber(litres) })));
  return row;
}

function renderPlanResult(plan, r) {
  const card = $('plan-result');
  card.replaceChildren();
  card.append(el('h2', null, t('plan.resultTitle')));

  const head = el('div', 'headline');
  head.append(
    el('p', 'big-label', t('plan.totalLabel')),
    el('p', 'big', t('common.litres', { n: formatNumber(r.totalLitres) })),
    el('p', 'big-label', t('plan.jugsLabel', { jugLitres: formatNumber(r.jugLitres) })),
    el('p', 'big', formatNumber(r.jugs, 0)),
    el('p', 'hint', t('plan.jugsNote', { pct: Math.round(CONSTANTS.reserve.value * 100) })),
  );
  card.append(head);
  card.append(el('p', 'note warn strong', t('plan.minimum')));
  if (plan.weather === 'hot') {
    card.append(el('p', 'note warn', t('plan.hotNote', { n: formatNumber(CONSTANTS.drinkingHot.value) })));
  }

  // How we worked it out
  const drinkingKey = plan.weather === 'hot' ? 'drinkingHot' : 'drinkingNormal';
  card.append(el('h3', null, t('plan.breakdownTitle')));
  const list = el('ul', 'breakdown');
  list.append(breakdownRow(t('plan.rowDrinking', { perDay: formatNumber(r.drinkingPerPersonDay), cite: t(`const.${drinkingKey}.cite`) }), r.drinkingLitres));
  if (plan.cooking) list.append(breakdownRow(t('plan.rowCooking', { perDay: formatNumber(r.cookingPerPersonDay), cite: t('const.cooking.cite') }), r.cookingLitres));
  if (plan.washing) list.append(breakdownRow(t('plan.rowWashing', { perDay: formatNumber(r.washingPerPersonDay), cite: t('const.washing.cite') }), r.washingLitres));
  if (r.extraPerPersonDay > 0) list.append(breakdownRow(t('plan.rowExtra', { perDay: formatNumber(r.extraPerPersonDay) }), r.extraLitres));
  list.append(breakdownRow(t('plan.rowReserve', { pct: Math.round(CONSTANTS.reserve.value * 100), cite: t('const.reserve.cite') }), r.reserveLitres));
  list.append(breakdownRow(t('plan.rowTotal', { people: plan.people, days: plan.days }), r.totalLitres, 'total'));
  card.append(list);

  // Drinking water vs small bottles, and the money
  card.append(el('h3', null, t('plan.drinkingTitle', { litres: formatNumber(r.drinkingLitres) })));
  card.append(el('p', 'hint', t('plan.drinkingWhy')));
  card.append(el('p', 'strong', t('plan.bottles', {
    n: formatNumber(r.smallBottlesEquivalent, 0),
    ml: Math.round(CONSTANTS.smallBottleLitres.value * 1000),
  })));
  const money = el('ul', 'money');
  money.append(
    el('li', null, t('plan.costBottles', {
      n: formatNumber(r.smallBottlesEquivalent, 0),
      price: formatMoney(CONSTANTS.priceSmallBottle.value),
      total: formatMoney(r.costSmallBottlesAED),
    })),
    el('li', null, t('plan.costRefills', {
      n: formatNumber(r.drinkingJugRefills, 0),
      price: formatMoney(CONSTANTS.priceJugRefill.value),
      total: formatMoney(r.costJugRefillsAED),
    })),
  );
  card.append(money);

  let saving;
  if (r.savingRefillOnlyAED > 0) saving = t('plan.saving', { n: formatMoney(r.savingRefillOnlyAED) });
  else if (r.savingRefillOnlyAED < 0) {
    saving = t('plan.savingNegative', { n: formatMoney(-r.savingRefillOnlyAED), bottles: formatNumber(r.smallBottlesEquivalent, 0) });
  } else saving = t('plan.savingZero');
  card.append(el('p', 'strong', saving));
  card.append(el('p', null, t('plan.newJugs', { n: formatNumber(r.drinkingJugRefills, 0), total: formatMoney(r.costNewJugsAED) })));

  const prices = el('p', 'hint', `${t('plan.prices', { date: formatDate(CONSTANTS.priceSmallBottle.checked) })} `);
  const link = el('a', null, t('plan.seeSources'));
  link.href = '#sources';
  prices.append(link);
  card.append(prices);
}

// Runs every time a plan box changes.
function updatePlanPreview(showAll = false) {
  const plan = readPlanForm(showAll);
  if (!plan) {
    const card = $('plan-result');
    card.replaceChildren(el('h2', null, t('plan.resultTitle')), el('p', null, t('plan.empty')));
    return null;
  }
  const result = planWater(plan);
  renderPlanResult(plan, result);
  return { plan, result };
}

// "start" = no trip yet, "update" = trip in progress, "new" = last trip finished.
function startMode() {
  const trip = store.state.trip;
  if (!trip) return 'start';
  return trip.end ? 'new' : 'update';
}

function renderPlan() {
  const trip = store.state.trip;
  if (trip?.plan) fillPlanForm(trip.plan);
  setFormError('plan-error', null);
  updatePlanPreview();

  const mode = startMode();
  const button = $('plan-start');
  const note = $('plan-start-note');
  if (mode === 'start') button.textContent = t('plan.start');
  if (mode === 'update') button.textContent = t('plan.update', { code: trip.code });
  if (mode === 'new') button.textContent = t('plan.startNew');
  note.hidden = mode !== 'new';
  note.textContent = mode === 'new' ? t('plan.startNewNote', { code: trip.code }) : '';
}

$('form-plan').addEventListener('input', () => updatePlanPreview());
$('form-plan').addEventListener('change', () => updatePlanPreview());
// Pressing Enter/Go on the phone keyboard should not start the trip by itself.
$('form-plan').addEventListener('submit', (event) => {
  event.preventDefault();
  document.activeElement?.blur();
});

// Trip codes must not repeat on this phone.
function uniqueTripCode() {
  const used = new Set(store.state.pastTrips.map((trip) => trip.code));
  let code = newTripCode();
  for (let tries = 0; used.has(code) && tries < 20; tries += 1) code = newTripCode();
  return code;
}

$('plan-start').addEventListener('click', () => {
  const ready = updatePlanPreview(true);
  if (!ready) {
    setFormError('plan-error', t('err.fixBoxes'));
    focusFirstError($('form-plan'));
    return;
  }
  setFormError('plan-error', null);
  const { plan, result } = ready;
  const state = store.state;
  const mode = startMode();

  if (mode === 'update') {
    // Same trip, new plan: keep the code, the counts and the last-trip answers.
    state.trip.plan = plan;
    state.trip.planResult = result;
    persist();
    go(state.trip.baseline ? 'trip' : 'before', t('plan.updated', { code: state.trip.code }));
    return;
  }
  if (mode === 'new') {
    // The finished trip can't be sent after this, so check first.
    if (!window.confirm(t('results.newTripConfirm'))) return;
    state.pastTrips.push(state.trip); // keep the finished trip
  }
  state.trip = createTrip({ code: uniqueTripCode(), plan, planResult: result });
  persist();
  go('before', t('plan.started', { code: state.trip.code }));
});

// ---------------------------------------------------------------------------
// 3. Before you go (last trip)
// ---------------------------------------------------------------------------

function renderBefore() {
  const b = store.state.trip.baseline;
  $('b-people').value = b?.people ?? '';
  $('b-days').value = b?.days ?? '';
  $('b-bottles').value = b?.bottles ?? '';
  setRadio('sureness', b?.sureness ?? null);
  for (const id of ['b-people', 'b-days', 'b-bottles']) setFieldError($(id), null);
  setGroupError('b-sureness-error', null);
  setFormError('b-error', null);
}

$('form-before').addEventListener('submit', (event) => {
  event.preventDefault();
  const people = readWholeNumber($('b-people'), LIMITS.people);
  const days = readWholeNumber($('b-days'), LIMITS.days);
  const bottles = readWholeNumber($('b-bottles'), LIMITS.bottles);
  const sureness = radioValue('sureness');
  setFieldError($('b-people'), people.error ?? null);
  setFieldError($('b-days'), days.error ?? null);
  setFieldError($('b-bottles'), bottles.error ?? null);
  setGroupError('b-sureness-error', sureness ? null : t('err.choose'));

  if (people.error || days.error || bottles.error || !sureness) {
    setFormError('b-error', t('err.fixBoxes'));
    focusFirstError($('form-before'));
    return;
  }
  store.state.trip.baseline = { people: people.value, days: days.value, bottles: bottles.value, sureness };
  persist();
  go('trip', t('before.saved'));
});

// ---------------------------------------------------------------------------
// 4. On the trip (two big counters)
// ---------------------------------------------------------------------------

function renderCounters() {
  const counters = store.state.trip.counters;
  $('t-bottles').textContent = formatNumber(counters.bottlesOpened ?? 0, 0);
  $('t-jugs').textContent = formatNumber(counters.jugFills ?? 0, 0);
}

function renderTrip() {
  const trip = store.state.trip;
  $('t-code').textContent = trip.code;
  $('t-planned').textContent = t('trip.planned', {
    jugs: formatNumber(trip.planResult?.jugs ?? null, 0),
    litres: formatNumber(trip.planResult?.totalLitres ?? null),
  });
  $('t-baseline-missing').hidden = Boolean(trip.baseline);
  renderCounters();
}

for (const button of document.querySelectorAll('[data-counter]')) {
  button.addEventListener('click', () => {
    const trip = store.state.trip;
    if (!trip) return;
    const key = button.dataset.counter;
    const current = Number.isInteger(trip.counters[key]) ? trip.counters[key] : 0;
    // Never below 0, never silly big.
    trip.counters[key] = Math.min(LIMITS.bottles.max, Math.max(0, current + Number(button.dataset.delta)));
    persist(); // counts save instantly, on every tap
    renderCounters();
  });
}

// ---------------------------------------------------------------------------
// 5. After the trip
// ---------------------------------------------------------------------------

function renderAfter() {
  const trip = store.state.trip;
  const end = trip.end;
  // Start from the plan: most families come as planned, so one tap less.
  $('a-people').value = end?.actualPeople ?? trip.plan?.people ?? '';
  $('a-days').value = end?.actualDays ?? trip.plan?.days ?? '';
  $('a-rubbish').value = end?.bottlesInRubbish ?? '';
  $('a-jugs').value = end?.jugsUsed ?? '';
  setRadio('refilled', end ? (end.refilledDuringTrip ? 'yes' : 'no') : null);
  $('a-place').value = end?.refillPlace ?? '';
  setRadio('again', end?.useAgain ?? null);
  $('a-annoying').value = end?.annoying ?? '';
  $('a-other').value = end?.other ?? '';
  for (const id of ['a-people', 'a-days', 'a-rubbish', 'a-jugs']) setFieldError($(id), null);
  setGroupError('a-refilled-error', null);
  setGroupError('a-again-error', null);
  setFormError('a-error', null);
}

$('form-after').addEventListener('submit', (event) => {
  event.preventDefault();
  // Empty rubbish box = "not counted" (null), which is NOT the same as 0.
  const people = readWholeNumber($('a-people'), LIMITS.people);
  const days = readWholeNumber($('a-days'), LIMITS.days);
  const rubbish = readWholeNumber($('a-rubbish'), LIMITS.bottles, { optional: true, emptyValue: null });
  const jugs = readWholeNumber($('a-jugs'), LIMITS.jugs);
  const refilled = radioValue('refilled');
  const again = radioValue('again');
  setFieldError($('a-people'), people.error ?? null);
  setFieldError($('a-days'), days.error ?? null);
  setFieldError($('a-rubbish'), rubbish.error ?? null);
  setFieldError($('a-jugs'), jugs.error ?? null);
  setGroupError('a-refilled-error', refilled ? null : t('err.choose'));
  setGroupError('a-again-error', again ? null : t('err.choose'));

  if (people.error || days.error || rubbish.error || jugs.error || !refilled || !again) {
    setFormError('a-error', t('err.fixBoxes'));
    focusFirstError($('form-after'));
    return;
  }
  const trip = store.state.trip;
  trip.end = {
    actualPeople: people.value,
    actualDays: days.value,
    bottlesInRubbish: rubbish.value,
    jugsUsed: jugs.value,
    refilledDuringTrip: refilled === 'yes',
    refillPlace: refilled === 'yes' ? $('a-place').value.trim().slice(0, 60) : '',
    useAgain: again,
    annoying: $('a-annoying').value.trim().slice(0, 500),
    other: $('a-other').value.trim().slice(0, 500),
    finishedAt: trip.end?.finishedAt ?? new Date().toISOString(),
  };
  persist();
  go('results');
});

// ---------------------------------------------------------------------------
// 6. Results
// ---------------------------------------------------------------------------

function stat(label, value, unit) {
  const box = el('div', 'stat');
  box.append(el('p', 'stat-label', label), el('p', 'stat-value', value));
  if (unit) box.append(el('p', 'stat-unit', unit));
  return box;
}

function changeText(pct) {
  if (pct === null) return t('results.unknown');
  if (pct < 0) return t('results.fewer', { n: formatNumber(-pct, 0) });
  if (pct > 0) return t('results.more', { n: formatNumber(pct, 0) });
  return t('results.same');
}

function avoidedText(n) {
  if (n === null) return t('results.unknown');
  if (n < 0) return t('results.avoidedMore', { n: formatNumber(-n, 0) });
  return formatNumber(n, 0);
}

function savedText(aed) {
  if (aed === null) return t('results.unknown');
  if (aed <= 0) return t('results.none');
  return t('common.aed', { n: formatMoney(aed) });
}

function renderResults() {
  const trip = store.state.trip;
  const r = tripResults(trip);
  const body = $('results-body');
  body.replaceChildren();

  let verdictClass = 'verdict unknown';
  if (r.claimHeld === true) verdictClass = 'verdict held';
  if (r.claimHeld === false) verdictClass = 'verdict not-held';
  body.append(el('p', verdictClass, r.sentence));

  const stats = el('div', 'stats');
  const unit = t('results.unit');
  stats.append(
    stat(t('results.before'), formatNumber(r.beforePerPersonDay, 2), unit),
    stat(t('results.now'), formatNumber(r.nowPerPersonDay, 2), unit),
    stat(t('results.change'), changeText(r.changePct)),
    stat(t('results.avoided'), avoidedText(r.bottlesAvoided)),
    stat(t('results.saved'), savedText(r.aedSavedEstimate)),
  );
  body.append(stats);

  let countLine = t('results.countMissing');
  if (r.countSource === 'rubbish') countLine = t('results.countRubbish');
  if (r.countSource === 'counter') countLine = t('results.countCounter');
  body.append(el('p', 'hint', countLine), el('p', 'hint', t('results.savedNote')));

  $('r-preview').textContent = toShareText(trip, r);
  $('r-status').textContent = '';
  $('r-manual').hidden = true;
  // Demo data is never sent or copied for the evidence sheet.
  $('r-send').disabled = store.isDemo;
  $('r-copy').disabled = store.isDemo;
  $('r-demo-note').hidden = !store.isDemo;
}

// Copies text. Returns true if it worked.
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the older way
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

// Last resort: show the text in a box so the person can copy it by hand.
function showManualCopy(text) {
  const area = $('r-manual');
  area.value = text;
  area.hidden = false;
  area.focus();
  area.select();
  $('r-status').textContent = t('results.copyManual');
}

$('r-send').addEventListener('click', async () => {
  if (store.isDemo) return;
  const text = toShareText(store.state.trip);
  const status = $('r-status');
  // 1. The phone's own share menu (WhatsApp, email, ...)
  if (navigator.share) {
    try {
      await navigator.share({ text });
      status.textContent = t('results.shared');
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return; // they closed the share menu
    }
  }
  // 2. WhatsApp link with no phone number: they choose the chat.
  const whatsapp = window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  if (whatsapp) {
    whatsapp.opener = null;
    status.textContent = t('results.openedWhatsApp');
    return;
  }
  // 3. Copy to the clipboard.
  if (await copyText(text)) {
    status.textContent = t('results.copied');
    return;
  }
  showManualCopy(text);
});

$('r-copy').addEventListener('click', async () => {
  if (store.isDemo) return;
  const row = toCsvRow(store.state.trip);
  if (await copyText(row)) $('r-status').textContent = t('results.rowCopied');
  else showManualCopy(row);
});

$('r-new').addEventListener('click', () => {
  if (!window.confirm(t('results.newTripConfirm'))) return;
  const state = store.state;
  state.pastTrips.push(state.trip);
  state.trip = null;
  persist();
  go('plan');
});

// ---------------------------------------------------------------------------
// 7. Sources and about
// ---------------------------------------------------------------------------

function constantValueText(key, c) {
  if (key === 'reserve' || key === 'claimTarget') return formatNumber(c.value * 100, 0);
  if (key.startsWith('price')) return formatMoney(c.value);
  return formatNumber(c.value, 2);
}

function labelledLine(label, value) {
  const p = el('p', 'source-line');
  p.append(el('span', 'source-key', `${label}: `));
  if (value instanceof Node) p.append(value);
  else p.append(document.createTextNode(value));
  return p;
}

function renderSources() {
  const list = $('sources-list');
  list.replaceChildren();
  for (const [key, c] of Object.entries(CONSTANTS)) {
    const item = el('li', 'card source');
    item.append(
      el('h3', null, t(`const.${key}.label`)),
      el('p', 'source-value', t(`const.${key}.value`, { v: constantValueText(key, c) })),
      el('p', null, t(`const.${key}.note`)),
    );
    let sourceNode = document.createTextNode(c.source);
    if (c.url) {
      sourceNode = el('a', null, c.source);
      sourceNode.href = c.url;
      sourceNode.target = '_blank';
      sourceNode.rel = 'noopener noreferrer';
    }
    item.append(
      labelledLine(t('sources.from'), sourceNode),
      labelledLine(t('sources.where'), c.where),
      labelledLine(t('sources.checked'), formatDate(c.checked)),
      el('p', 'hint', t(`sources.basis.${c.basis}`)),
    );
    list.append(item);
  }
  $('about-version').textContent = t('about.version', { v: APP_VERSION });
  $('about-past').textContent = t('about.pastTrips', { n: store.state.pastTrips.length });
  $('delete-all').disabled = store.isDemo;
  $('delete-demo-note').hidden = !store.isDemo;
  $('delete-status').textContent = '';
}

$('delete-all').addEventListener('click', () => {
  if (store.isDemo) return;
  if (!window.confirm(t('delete.confirm'))) return;
  if (!store.clearAll()) {
    showAlert('common.saveFailed');
    return;
  }
  for (const form of document.querySelectorAll('form')) form.reset();
  go('welcome', t('delete.done'));
});

// ---------------------------------------------------------------------------
// Start the app
// ---------------------------------------------------------------------------

// If anything breaks, say so on screen instead of failing silently.
window.addEventListener('error', () => showAlert('app.error'));
window.addEventListener('unhandledrejection', () => showAlert('app.error'));

applyStrings();
$('demo-banner').hidden = !store.isDemo;
window.addEventListener('hashchange', () => route());
route({ moveFocus: false });

// Offline support: the service worker keeps a copy of the app's own files.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Not fatal: the app still works online (for example on plain http).
  });
}

// Lets automated checks (and curious judges) see that the app started.
document.documentElement.dataset.ready = '1';
