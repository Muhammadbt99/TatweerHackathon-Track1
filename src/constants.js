// Every number the app uses lives here, next to where it came from.
// Rule: never invent a number. If a value is our own design choice,
// `basis` says "team choice" so the Sources screen can say so honestly.
//
// Each figure has: { value, unit, source, url, where, checked, basis }
//   source  = name of the document or shop page
//   url     = link to it
//   where   = the exact table/section, so a judge can find it quickly
//   checked = the date a team member (or helper) last opened the page
//   basis   = "source" (copied from the source) or "team choice"
// The plain-English explanation for each figure is in src/strings.js
// (key "const.<name>.note"), so it can be translated later.

// App version. Bump this AND CACHE_VERSION in sw.js on every release,
// so phones always pick up the newest files.
export const APP_VERSION = '2.23.9';

const WHO_TN9 = {
  source: 'WHO Technical Note 9: How much water is needed in emergencies (prepared for WHO by WEDC)',
  url: 'https://cdn.who.int/media/docs/default-source/wash-documents/who-tn-09-how-much-water-is-needed.pdf',
};

const WHO_2003 = {
  source: 'WHO (2003) Domestic Water Quantity, Service Level and Health (Howard and Bartram)',
  url: 'https://iris.who.int/server/api/core/bitstreams/c1461987-2c3f-4e63-8f4c-7e44498e5644/content',
};

const CARREFOUR_500ML = {
  source: 'Carrefour UAE: Al Ain Bottled Drinking Water, 500ml (product page)',
  url: 'https://www.carrefouruae.com/mafuae/en/still-water/al-ain-drinking-water-500ml/p/108814',
};

const AMAZON_REFILL = {
  source: 'Amazon.ae: Al Ain Water 5 Gallon (18.9 L) Refill only (with exchange of an empty Al Ain bottle)',
  url: 'https://www.amazon.ae/dp/B0B6D26Q14',
};

const AMAZON_EMPTY_JUG = {
  source: 'Amazon.ae: Al Ain Water 5 Gallon (18.9 L) (Empty bottle only)',
  url: 'https://www.amazon.ae/dp/B0B6CZ6YLT',
};

const CHECKED = '2026-12-08';

export const CONSTANTS = {
  // WHO TN9 Table 9.1 says survival (drinking and food) is 2.5 to 3 litres
  // per person per day, "depends on climate and individual physiology".
  // We use the top of the range because the trip is in the desert.
  drinkingNormal: {
    value: 3, unit: 'L per person per day', ...WHO_TN9,
    where: 'Table 9.1, "Survival (drinking and food)": 2.5 to 3 litres per day',
    checked: CHECKED, basis: 'team choice',
  },

  // WHO 2003, section 3.4: hydration "should be a minimum of 2 litres for
  // average adults in average conditions, rising to 4.5 litres per day under
  // conditions typically facing the most vulnerable in tropical climates
  // (see table 2 below) and higher in conditions of raised temperature
  // and/or excessive physical activity." Table 2 "Volumes of water required
  // for hydration", column "Manual labour in high temperatures": 4.5 litres
  // per day for female adults, male adults and children.
  // WHO does not tie 4.5 L to a temperature, and says needs can be higher,
  // so the app also tells people to drink more on hot days.
  drinkingHot: {
    value: 4.5, unit: 'L per person per day', ...WHO_2003,
    where: 'Section 3.4 and Table 2, column "Manual labour in high temperatures": 4.5 litres per day',
    checked: CHECKED, basis: 'source',
  },

  // WHO TN9 Table 9.1: basic cooking needs 3 to 6 litres per day.
  // We use the bottom of the range: it is a minimum, not a target.
  cooking: {
    value: 3, unit: 'L per person per day', ...WHO_TN9,
    where: 'Table 9.1, "Basic cooking needs": 3 to 6 litres per day',
    checked: CHECKED, basis: 'team choice',
  },

  // WHO TN9 Table 9.1: basic hygiene practices 2 to 6 litres per day.
  // Table 9.2 also gives mosques 2-5 litres per person per day for washing
  // and drinking, which is close to what wudu needs.
  washing: {
    value: 2, unit: 'L per person per day', ...WHO_TN9,
    where: 'Table 9.1, "Basic hygiene practices": 2 to 6 litres per day (Table 9.2: mosques 2-5 litres per person per day)',
    checked: CHECKED, basis: 'team choice',
  },

  // Water for one guest who visits for an evening: gahwa, tea and drinking.
  // We found no source for this number, so it is the team's own choice.
  guestWater: {
    value: 1, unit: 'L per guest per visit', source: 'Refill Camp team: our own choice', url: '',
    where: 'Enough for gahwa, tea and two cups of water',
    checked: '2026-12-19', basis: 'team choice',
  },

  // WHO TN9 Box 9.2 sample calculation: "Assume 10% wastage from spills,
  // leaks and waste". Using it for a family trip is our choice.
  reserve: {
    value: 0.10, unit: 'share of the total (10%)', ...WHO_TN9,
    where: 'Box 9.2 "A sample calculation": "Assume 10% wastage from spills, leaks and waste"',
    checked: CHECKED, basis: 'team choice',
  },

  // A 5 gallon jug holds 18.9 litres (named on the product page).
  jugLitres: {
    value: 18.9, unit: 'L per big jug', ...AMAZON_REFILL,
    where: 'Product title: 5 gallon (18.9 L)',
    checked: CHECKED, basis: 'source',
  },

  // A small bottle is 500 ml (the Carrefour product we priced).
  smallBottleLitres: {
    value: 0.5, unit: 'L per small bottle', ...CARREFOUR_500ML,
    where: 'Product title: 500 ml',
    checked: CHECKED, basis: 'source',
  },

  // Prices change. These were seen on the pages on the date below
  // (all three shop pages re-opened on 8 Dec 2026 and matched).
  priceSmallBottle: {
    value: 0.99, unit: 'AED per 500 ml bottle', ...CARREFOUR_500ML,
    where: 'Price shown on the product page',
    checked: CHECKED, basis: 'source',
  },
  priceJugRefill: {
    value: 11.55, unit: 'AED per 18.9 L refill', ...AMAZON_REFILL,
    where: 'Price shown on the product page (you hand back an empty Al Ain jug)',
    checked: CHECKED, basis: 'source',
  },
  priceEmptyJug: {
    value: 15.00, unit: 'AED per empty jug (one time)', ...AMAZON_EMPTY_JUG,
    where: 'Price shown on the product page',
    checked: CHECKED, basis: 'source',
  },

  // Our testable claim: at least 50% fewer single-use bottles per person
  // per day than on the last trip. This is the team's goal, not a fact.
  claimTarget: {
    value: 0.5, unit: 'share fewer bottles (50%)',
    source: 'Refill Camp team: our testable claim', url: '',
    where: 'README, "4. Testable claim"',
    checked: CHECKED, basis: 'team choice',
  },
};

// Allowed ranges for what people type. These are app rules (team choice),
// not facts: they stop typing mistakes like 400 people.
export const LIMITS = {
  people: { min: 1, max: 30 },
  days: { min: 1, max: 14 },
  extraLitres: { min: 0, max: 20 },
  guests: { min: 0, max: 60 },
  bottles: { min: 0, max: 5000 },
  jugs: { min: 0, max: 999 }, // more than the biggest plan the app can make (725)
  minutes: { min: 1, max: 480 },
};
