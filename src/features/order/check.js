// The order check's maths: is what a customer is buying enough water for
// their trip? Pure functions: no screen, no storage, so they are easy to test.
//
// The water a trip needs ALWAYS comes from planWater (src/plan.js), the same
// sum the Plan screen shows: drinking + cooking + washing + 10% for spills.
// This file only adds up what is being bought and compares the two.
//
// Like planWater, everything is added up in whole millilitres, so 18.9 L
// jugs never give rounding errors.

import { CONSTANTS, LIMITS } from '../../constants.js';
import { planWater } from '../../plan.js';

const ML_PER_LITRE = 1000;
const toMl = (litres) => Math.round(litres * ML_PER_LITRE);
const toLitres = (ml) => ml / ML_PER_LITRE;

// A 1.5 L bottle holds 1.5 L: the size is the bottle's name, so it is not a
// figure that needs a source. Only the 18.9 L jug and the 500 ml bottle
// come from constants.js (with their sources).
export const MEDIUM_BOTTLE_LITRES = 1.5;

// Allowed numbers on this screen (team choice, like LIMITS in constants.js).
// - "shop": a family at the counter, with the app's own limits (1-30 people).
// - "group": a school or club trip, up to 200 people. planWater stops at
//   LIMITS.people (30), so groupPlan below splits a big group into parts.
// The counts of things bought are high on purpose, so a big order still
// works: 200 people for 14 hot days need over 1,500 big jugs.
export const MODES = ['shop', 'group'];
export const ORDER_LIMITS = {
  shop: { people: LIMITS.people, days: LIMITS.days },
  group: { people: { min: 1, max: 200 }, days: LIMITS.days },
  jugs: { min: 0, max: 9999 },
  smallBottles: { min: 0, max: 99999 },
  mediumBottles: { min: 0, max: 99999 },
};

function fail(field, message) {
  const err = new RangeError(message);
  err.field = field;
  return err;
}

function checkWholeNumber(field, value, { min, max }) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw fail(field, `${field} must be a whole number from ${min} to ${max} (got ${String(value)})`);
  }
}

// planWater for any group size up to ORDER_LIMITS.group.people.
// Up to 30 people it IS planWater. Bigger groups are split into parts of at
// most 30 people (200 = 30+30+30+30+30+30+20), each part goes through
// planWater, and the litres are added up. Every person needs the same water,
// so this gives the same litres as one big sum. (Each person-day is a whole
// number of 500 ml steps, so the 10% reserve of each part is exact and
// nothing is lost when the parts are added.) The jugs and bottles are then
// rounded up once, for the whole group, the same way planWater does it.
export function groupPlan({ people, days, weather, cooking = true, washing = true } = {}) {
  checkWholeNumber('people', people, ORDER_LIMITS.group.people);
  if (people <= LIMITS.people.max) return planWater({ people, days, weather, cooking, washing });

  const parts = [];
  for (let left = people; left > 0; left -= LIMITS.people.max) {
    parts.push(planWater({ people: Math.min(left, LIMITS.people.max), days, weather, cooking, washing }));
  }
  const sumMl = (field) => parts.reduce((sum, part) => sum + toMl(part[field]), 0);
  const totalMl = sumMl('totalLitres');
  const drinkingMl = sumMl('drinkingLitres');
  const jugMl = toMl(CONSTANTS.jugLitres.value);
  const bottleMl = toMl(CONSTANTS.smallBottleLitres.value);
  const first = parts[0];
  return {
    drinkingPerPersonDay: first.drinkingPerPersonDay,
    cookingPerPersonDay: first.cookingPerPersonDay,
    washingPerPersonDay: first.washingPerPersonDay,
    litresPerPersonDay: first.litresPerPersonDay,
    drinkingLitres: toLitres(drinkingMl),
    cookingLitres: toLitres(sumMl('cookingLitres')),
    washingLitres: toLitres(sumMl('washingLitres')),
    subtotalLitres: toLitres(sumMl('subtotalLitres')),
    reserveLitres: toLitres(sumMl('reserveLitres')),
    totalLitres: toLitres(totalMl),
    jugs: Math.ceil(totalMl / jugMl),
    jugLitres: first.jugLitres,
    smallBottlesEquivalent: Math.ceil(drinkingMl / bottleMl),
    sourcesUsed: first.sourcesUsed,
  };
}

// Checks an order against the trip's water.
//   trip   { mode, people, days, weather, cooking, washing }
//   bought { jugs, smallBottles, mediumBottles }  (whole numbers, 0 is fine)
//
// The answer (status):
//   'short'   bought less than the planned total
//   'enough'  at least the planned total, and no more than the planned big
//             jugs hold. The Plan screen rounds UP to whole jugs, so buying
//             exactly what it says is always "enough", never "too much".
//   'extra'   more than the planned jugs hold
//
// Rounding for people to read: a shortage is rounded UP to 0.1 L and an
// extra is rounded DOWN to 0.1 L, so the app never makes a shortage look
// smaller (or an extra look bigger) than it is. Jugs to add are rounded up.
export function checkOrder(trip = {}, bought = {}) {
  const mode = trip.mode ?? 'shop';
  if (!MODES.includes(mode)) throw fail('mode', `mode must be "shop" or "group" (got ${String(mode)})`);
  checkWholeNumber('people', trip.people, ORDER_LIMITS[mode].people);
  checkWholeNumber('days', trip.days, ORDER_LIMITS[mode].days);
  const counts = { jugs: bought.jugs ?? 0, smallBottles: bought.smallBottles ?? 0, mediumBottles: bought.mediumBottles ?? 0 };
  for (const [field, value] of Object.entries(counts)) checkWholeNumber(field, value, ORDER_LIMITS[field]);

  const cooking = trip.cooking !== false;
  const washing = trip.washing !== false;
  const plan = groupPlan({ people: trip.people, days: trip.days, weather: trip.weather, cooking, washing });

  const jugMl = toMl(CONSTANTS.jugLitres.value);
  const smallMl = toMl(CONSTANTS.smallBottleLitres.value);
  const mediumMl = toMl(MEDIUM_BOTTLE_LITRES);
  const neededMl = toMl(plan.totalLitres);
  const plannedJugsMl = plan.jugs * jugMl;
  const boughtMl = counts.jugs * jugMl + counts.smallBottles * smallMl + counts.mediumBottles * mediumMl;

  let status = 'enough';
  if (boughtMl < neededMl) status = 'short';
  else if (boughtMl > plannedJugsMl) status = 'extra';

  const shortMl = Math.max(0, neededMl - boughtMl);
  const overMl = Math.max(0, boughtMl - neededMl);
  // Small bottles in this order that are not needed: they may come home
  // unopened, or be opened and thrown away half full. Counted for "enough"
  // too: an order of only small bottles can be enough and still have spares.
  const spareSmallBottles = Math.min(counts.smallBottles, Math.floor(overMl / smallMl));
  // Only drinking water would come in small bottles (like the Plan screen),
  // so at most the trip's drinking water can move from small bottles to jugs.
  const swapSmallBottles = Math.min(counts.smallBottles, plan.smallBottlesEquivalent);

  return {
    status,
    plan,
    cooking,
    washing,
    bought: counts,
    neededLitres: toLitres(neededMl),
    boughtLitres: toLitres(boughtMl),
    plannedJugsLitres: toLitres(plannedJugsMl),
    shortLitres: Math.ceil(shortMl / 100) / 10,
    extraLitres: Math.floor(overMl / 100) / 10,
    addJugs: Math.ceil(shortMl / jugMl),
    spareSmallBottles,
    swapSmallBottles,
    swapJugs: Math.ceil((swapSmallBottles * smallMl) / jugMl),
  };
}
