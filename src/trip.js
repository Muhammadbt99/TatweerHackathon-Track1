// Trip logic: trip codes, results, the share message and the CSV row.
// Pure functions: no screen and no storage, so they can be tested.
//
// Rule for results: never show NaN or Infinity. A missing number is
// `null`, and the screen shows "not entered" instead.

import { CONSTANTS, APP_VERSION, LIMITS } from './constants.js';
import { t, formatNumber, formatMoney } from './strings.js';
import { otherName, kindLabel } from './litter-name.js';

// No 0/O or 1/I, so a code read out loud or copied by hand can't be mixed up.
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// randomFn is passed in so tests can use a fixed "random" number.
export function newTripCode(randomFn = Math.random) {
  let code = 'RC-';
  for (let i = 0; i < 4; i += 1) {
    let index = Math.floor(Number(randomFn()) * CODE_ALPHABET.length);
    // A random function should give 0 <= r < 1; stay safe if it doesn't.
    if (!Number.isFinite(index) || index < 0) index = 0;
    if (index > CODE_ALPHABET.length - 1) index = CODE_ALPHABET.length - 1;
    code += CODE_ALPHABET[index];
  }
  return code;
}

// A new trip, made when the family presses "Start this trip".
export function createTrip({ code, plan, planResult, now = new Date().toISOString() }) {
  return {
    code,
    createdAt: now,
    plan,
    planResult,
    baseline: null,
    counters: { bottlesOpened: 0, jugFills: 0 },
    end: null,
  };
}

// Answers to "Where do you usually camp?" on the Last trip screen.
// Extra info about who tested the app; it is not used in the results.
export const CAMP_REGIONS = ['liwa', 'dhafra', 'other-emirate', 'none'];

// --- small helpers -------------------------------------------------------

// A count is a whole number 0 or more. Anything else (empty box, text,
// NaN) means "missing" and becomes null. Note: 0 is a real count!
function countOrNull(x) {
  return Number.isInteger(x) && x >= 0 ? x : null;
}

// People and days must be 1 or more, or we would divide by zero.
function positiveOrNull(x) {
  return Number.isInteger(x) && x > 0 ? x : null;
}

const round2 = (x) => Math.round(x * 100) / 100;

// Only one of the four known answers; anything else (old trips, typos) is null.
export function campRegionOrNull(x) {
  return CAMP_REGIONS.includes(x) ? x : null;
}

// --- the two counters on the trip ------------------------------------------

// One tap on a counter: delta is +1 (Add one) or -1 (Undo).
// `key` is 'bottlesOpened' or 'jugFills'; `day` is today as 'YYYY-MM-DD'
// (from localDate), so the screen can also show "Today: 4".
// It changes the trip and returns the new total.
//
// - The total never goes below 0 or above the bottles limit.
// - counterDays keeps the taps of each day: { '2026-12-12': { jugFills: 5 } }.
//   Trips saved before this existed simply have no counterDays.
// - Undo when today is already 0 (for example a mistake made yesterday)
//   still takes one off the total, but today stays at 0.
export function tapCounter(trip, key, delta, day) {
  if (!trip.counters || typeof trip.counters !== 'object') trip.counters = {};
  const before = countOrNull(trip.counters[key]) ?? 0;
  const after = Math.min(LIMITS.bottles.max, Math.max(0, before + delta));
  trip.counters[key] = after;
  const change = after - before; // 0 when we were already at the end
  if (change !== 0 && /^\d{4}-\d{2}-\d{2}$/.test(String(day))) {
    const days = trip.counterDays && typeof trip.counterDays === 'object' ? trip.counterDays : {};
    const today = { ...days[day] };
    today[key] = Math.max(0, (countOrNull(today[key]) ?? 0) + change);
    trip.counterDays = { ...days, [day]: today };
  }
  return after;
}

// How many taps on one counter happened on `day`. Never more than the
// total, in case something else changed the total.
export function todayCount(trip, key, day) {
  const today = countOrNull(trip?.counterDays?.[day]?.[key]) ?? 0;
  const total = countOrNull(trip?.counters?.[key]) ?? 0;
  return Math.min(today, total);
}

// --- results -------------------------------------------------------------

export function tripResults(trip) {
  const plan = trip?.plan ?? {};
  const baseline = trip?.baseline ?? {};
  const counters = trip?.counters ?? {};
  const end = trip?.end ?? {};

  // People and days on THIS trip: what really happened (typed on the After
  // screen) when we have it, otherwise the plan. Without this, a family that
  // planned 2 days but stayed 1 would look like it used half the bottles.
  const actualPeople = positiveOrNull(end.actualPeople);
  const actualDays = positiveOrNull(end.actualDays);
  const nowPeople = actualPeople ?? positiveOrNull(plan.people);
  const nowDays = actualDays ?? positiveOrNull(plan.days);
  const basePeople = positiveOrNull(baseline.people);
  const baseDays = positiveOrNull(baseline.days);
  const baseBottles = countOrNull(baseline.bottles);

  // Which count drives the results: the empties in the rubbish at the end
  // is the main measure. If it is missing, use the on-trip counter.
  const rubbish = countOrNull(end.bottlesInRubbish);
  const counter = countOrNull(counters.bottlesOpened);
  let countSource = null;
  let bottlesNow = null;
  if (rubbish !== null) {
    countSource = 'rubbish';
    bottlesNow = rubbish;
  } else if (counter !== null) {
    countSource = 'counter';
    bottlesNow = counter;
  }

  const hasBefore = basePeople !== null && baseDays !== null && baseBottles !== null;
  const hasNow = nowPeople !== null && nowDays !== null && bottlesNow !== null;

  // Bottles per person per day = bottles / (people x days).
  const beforeRaw = hasBefore ? baseBottles / (basePeople * baseDays) : null;
  const nowRaw = hasNow ? bottlesNow / (nowPeople * nowDays) : null;

  // To compare two "per person per day" numbers without decimals, we
  // cross-multiply: now/(nP*nD) vs before/(bP*bD) becomes
  // now*bP*bD vs before*nP*nD. All whole numbers, so no rounding errors.
  let changePct = null;
  let claimHeld = null;
  if (hasBefore && hasNow && baseBottles > 0) {
    const nowScaled = bottlesNow * basePeople * baseDays;
    const beforeScaled = baseBottles * nowPeople * nowDays;
    // Math.trunc rounds toward zero, so 49.9% fewer shows as 49%, never as
    // a 50% that the claim did not really reach.
    changePct = Math.trunc((100 * (nowScaled - beforeScaled)) / beforeScaled);
    // Claim: this trip is at most 50% of the last trip (at least 50% fewer).
    const keepPct = Math.round((1 - CONSTANTS.claimTarget.value) * 100);
    claimHeld = nowScaled * 100 <= beforeScaled * keepPct;
  }

  // Bottles avoided: how many the old habit would have used on THIS trip
  // (same people and days), minus how many were really used.
  // It can be negative if the family used more bottles than before.
  let bottlesAvoided = null;
  if (hasBefore && hasNow) {
    bottlesAvoided = Math.round(beforeRaw * nowPeople * nowDays - bottlesNow);
  }

  // Money: each small bottle not bought saves its price, but the same half
  // litre from a jug refill costs a little. In fils (1 AED = 100 fils):
  // 99 - 1155 x 0.5 / 18.9 = about 68 fils saved per bottle avoided.
  let aedSavedEstimate = null;
  if (bottlesAvoided !== null) {
    const bottleFils = Math.round(CONSTANTS.priceSmallBottle.value * 100);
    const refillFils = Math.round(CONSTANTS.priceJugRefill.value * 100);
    const jugFilsPerBottle = (refillFils * CONSTANTS.smallBottleLitres.value) / CONSTANTS.jugLitres.value;
    aedSavedEstimate = Math.round(bottlesAvoided * (bottleFils - jugFilsPerBottle)) / 100;
  }

  return {
    beforePerPersonDay: beforeRaw === null ? null : round2(beforeRaw),
    nowPerPersonDay: nowRaw === null ? null : round2(nowRaw),
    changePct,
    bottlesAvoided,
    claimHeld,
    aedSavedEstimate,
    sentence: claimSentence({ hasBefore, hasNow, baseBottles, changePct, claimHeld, firstTrip: baseline.sureness === 'first' }),
    countSource,
    bottlesCounted: bottlesNow,
    // The last trip as the family typed it, so the screen can show the raw
    // numbers behind the percentage ("40 bottles -> 9 bottles").
    beforeBottles: hasBefore ? baseBottles : null,
    beforePeople: hasBefore ? basePeople : null,
    beforeDays: hasBefore ? baseDays : null,
    // Which people and days the "now" numbers used, so the screen can say
    // "1 day (planned 2)". usedActual is true when either came from the After screen.
    nowPeople,
    nowDays,
    usedActual: actualPeople !== null || actualDays !== null,
  };
}

// --- the live goal on the Camp screen ---------------------------------------

// The most small bottles this trip can have and still keep the claim (at
// least 50% fewer per person per day than the last trip). It is the same
// test as claimHeld in tripResults: now*bP*bD*100 <= before*nP*nD*keepPct,
// solved for `now` and rounded DOWN, so the Camp bar and the Result can
// never disagree. Whole numbers only, so there are no rounding errors.
// Returns null when there is no usable last trip. A last trip with 0 bottles
// also gives null: there is nothing to cut (the Result says so too).
export function goalBottles({ lastBottles, lastPeople, lastDays, people, days }) {
  const before = countOrNull(lastBottles);
  const basePeople = positiveOrNull(lastPeople);
  const baseDays = positiveOrNull(lastDays);
  const nowPeople = positiveOrNull(people);
  const nowDays = positiveOrNull(days);
  if (before === null || before === 0) return null;
  if (basePeople === null || baseDays === null || nowPeople === null || nowDays === null) return null;
  const keepPct = Math.round((1 - CONSTANTS.claimTarget.value) * 100);
  const top = before * nowPeople * nowDays * keepPct;
  const bottom = 100 * basePeople * baseDays;
  return (top - (top % bottom)) / bottom;
}

// Where the family stands against the goal, for the bar:
//   { goal, bottles, state } or null when there is no goal to show.
// state: 'under' (calm), 'close' (75% of the goal or more, still within it),
// 'over' (more bottles than the goal). People and days are the ones the
// Result uses: what really happened if the trip is finished, else the plan.
// "bottles" is the Camp counter, so it matches the big number on screen.
export function goalProgress(trip) {
  const plan = trip?.plan ?? {};
  const baseline = trip?.baseline ?? {};
  const end = trip?.end ?? {};
  const goal = goalBottles({
    lastBottles: baseline.bottles,
    lastPeople: baseline.people,
    lastDays: baseline.days,
    people: positiveOrNull(end.actualPeople) ?? plan.people,
    days: positiveOrNull(end.actualDays) ?? plan.days,
  });
  if (goal === null) return null;
  const bottles = countOrNull(trip?.counters?.bottlesOpened) ?? 0;
  let state = 'under';
  if (bottles > goal) state = 'over';
  else if (goal > 0 && bottles * 4 >= goal * 3) state = 'close';
  return { goal, bottles, state };
}

// A finished trip in this app is the next trip's "last trip": its counted
// numbers fill the sheet, so a family never types them twice.
// The newest finished trip, from the current one and every past trip kept
// on this phone, as a "last trip" answer. null when none was finished.
export function latestFinishedTrip(trip, pastTrips = []) {
  const finished = [trip, ...pastTrips].filter((x) => x?.end && lastTripFromApp(x));
  finished.sort((a, b) => String(b.end.finishedAt ?? '').localeCompare(String(a.end.finishedAt ?? '')));
  return finished[0] ? lastTripFromApp(finished[0]) : null;
}

export function lastTripFromApp(trip) {
  if (!trip?.end) return null;
  const r = tripResults(trip);
  if (r.nowPeople === null || r.nowDays === null || r.bottlesCounted === null) return null;
  return {
    people: r.nowPeople, days: r.nowDays, bottles: r.bottlesCounted, sureness: 'counted',
    campRegion: campRegionOrNull(trip.baseline?.campRegion), otherDrinks: null,
  };
}

// One honest sentence about the 50% claim, for every possible case.
function claimSentence({ hasBefore, hasNow, baseBottles, changePct, claimHeld, firstTrip = false }) {
  if (!hasNow) return t('result.sentenceNoNow');
  if (!hasBefore) return t(firstTrip ? 'result.sentenceFirstTrip' : 'result.sentenceNoBefore');
  if (baseBottles === 0) return t('result.sentenceZeroBefore');
  if (claimHeld) return t('result.sentenceHeld', { n: Math.abs(changePct) });
  if (changePct < 0) return t('result.sentenceFewer', { n: Math.abs(changePct) });
  if (changePct === 0) return t('result.sentenceSame');
  return t('result.sentenceMore', { n: changePct });
}

// --- share text (WhatsApp) -------------------------------------------------

function yesNo(value) {
  if (value === true) return t('common.yes');
  if (value === false) return t('common.no');
  return t('common.notEntered');
}

function answerText(value) {
  if (value === 'yes') return t('common.yes');
  if (value === 'maybe') return t('common.maybe');
  if (value === 'no') return t('common.no');
  return t('common.notEntered');
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

// Short plain text to send to the team. Only the trip code, numbers and
// the family's own feedback answers: no names, phones or places they live.
export function toShareText(trip, results) {
  const plan = trip?.plan ?? {};
  const baseline = trip?.baseline ?? {};
  const counters = trip?.counters ?? {};
  const end = trip?.end ?? {};
  const r = results ?? tripResults(trip);

  const weather = plan.weather === 'hot' ? t('share.weatherHot') : t('share.weatherNormal');
  const sureness = baseline.sureness ? t(`sureness.${baseline.sureness}`) : t('common.notEntered');
  let source = t('common.notEntered');
  if (r.countSource === 'rubbish') source = t('share.sourceRubbish');
  if (r.countSource === 'counter') source = t('share.sourceCounter');

  const region = campRegionOrNull(baseline.campRegion);

  let refilled = yesNo(end.refilledDuringTrip ?? null);
  const place = cleanText(end.refillPlace);
  if (end.refilledDuringTrip === true && place) refilled += ` (${place})`;

  const lines = [
    t('share.title', { code: trip?.code ?? '' }),
    t('share.thisTrip', { people: r.nowPeople ?? '?', days: r.nowDays ?? '?', weather }),
    t('share.before', { n: formatNumber(r.beforePerPersonDay, 2), sureness }),
    t('share.now', { n: formatNumber(r.nowPerPersonDay, 2), source }),
    t('share.change', { n: formatNumber(r.changePct, 0) }),
    t('share.avoided', { n: formatNumber(r.bottlesAvoided, 0) }),
    t('share.saved', { n: formatMoney(r.aedSavedEstimate) }),
    t('share.claim', { answer: r.claimHeld === null ? t('share.cantTell') : yesNo(r.claimHeld) }),
    t('share.jugs', {
      planned: formatNumber(trip?.planResult?.jugs ?? null, 0),
      used: formatNumber(end.jugsUsed ?? null, 0),
    }),
    t('share.counters', {
      bottles: formatNumber(counters.bottlesOpened ?? null, 0),
      fills: formatNumber(counters.jugFills ?? null, 0),
    }),
    t('share.refilled', { answer: refilled }),
    t('share.useAgain', { answer: answerText(end.useAgain) }),
    // Extra info, not part of the claim (the results never use these).
    t('share.campRegion', { answer: region ? t(`region.${region}`) : t('common.notEntered') }),
  ];
  // The team may type a spreadsheet row from this message by hand, so say
  // what was planned when it differs from what really happened.
  if (r.nowPeople !== (plan.people ?? null) || r.nowDays !== (plan.days ?? null)) {
    lines.splice(2, 0, t('share.planned', { people: plan.people ?? '?', days: plan.days ?? '?' }));
  }
  const rubbish = [
    ['juiceSoda', end.otherDrinksInRubbish], ['bags', end.litter?.bags], ['foodPacks', end.litter?.foodPacks],
    ['charcoalWood', end.litter?.charcoalWood], ['other', end.litter?.other],
  ].filter(([, n]) => countOrNull(n) !== null);
  if (rubbish.length > 0) {
    lines.push(t('share.litter', { list: rubbish.map(([kind, n]) => `${kindLabel(kind, otherName(end))} ${formatNumber(n, 0)}`).join(t('common.comma')) }));
  }
  lines.push(t('share.version', { v: APP_VERSION }));
  // Version 1 had two comment boxes; version 2 has one.
  for (const comment of [cleanText(end.annoying), cleanText(end.other)]) {
    if (comment) lines.push(t('share.comment', { text: comment }));
  }
  return lines.join('\n');
}

// --- CSV row (matches evidence/results-template.csv) -----------------------

// people and days = the PLAN; actual_people and actual_days = what really
// happened (typed when the trip is finished). The results use the actual ones.
// app_version = the app version that made the row.
// Everything after app_version is extra info, NOT part of the 50% claim. New
// columns always go at the end, so rows pasted before they existed still fit.
// (Version 2 no longer asks baseline_other_drinks: the cell is blank.)
export const CSV_COLUMNS = [
  'trip_code', 'group', 'test_date', 'people', 'days',
  'actual_people', 'actual_days', 'weather',
  'planned_litres', 'planned_jugs', 'baseline_people', 'baseline_days',
  'baseline_bottles', 'baseline_sureness', 'bottles_opened_counter',
  'jug_fills_counter', 'bottles_in_rubbish', 'jugs_used',
  'refilled_during_trip', 'count_source', 'before_per_person_day',
  'now_per_person_day', 'change_pct', 'bottles_avoided', 'claim_held',
  'use_again', 'app_version',
  'camp_region', 'baseline_other_drinks', 'other_drinks_in_rubbish',
  'litter_bags', 'litter_food_packs', 'litter_charcoal_wood', 'litter_other',
];

export const CSV_HEADER = CSV_COLUMNS.join(',');

// Turns one value into safe CSV text.
// - null / missing -> empty cell
// - true / false   -> yes / no
// - text with a comma, quote or new line is wrapped in quotes, and
//   quotes inside are doubled ("" ), which is the CSV rule.
// - text starting with = + - @ gets a ' in front, so a spreadsheet never
//   runs it as a formula. (Real numbers like -66 are not text, so they
//   stay as numbers.)
export function csvCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  if (typeof value === 'boolean') return value ? 'yes' : 'no';
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

// The date of the trip in the phone's own time zone (YYYY-MM-DD).
// toISOString() would use London time and can show the wrong day in the UAE.
export function localDate(iso) {
  const d = new Date(iso);
  if (typeof iso !== 'string' || Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function toCsvRow(trip, results) {
  const plan = trip?.plan ?? {};
  const baseline = trip?.baseline ?? {};
  const counters = trip?.counters ?? {};
  const end = trip?.end ?? {};
  const r = results ?? tripResults(trip);

  const values = {
    trip_code: trip?.code,
    group: 'app',
    test_date: localDate(end.finishedAt ?? trip?.createdAt),
    people: plan.people,
    days: plan.days,
    actual_people: end.actualPeople,
    actual_days: end.actualDays,
    weather: plan.weather,
    planned_litres: trip?.planResult?.totalLitres,
    planned_jugs: trip?.planResult?.jugs,
    baseline_people: baseline.people,
    baseline_days: baseline.days,
    baseline_bottles: baseline.bottles,
    baseline_sureness: baseline.sureness,
    bottles_opened_counter: counters.bottlesOpened,
    jug_fills_counter: counters.jugFills,
    bottles_in_rubbish: end.bottlesInRubbish,
    jugs_used: end.jugsUsed,
    refilled_during_trip: end.refilledDuringTrip,
    count_source: r.countSource,
    before_per_person_day: r.beforePerPersonDay,
    now_per_person_day: r.nowPerPersonDay,
    change_pct: r.changePct,
    bottles_avoided: r.bottlesAvoided,
    claim_held: r.claimHeld,
    use_again: end.useAgain,
    app_version: APP_VERSION,
    camp_region: campRegionOrNull(baseline.campRegion),
    baseline_other_drinks: countOrNull(baseline.otherDrinks),
    other_drinks_in_rubbish: countOrNull(end.otherDrinksInRubbish),
    litter_bags: countOrNull(end.litter?.bags),
    litter_food_packs: countOrNull(end.litter?.foodPacks),
    litter_charcoal_wood: countOrNull(end.litter?.charcoalWood),
    litter_other: countOrNull(end.litter?.other),
  };
  return CSV_COLUMNS.map((column) => csvCell(values[column])).join(',');
}
