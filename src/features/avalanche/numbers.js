// The Bottle Avalanche's numbers. Pure: no page, no canvas, so the tests
// can check every case.
//
// All the maths is planWater() in src/plan.js. We only pick its DRINKING
// water figures, so the bottles and the jugs describe the same water:
//   bottles = smallBottlesEquivalent (drinking water in 500 ml bottles)
//   jugs    = drinkingJugRefills     (the same water in 18.9 L jugs)
// (planWater's `jugs` also counts cooking, washing and the spill reserve,
// which nobody buys in small bottles, so it is NOT used here.)

import { planWater } from '../../plan.js';
import { CONSTANTS } from '../../constants.js';

// More than this and each bottle (or jug) in the picture stands for several.
export const MAX_DRAWN_BOTTLES = 400;
export const MAX_DRAWN_JUGS = 12;
const SCALES = [1, 2, 5, 10, 20, 50, 100];

// How many real things one picture stands for, so we never draw more than `max`.
export function pictureScale(count, max) {
  return SCALES.find((k) => Math.ceil(count / k) <= max) ?? SCALES[SCALES.length - 1];
}

// How full each jug picture is (0 to 1): the water fills the first jug,
// then the next, so only the last one can be part full.
export function jugLevels({ litres, jugLitres, pictures, scale }) {
  const holds = jugLitres * scale;
  return Array.from({ length: pictures }, (_, i) => Math.min(1, Math.max(0, (litres - i * holds) / holds)));
}

export function avalancheNumbers({ people, days, weather }) {
  const r = planWater({ people, days, weather });
  const bottles = r.smallBottlesEquivalent;
  const jugs = r.drinkingJugRefills;
  const bottleScale = pictureScale(bottles, MAX_DRAWN_BOTTLES);
  const jugScale = pictureScale(jugs, MAX_DRAWN_JUGS);
  const jugsDrawn = Math.ceil(jugs / jugScale);
  return {
    people,
    days,
    weather,
    drinkingKey: weather === 'hot' ? 'drinkingHot' : 'drinkingNormal',
    perDay: r.drinkingPerPersonDay,
    litres: r.drinkingLitres,
    bottleLitres: CONSTANTS.smallBottleLitres.value,
    jugLitres: r.jugLitres,
    bottles,
    jugs,
    bottleScale,
    bottlesDrawn: Math.ceil(bottles / bottleScale),
    jugScale,
    jugsDrawn,
    jugLevels: jugLevels({ litres: r.drinkingLitres, jugLitres: r.jugLitres, pictures: jugsDrawn, scale: jugScale }),
  };
}

// The number on the counter once `landed` of the `drawn` bottles have
// landed. It never goes past the real total, and shows it exactly at the end.
export function counterAt({ landed, drawn, scale, total }) {
  if (landed >= drawn) return total;
  return Math.min(total, Math.max(0, landed) * scale);
}
