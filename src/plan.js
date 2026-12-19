// planWater: how much water a camping family should bring, in big jugs.
// Pure function: no screen, no storage, so it is easy to test.
//
// Why millilitres and fils? Computers store decimals like 18.9 slightly
// wrong (207.9 / 18.9 gives 11.000000000000002, which would round UP to
// 12 jugs). Whole numbers are exact, so we add up whole millilitres and
// whole fils (1 AED = 100 fils) and only turn them back into litres and
// dirhams at the very end.

import { CONSTANTS, LIMITS } from './constants.js';

const ML_PER_LITRE = 1000;
const FILS_PER_AED = 100;

const toMl = (litres) => Math.round(litres * ML_PER_LITRE);
const toFils = (aed) => Math.round(aed * FILS_PER_AED);
const toLitres = (ml) => ml / ML_PER_LITRE;
const toAed = (fils) => fils / FILS_PER_AED;

// Throws a RangeError that also says which input was wrong (err.field),
// so the screen can show the message next to the right box.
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

export function planWater({
  people,
  days,
  weather,
  cooking = true,
  washing = true,
  extraLitresPerPersonDay = 0,
  guests = 0, // people who visit for an evening, counted once each for the whole trip
  reserve = CONSTANTS.reserve.value,
} = {}) {
  // 1. Check the inputs. Bad input must never become a wrong plan.
  checkWholeNumber('people', people, LIMITS.people);
  checkWholeNumber('days', days, LIMITS.days);
  if (weather !== 'normal' && weather !== 'hot') {
    throw fail('weather', `weather must be "normal" or "hot" (got ${String(weather)})`);
  }
  if (typeof cooking !== 'boolean') throw fail('cooking', 'cooking must be true or false');
  if (typeof washing !== 'boolean') throw fail('washing', 'washing must be true or false');
  checkWholeNumber('extraLitresPerPersonDay', extraLitresPerPersonDay, LIMITS.extraLitres);
  checkWholeNumber('guests', guests, LIMITS.guests);
  if (typeof reserve !== 'number' || !Number.isFinite(reserve) || reserve < 0 || reserve > 0.5) {
    throw fail('reserve', `reserve must be a number from 0 to 0.5 (got ${String(reserve)})`);
  }

  // 2. Millilitres per person per day for each use (WHO figures, see constants.js).
  const drinkingKey = weather === 'hot' ? 'drinkingHot' : 'drinkingNormal';
  const drinkingMl = toMl(CONSTANTS[drinkingKey].value);
  const cookingMl = cooking ? toMl(CONSTANTS.cooking.value) : 0;
  const washingMl = washing ? toMl(CONSTANTS.washing.value) : 0;
  const extraMl = toMl(extraLitresPerPersonDay);

  // 3. Multiply by everyone and every day.
  const personDays = people * days;
  const drinkingTotalMl = drinkingMl * personDays;
  const cookingTotalMl = cookingMl * personDays;
  const washingTotalMl = washingMl * personDays;
  const extraTotalMl = extraMl * personDays;
  const guestTotalMl = toMl(CONSTANTS.guestWater.value) * guests;
  const subtotalMl = drinkingTotalMl + cookingTotalMl + washingTotalMl + extraTotalMl + guestTotalMl;

  // 4. Add the spill and waste reserve (WHO TN9 Box 9.2: 10%).
  const reserveMl = Math.round(subtotalMl * reserve);
  const totalMl = subtotalMl + reserveMl;

  // 5. Big jugs, always rounded UP: you can't bring 3.7 jugs.
  const jugMl = toMl(CONSTANTS.jugLitres.value);
  const jugs = Math.ceil(totalMl / jugMl);

  // 6. Money comparison uses DRINKING water only, because only drinking
  //    water would otherwise come in small bottles.
  const bottleMl = toMl(CONSTANTS.smallBottleLitres.value);
  const smallBottlesEquivalent = Math.ceil(drinkingTotalMl / bottleMl);
  const drinkingJugRefills = Math.ceil(drinkingTotalMl / jugMl);
  const costSmallBottlesFils = smallBottlesEquivalent * toFils(CONSTANTS.priceSmallBottle.value);
  const costJugRefillsFils = drinkingJugRefills * toFils(CONSTANTS.priceJugRefill.value);
  // One-time cost if the family has no empty jugs to swap yet (they keep them).
  const costNewJugsFils = drinkingJugRefills * toFils(CONSTANTS.priceEmptyJug.value);
  // Can be negative on very small trips: then small bottles are cheaper,
  // and the screen says so honestly.
  const savingRefillOnlyFils = costSmallBottlesFils - costJugRefillsFils;

  const sourcesUsed = [drinkingKey];
  if (cooking) sourcesUsed.push('cooking');
  if (washing) sourcesUsed.push('washing');
  if (guests > 0) sourcesUsed.push('guestWater');
  sourcesUsed.push('reserve', 'jugLitres', 'smallBottleLitres',
    'priceSmallBottle', 'priceJugRefill', 'priceEmptyJug');

  return {
    drinkingPerPersonDay: toLitres(drinkingMl),
    cookingPerPersonDay: toLitres(cookingMl),
    washingPerPersonDay: toLitres(washingMl),
    extraPerPersonDay: toLitres(extraMl),
    litresPerPersonDay: toLitres(drinkingMl + cookingMl + washingMl + extraMl),
    drinkingLitres: toLitres(drinkingTotalMl),
    cookingLitres: toLitres(cookingTotalMl),
    washingLitres: toLitres(washingTotalMl),
    extraLitres: toLitres(extraTotalMl),
    guestLitres: toLitres(guestTotalMl),
    subtotalLitres: toLitres(subtotalMl),
    reserveLitres: toLitres(reserveMl),
    totalLitres: toLitres(totalMl),
    jugs,
    jugLitres: toLitres(jugMl),
    smallBottlesEquivalent,
    drinkingJugRefills,
    costSmallBottlesAED: toAed(costSmallBottlesFils),
    costJugRefillsAED: toAed(costJugRefillsFils),
    costNewJugsAED: toAed(costNewJugsFils),
    savingRefillOnlyAED: toAed(savingRefillOnlyFils),
    sourcesUsed,
  };
}
