// CAMP CHALLENGE: badges that make counting fun for kids and families, so
// they keep counting all trip long.
//
// ============================================================================
// THE KEY RULE (it protects the team's evidence):
//   Badges reward COUNTING, USING THE JUGS, FINISHING and HONESTY.
//   They NEVER reward a low number of plastic bottles: no "zero bottle day",
//   no "fewer bottles" badge, no ranking by % cut. Otherwise families would
//   round their counts down and our evidence would be worthless.
//   The rules are in badges.js; this file only draws them. It never reads
//   the trip's results (% change, bottles avoided). A test checks both.
// ============================================================================
//
// Where it shows:
//   - "On the trip": badges so far, the next badge, and a small celebration
//     when one is earned (the only animation; off under reduced motion).
//   - Results: the badges earned on this trip.
//   - "My badges" (#challenge-badges, in the menu): every badge in a grid.
// What it saves: the day log (see day-log.js) in this feature's own box,
// "refillcamp.feature.challenge". In demo mode that box only lives in
// memory (src/ui/storage.js), so demo badges are never saved.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { card, note, linkButton } from '../../ui/components.js';
import { t, plural, formatNumber, languageInfo } from '../../strings.js';
import { BADGES, badgesFor, badgeCollection, earnedCount, nextBadge, newlyEarned, REFILL_REGULAR_FILLS } from './badges.js';
import { localDay, noteCounters, counterValues, cleanStore, entryFor, withEntry } from './day-log.js';
import { medal, miniMedal } from './medals.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

const ID = 'challenge';
const SCREEN = 'challenge-badges';
const TOTAL = BADGES.length;
const CHEER_MS = 30000; // the "New badge" message stays this long (the medal jumps only once)
const DEMO_DAY = '2026-12-12'; // the demo trip's first day (src/store.js)

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

// --- words ---------------------------------------------------------------------

const badgeName = (id) => t(`challenge.badge.${id}.name`);
// {n} is only used by Refill regular ("You counted 10 fills").
const badgeWhat = (id) => t(`challenge.badge.${id}.what`, { n: formatNumber(REFILL_REGULAR_FILLS, 0) });
const badgeHow = (id) => t(`challenge.badge.${id}.how`, { n: formatNumber(REFILL_REGULAR_FILLS, 0) });
const countText = (n) => t('challenge.progress', { n: formatNumber(n, 0), total: formatNumber(TOTAL, 0) });

const PROGRESS_KEYS = {
  'refill-regular': 'challenge.progressFills',
  'every-day': 'challenge.progressDays',
  'camel-friend': 'challenge.progressSteps',
};

// "6 of 10 fills so far", or null for badges without steps.
function progressText(badge) {
  const key = PROGRESS_KEYS[badge.id];
  if (!key || !badge.progress) return null;
  return t(key, { have: formatNumber(badge.progress.have, 0), need: formatNumber(badge.progress.need, 0) });
}

// "Planner, Honest count and Jug crew" (in the chosen language).
function listOfNames(ids) {
  const names = ids.map(badgeName);
  try {
    return new Intl.ListFormat(languageInfo().locale, { type: 'conjunction' }).format(names);
  } catch {
    return names.join(', ');
  }
}

// --- the day log -----------------------------------------------------------------

// Demo mode: a believable trip that counted on its first day only, so
// "Every-day counter" is still to earn (a judge who presses + earns it and
// sees the celebration). Every badge it already has counts as "seen", so
// nothing celebrates when the page opens.
export function demoEntry(trip) {
  const entry = { last: counterValues(trip), days: [DEMO_DAY], startedOn: DEMO_DAY, seen: [] };
  entry.seen = badgesFor(trip, entry).filter((b) => b.earned).map((b) => b.id);
  return entry;
}

// Brings one trip's day log up to date and works out its badges.
//   started   true on "On the trip" (the trip has begun)
//   markSeen  true where new badges are announced; returns them as `fresh`
// Saves only when something changed.
function updateTrip(ctx, trip, { started = false, markSeen = false } = {}) {
  const code = typeof trip?.code === 'string' && trip.code ? trip.code : null;
  if (!code) return { list: badgesFor(trip, null), fresh: [] };
  const box = ctx.featureStorage(ID);
  const store = cleanStore(box.get(null));
  const known = Boolean(store.trips[code]);
  const startFrom = known ? store.trips[code] : (ctx.isDemo ? demoEntry(trip) : null);

  const noted = noteCounters(startFrom, trip, localDay(), { started });
  let entry = noted.entry;
  const list = badgesFor(trip, entry);
  const fresh = markSeen ? newlyEarned(list, entry.seen) : [];
  if (fresh.length > 0) entry = { ...entry, seen: [...entry.seen, ...fresh] };
  if (noted.changed || fresh.length > 0 || !known) box.set(withEntry(store, code, entry));
  return { list, fresh };
}

// --- small pieces ------------------------------------------------------------------

// Ten little medals in a row: filled = earned, dashed ring = not yet.
// Hidden from screen readers: the "3 of 10 badges" line says the same.
function strip(list) {
  return h('ol', { class: 'ch-strip', 'aria-hidden': 'true' }, list.map((b) => h('li', {}, miniMedal(b.earned))));
}

function nextHint(badge) {
  const progress = progressText(badge);
  return h('div', { class: 'ch-next' },
    medal(badge.motif, { earned: false, size: 'mid' }),
    h('div', { class: 'ch-next-text' },
      h('p', { class: 'ch-next-name' }, t('challenge.next', { name: badgeName(badge.id) })),
      h('p', { class: 'ch-next-how' }, badgeHow(badge.id)),
      progress && h('p', { class: 'ch-progress' }, progress)));
}

function camelLine() {
  return h('p', { class: 'ch-camel' }, t('challenge.camelFact'), ' ', h('a', { href: '#sources' }, t('challenge.camelSource')));
}

const motifOf = (id) => BADGES.find((b) => b.id === id)?.motif;

// --- the celebration ---------------------------------------------------------------
// The trip box is drawn again after every counter tap. So the newest badges
// are kept here for a short while: the message stays, but the medal only
// jumps the first time (class "is-new"), not on every tap.
let cheer = null; // { code, ids, at, played }

function cheerBox(code) {
  if (!cheer || cheer.code !== code || Date.now() - cheer.at > CHEER_MS) return null;
  const isNew = !cheer.played;
  cheer.played = true;
  const { ids } = cheer;
  return h('div', { class: ['ch-cheer', isNew && 'is-new'], role: isNew ? 'status' : undefined },
    h('div', { class: 'ch-cheer-medals' }, ids.slice(-3).map((id) => medal(motifOf(id), { earned: true, size: 'mid' }))),
    h('div', { class: 'ch-cheer-text' },
      h('p', { class: 'ch-cheer-title' }, ids.length === 1
        ? t('challenge.newOne', { name: badgeName(ids[0]) })
        : t('challenge.newMany', { names: listOfNames(ids) })),
      ids.length === 1 && h('p', {}, badgeWhat(ids[0]))));
}

// --- the three places it shows -------------------------------------------------------

// On the trip: progress, the next badge and the celebration.
function tripBox(ctx) {
  const trip = ctx.trip;
  const { list, fresh } = updateTrip(ctx, trip, { started: true, markSeen: true });
  if (fresh.length > 0) cheer = { code: trip.code, ids: fresh, at: Date.now(), played: false };
  const next = nextBadge(list);
  return card({
    className: 'ch-card ch-trip',
    title: [miniMedal(true), h('span', {}, t('challenge.tripTitle'))],
    level: 'h2',
    children: [
      cheerBox(trip.code),
      h('p', { class: 'ch-count' }, countText(earnedCount(list))),
      strip(list),
      next
        ? nextHint(next)
        : h('p', { class: 'ch-done' }, icon('check'), h('span', {}, t('challenge.allDone'))),
      linkButton({ href: `#${SCREEN}`, label: t('challenge.seeAll'), iconEnd: 'arrow', className: 'ch-see-all' }),
    ],
  });
}

// On the Results screen: the badges this trip earned. It never looks at
// ctx.results (the % change): badges are not about the bottle numbers.
function resultsBox(ctx) {
  const trip = ctx.trip;
  const { list, fresh } = updateTrip(ctx, trip, { markSeen: true });
  const earned = list.filter((b) => b.earned);
  return card({
    className: 'ch-card ch-results',
    title: [miniMedal(true), h('span', {}, t('challenge.resultsTitle'))],
    level: 'h2',
    children: [
      h('p', { class: 'ch-count' }, countText(earned.length)),
      strip(list),
      earned.length > 0 && h('ul', { class: 'ch-earned' }, earned.map((b) => h('li', {},
        medal(b.motif, { earned: true, size: 'small' }),
        h('span', { class: 'ch-earned-text' },
          h('span', { class: 'ch-earned-name' }, badgeName(b.id)),
          fresh.includes(b.id) && h('span', { class: 'ch-new-tag' }, t('challenge.newTag')))))),
      earned.some((b) => b.id === 'camel-friend') && camelLine(),
      h('p', { class: 'hint' }, t('challenge.thanks')),
      linkButton({ href: `#${SCREEN}`, label: t('challenge.seeAll'), iconEnd: 'arrow', className: 'ch-see-all' }),
    ],
  });
}

// One badge on the "My badges" screen. `trips` = how many trips earned it;
// `now` = this badge on the current trip (for "6 of 10 fills so far").
function badgeCard({ id, motif, trips }, now) {
  const earned = trips > 0;
  const progress = !earned && now ? progressText(now) : null;
  return h('li', { class: ['card', 'ch-badge', earned ? 'is-earned' : 'is-locked'], 'data-badge': id },
    medal(motif, { earned, size: 'big' }),
    h('div', { class: 'ch-badge-text' },
      h('h3', { class: 'ch-badge-name' }, badgeName(id)),
      earned
        ? h('p', { class: 'ch-status is-earned' }, icon('check'), h('span', {}, trips > 1
          ? plural('challenge.earnedOn', trips, { n: formatNumber(trips, 0) })
          : t('challenge.earned')))
        : h('p', { class: 'ch-status is-locked' }, icon('lock'), h('span', {}, t('challenge.locked'))),
      earned
        ? h('p', {}, badgeWhat(id))
        : h('p', {}, h('strong', {}, t('challenge.howLabel')), ' ', badgeHow(id)),
      progress && h('p', { class: 'ch-progress' }, progress),
      id === 'camel-friend' && camelLine()));
}

// The "My badges" screen: every badge, earned on this trip or an earlier one.
function badgesScreen(ctx) {
  const trip = isObject(ctx.state.trip) ? ctx.state.trip : null;
  const current = trip ? updateTrip(ctx, trip) : null; // first, so the log is up to date
  const store = cleanStore(ctx.featureStorage(ID).get(null));
  const past = (Array.isArray(ctx.state.pastTrips) ? ctx.state.pastTrips : []).filter(isObject);
  const trips = [...past, ...(trip ? [trip] : [])].map((tr) => ({ trip: tr, entry: entryFor(store, tr.code) }));
  const collection = badgeCollection(trips);
  const collected = collection.filter((c) => c.trips > 0).length;

  return [
    h('header', { class: 'screen-head' },
      h('h1', {}, t('challenge.title')),
      h('p', { class: 'lede' }, t('challenge.intro'))),
    ctx.isDemo && note(t('challenge.demoNote')),
    h('div', { class: 'card ch-shelf' },
      past.length > 0 && h('p', { class: 'ch-count' }, t('challenge.allTrips', { n: formatNumber(collected, 0), total: formatNumber(TOTAL, 0) })),
      trip
        ? h('p', { class: past.length > 0 ? null : 'ch-count' }, t('challenge.thisTrip', { code: trip.code ?? '', n: formatNumber(earnedCount(current.list), 0), total: formatNumber(TOTAL, 0) }))
        : [h('p', {}, t('challenge.noTrip')), linkButton({ href: '#plan', label: t('challenge.planLink'), kind: 'primary', iconEnd: 'arrow' })],
      // The trophy shelf: all ten medals (the cards below say the same in words).
      h('ol', { class: 'ch-shelf-medals', 'aria-hidden': 'true' },
        collection.map((c) => h('li', {}, medal(c.motif, { earned: c.trips > 0, size: 'mid' }))))),
    note(t('challenge.rule'), { className: 'ch-rule' }),
    h('h2', { class: 'section-title ch-grid-title' }, t('challenge.gridTitle')),
    h('ul', { class: 'ch-grid' }, collection.map((c, i) => badgeCard(c, current?.list[i]))),
  ];
}

export default {
  id: ID,
  strings: { en, ar },
  styles: [new URL('./challenge.css', import.meta.url).href],

  tripWidgets: [{ id: 'challenge-trip', render: tripBox }],
  resultsWidgets: [{ id: 'challenge-results', render: resultsBox }],

  // The router only allows feature screens named "challenge" or
  // "challenge-...", so "My badges" lives at #challenge-badges.
  screens: [{
    id: SCREEN,
    titleKey: 'challenge.title',
    nav: true,
    iconName: 'tent',
    render: badgesScreen,
  }],

  // Every number the badges show, with its source (or "team choice").
  sources: [
    {
      value: 300,
      labelKey: 'challenge.srcCamelLabel',
      valueKey: 'challenge.srcCamelValue',
      noteKey: 'challenge.srcCamelNote',
      source: 'Eriksen, Lusher, Nixon and Wernery (2021), "The plight of camels eating plastic waste", Journal of Arid Environments 185:104374 (doi:10.1016/j.jaridenv.2020.104374)',
      url: 'https://agris.fao.org/search/en/providers/122535/records/65dfd6cd0f3e94b9e5dcaa36',
      where: 'Abstract: "of the more than 30,000 camels evaluated from the region since 2008, there have been 300 camels observed post-mortem with polybezoars in their stomach"',
      checked: '2026-12-08',
      basis: 'source',
    },
    {
      value: REFILL_REGULAR_FILLS,
      labelKey: 'challenge.srcFillsLabel',
      valueKey: 'challenge.srcFillsValue',
      noteKey: 'challenge.srcFillsNote',
      source: 'Refill Camp team: camp challenge badge rules',
      url: '',
      where: 'src/features/challenge/badges.js (REFILL_REGULAR_FILLS)',
      checked: '2026-12-08',
      basis: 'team choice',
    },
  ],
};
