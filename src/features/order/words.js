// The words of the order check, built from a checkOrder() answer.
// Plain text only (no page), so the tests can read every line in English
// and Arabic and make sure none says NaN, undefined or a {placeholder}.

import { t, plural, formatNumber, formatDate, languageInfo } from '../../strings.js';
import { CONSTANTS } from '../../constants.js';
import { MEDIUM_BOTTLE_LITRES } from './check.js';

const litres = (n) => formatNumber(n, 1);

// "a, b and c" in the chosen language (Arabic joins with و).
function joinList(items) {
  return new Intl.ListFormat(languageInfo().locale, { type: 'conjunction' }).format(items);
}

// The parts the trip total is made of, as the Plan screen counts them.
export function includedParts(check) {
  return [
    t('order.partDrinking'),
    check.cooking && t('order.partCooking'),
    check.washing && t('order.partWashing'),
    t('order.partReserve', { pct: Math.round(CONSTANTS.reserve.value * 100) }),
  ].filter(Boolean);
}

// The big answer: a headline and the sentences under it.
export function answerWords(check) {
  const lines = [];
  if (check.status === 'short') {
    lines.push(t('order.shortBy', { n: litres(check.shortLitres) }), plural('order.addJugs', check.addJugs));
  } else if (check.status === 'extra') {
    lines.push(t('order.extraBy', { n: litres(check.extraLitres) }));
    lines.push(check.spareSmallBottles > 0 ? plural('order.spareSmall', check.spareSmallBottles) : t('order.extraKeep'));
  } else if (check.spareSmallBottles > 0) {
    // Enough, but some small bottles are not needed: say so plainly.
    lines.push(t('order.spare', { n: litres(check.extraLitres) }), plural('order.spareSmall', check.spareSmallBottles));
  } else if (check.extraLitres > 0) {
    lines.push(t('order.spareJugs', { n: litres(check.extraLitres) }));
  }
  return {
    status: check.status,
    headline: t(`order.${check.status}`),
    lines,
    compare: t('order.compare', { bought: litres(check.boughtLitres), needed: litres(check.neededLitres) }),
    includes: t('order.includes', { list: joinList(includedParts(check)) }),
  };
}

// "Same water in big jugs instead of small bottles" (drinking water only).
// Null when nothing has been typed in yet.
export function swapWords(check) {
  const b = check.bought;
  if (b.jugs + b.smallBottles + b.mediumBottles === 0) return null;
  if (check.swapSmallBottles === 0) return { text: t('order.noSmall'), hint: null };
  return {
    text: plural('order.swap', check.swapSmallBottles),
    hint: t('order.swapJugs', { n: formatNumber(check.swapJugs, 0) }),
  };
}

// The rows of "How we worked it out", the same sum as the Plan screen.
export function sumRows(trip, check) {
  const r = check.plan;
  const cite = (key) => t(`const.${key}.cite`);
  return [
    { words: t('plan.rowDrinking', { perDay: formatNumber(r.drinkingPerPersonDay), cite: cite(trip.weather === 'hot' ? 'drinkingHot' : 'drinkingNormal') }), litres: r.drinkingLitres },
    check.cooking && { words: t('plan.rowCooking', { perDay: formatNumber(r.cookingPerPersonDay), cite: cite('cooking') }), litres: r.cookingLitres },
    check.washing && { words: t('plan.rowWashing', { perDay: formatNumber(r.washingPerPersonDay), cite: cite('washing') }), litres: r.washingLitres },
    { words: t('plan.rowReserve', { pct: Math.round(CONSTANTS.reserve.value * 100), cite: cite('reserve') }), litres: r.reserveLitres },
    { words: t('plan.rowTotal'), litres: r.totalLitres, isTotal: true },
  ].filter(Boolean).map((row) => ({ ...row, text: t('common.litres', { n: litres(row.litres) }) }));
}

// How the answer is decided, in plain words.
export function ruleWords(check) {
  return [
    t('order.rule', { needed: litres(check.neededLitres), cap: litres(check.plannedJugsLitres) }),
    t('order.rounding'),
  ];
}

// "Sources: WHO Technical Note 9, Table 9.1; ... Checked 8 Dec 2026."
export function sourcesLine(trip) {
  const keys = [trip.weather === 'hot' ? 'drinkingHot' : 'drinkingNormal', 'cooking', 'washing', 'reserve', 'jugLitres', 'smallBottleLitres'];
  const cites = [...new Set(keys.map((key) => t(`const.${key}.cite`)))];
  return t('order.sources', { list: cites.join(t('order.sourcesJoin')), date: formatDate(CONSTANTS.drinkingNormal.checked) });
}

// The short printable plan for a group trip, one line each.
export function printLines(trip, check) {
  const b = check.bought;
  const answer = answerWords(check);
  const bought = b.jugs + b.smallBottles + b.mediumBottles > 0;
  return {
    title: t('order.printTitle'),
    trip: t('order.printTrip', {
      people: plural('result.people', trip.people),
      days: plural('result.days', trip.days),
      weather: t(trip.weather === 'hot' ? 'plan.weatherHot' : 'plan.weatherNormal'),
    }),
    jugs: plural('order.printJugs', check.plan.jugs),
    litres: t('order.printLitres', { n: litres(check.plan.totalLitres) }),
    rows: sumRows(trip, check),
    order: bought && t('order.printBuying', {
      jugs: formatNumber(b.jugs, 0), small: formatNumber(b.smallBottles, 0), medium: formatNumber(b.mediumBottles, 0),
      smallSize: Math.round(CONSTANTS.smallBottleLitres.value * 1000), mediumSize: formatNumber(MEDIUM_BOTTLE_LITRES),
    }),
    answer: bought && t('order.printAnswer', { headline: answer.headline, lines: answer.lines.join(' ') }).trim(),
    minimum: t(trip.weather === 'hot' ? 'plan.minimumHot' : 'plan.minimum'),
    sources: sourcesLine(trip),
    madeWith: t('order.madeWith'),
  };
}
