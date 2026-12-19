// "Start a kit group": the sums, with no page in them, so they are tested.
//
// Only prices we have seen in a shop are added up: the jugs and the pump.
// Cups and a carry handle are named but not priced, because we have not
// confirmed those prices (docs/sources.md).

import { CONSTANTS } from '../../constants.js';
import { planWater } from '../../plan.js';

export const FAMILIES = { min: 2, max: 60 };
export const FAMILIES_PER_KIT = 10 / 3; // team choice: 3 kits for about 10 families (docs/feasibility.md)
export const JUGS_PER_KIT = 2; // drinking water for a family of 4 or 5 for 2 days
export const PUMP_AED = 27.68; // Carrefour UAE, see the sources row in index.js
const EXAMPLE_TRIP = { people: 5, days: 2, weather: 'normal' };

const fils = (aed) => Math.round(aed * 100);

export function starterPlan(families) {
  if (!Number.isInteger(families) || families < FAMILIES.min || families > FAMILIES.max) return null;
  const kits = Math.ceil(families / FAMILIES_PER_KIT - 1e-9);
  const jugs = kits * JUGS_PER_KIT;
  const costFils = jugs * fils(CONSTANTS.priceEmptyJug.value) + kits * fils(PUMP_AED);
  // What one family of 5 keeps on one 2-day trip by refilling jugs.
  const savedFils = fils(planWater(EXAMPLE_TRIP).savingRefillOnlyAED);
  return {
    families, kits, jugs, pumps: kits,
    costAed: costFils / 100,
    perFamilyAed: costFils / families / 100,
    savedPerTripAed: savedFils / 100,
    tripsToPayBack: Math.ceil(costFils / savedFils),
  };
}
