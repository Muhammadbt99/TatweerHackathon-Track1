// Screen 6: Results (#results).
// Did this family throw away at least 50% fewer small bottles per person
// per day than on their last trip? Honest either way. The maths is in
// src/trip.js (tripResults); this file only shows it.

import { t, plural, formatNumber, formatMoney, languageInfo } from '../strings.js';
import { CONSTANTS } from '../constants.js';
import { tripResults, toShareText, toCsvRow } from '../trip.js';
import { h, byId } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, stat } from '../ui/components.js';
import { renderWidgets } from '../ui/features.js';
import { createBottlePile, pileCounts, oldHabitBottles } from './results-pile.js';

const claimPct = () => Math.round(CONSTANTS.claimTarget.value * 100);

// The big headline number and what it means.
function changeHeadline(r) {
  if (r.changePct === null) return { big: languageInfo().questionMark, words: t('results.changeUnknown') };
  if (r.changePct < 0) return { big: `${formatNumber(-r.changePct, 0)}%`, words: t('results.changeFewer') };
  if (r.changePct > 0) return { big: `${formatNumber(r.changePct, 0)}%`, words: t('results.changeMore') };
  return { big: '0%', words: t('results.changeSame') };
}

// The claim badge: a tick, a cross or a question mark, always with words.
function claimBadge(held) {
  if (held === true) return h('p', { class: 'claim-badge is-held' }, icon('check'), h('span', {}, t('results.claimHeld', { pct: claimPct() })));
  if (held === false) return h('p', { class: 'claim-badge is-not-held' }, icon('cross'), h('span', {}, t('results.claimNotHeld')));
  return h('p', { class: 'claim-badge is-unknown' }, icon('question'), h('span', {}, t('results.claimUnknown')));
}

// What the two number boxes show: { text, words }. `words` is true when the
// box shows words instead of a number (like "Not known yet"). We decide it
// from the value, not by reading the text, so it works in every language
// ("23.10 درهم" is still a number).
export function avoidedStat(n) {
  if (n === null) return { text: t('results.unknown'), words: true };
  if (n < 0) return { text: t('results.avoidedMore', { n: formatNumber(-n, 0) }), words: true };
  return { text: formatNumber(n, 0), words: false };
}

export function savedStat(aed) {
  if (aed === null) return { text: t('results.unknown'), words: true };
  if (aed <= 0) return { text: t('results.none'), words: true };
  return { text: t('common.aed', { n: formatMoney(aed) }), words: false };
}

// Good news in blue, bad news in pink, unknown in brown, and words in
// smaller type so they fit.
export function statLook(value, shown, name) {
  const look = [name];
  if (shown.words) look.push('is-words');
  if (value === null) look.push('is-unknown');
  else if (value < 0) look.push('is-bad');
  return look.join(' ');
}

// "4 people" or "1 day (planned 2)": the plan is shown only if it was different.
function sizePart(keyBase, now, planned) {
  const text = plural(keyBase, now, { n: formatNumber(now, 0) });
  if (!Number.isInteger(planned) || planned === now) return text;
  return `${text} ${t('results.planned', { n: formatNumber(planned, 0) })}`;
}

// "This trip: 4 people, 1 day (planned 2)". The results use the people and
// days from the After screen, so families can see which numbers were used.
export function tripSizeText(trip, r) {
  if (r.nowPeople === null || r.nowDays === null) return null;
  return t('results.tripSize', {
    people: sizePart('results.people', r.nowPeople, trip.plan?.people),
    days: sizePart('results.days', r.nowDays, trip.plan?.days),
  });
}

function pileCard(r) {
  const expected = oldHabitBottles(r);
  const counts = pileCounts({ expected, now: r.bottlesCounted });
  if (!counts) return { node: null, play: () => {} };
  const pile = createBottlePile(counts);
  const legend = h('ul', { class: 'pile-legend' },
    // With extra bottles, the solid ones are the old habit and the striped
    // ones are the extra; otherwise the solid ones are this trip's bottles.
    h('li', {}, h('span', { class: 'swatch swatch-bottle', 'aria-hidden': 'true' }), h('span', {}, counts.extra > 0
      ? t('results.legendOldHabit', { n: formatNumber(expected, 0) })
      : t('results.legendKept', { n: formatNumber(r.bottlesCounted, 0) }))),
    counts.avoided > 0 && h('li', {}, h('span', { class: 'swatch swatch-ghost', 'aria-hidden': 'true' }), h('span', {}, t('results.legendAvoided', { n: formatNumber(r.bottlesAvoided, 0) }))),
    counts.extra > 0 && h('li', {}, h('span', { class: 'swatch swatch-extra', 'aria-hidden': 'true' }), h('span', {}, t('results.legendExtra', { n: formatNumber(-r.bottlesAvoided, 0) }))),
    counts.scale > 1 && h('li', { class: 'legend-scale' }, t('results.legendScale', { n: counts.scale })));
  const node = h('div', { class: 'card pile-card' },
    h('h2', { class: 'card-title' }, t('results.pileTitle')),
    counts.compare
      ? h('p', { class: 'pile-numbers' },
        h('span', {}, t('results.pileOld', { n: formatNumber(expected, 0) })),
        icon('arrow', { className: 'pile-arrow' }),
        h('span', {}, t('results.pileNow', { n: formatNumber(r.bottlesCounted, 0) })))
      : h('p', { class: 'hint' }, t('results.pileNoCompare')),
    h('div', { class: 'pile-stage' }, pile.root),
    legend,
    counts.compare && h('p', { class: 'hint' }, t('results.pileScaled')));
  return { node, play: pile.play };
}

// Two bars: last trip and this trip, per person per day, with the 50% line.
function barsCard(r) {
  if (r.beforePerPersonDay === null || r.nowPerPersonDay === null || r.beforePerPersonDay === 0) return null;
  const goal = r.beforePerPersonDay * (1 - CONSTANTS.claimTarget.value);
  const top = Math.max(r.beforePerPersonDay, r.nowPerPersonDay) * 1.08;
  const pctOf = (n) => `${Math.max(0, Math.min(100, (n / top) * 100)).toFixed(1)}%`;
  const bar = (label, value, className) => h('div', { class: ['bar-row', className] },
    h('p', { class: 'bar-label' }, label),
    h('div', { class: 'bar-track' },
      h('div', { class: 'bar-fill', style: { width: pctOf(value) } }),
      h('div', { class: 'bar-goal', style: { 'inset-inline-start': pctOf(goal) }, 'aria-hidden': 'true' })),
    h('p', { class: 'bar-value' }, formatNumber(value, 2)));
  return h('div', { class: 'card bars-card' },
    h('h2', { class: 'card-title' }, t('results.barsTitle')),
    bar(t('results.before'), r.beforePerPersonDay, 'is-before'),
    bar(t('results.now'), r.nowPerPersonDay, 'is-now'),
    h('p', { class: 'bar-key' }, h('span', { class: 'goal-mark', 'aria-hidden': 'true' }),
      h('span', {}, t('results.goal', { n: formatNumber(goal, 2), pct: claimPct() }))));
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
    const area = h('textarea', { readonly: true, style: { position: 'fixed', opacity: '0' } });
    area.value = text;
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export default {
  id: 'results',
  titleKey: 'step.results',
  needsTrip: true,
  // No results before the After screen is done.
  redirect: (ctx) => (ctx.state.trip?.end ? null : 'after'),

  render(ctx) {
    const trip = ctx.state.trip;
    const r = tripResults(trip);
    const head = changeHeadline(r);
    const verdictClass = { true: 'is-held', false: 'is-not-held', null: 'is-unknown' }[String(r.claimHeld)];
    const pile = pileCard(r);
    const avoided = avoidedStat(r.bottlesAvoided);
    const saved = savedStat(r.aedSavedEstimate);

    let countLine = t('results.countMissing');
    if (r.countSource === 'rubbish') countLine = t('results.countRubbish');
    if (r.countSource === 'counter') countLine = t('results.countCounter');

    const status = h('p', { id: 'r-status', class: 'status', role: 'status' });
    const manual = h('textarea', { id: 'r-manual', class: 'manual-copy', rows: 4, readonly: true, hidden: true });

    // Last resort: show the text in a box so the person can copy it by hand.
    function showManualCopy(text) {
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
      status.textContent = t('results.copyManual');
    }

    const send = button({
      id: 'r-send', label: t('results.send'), iconName: 'share', disabled: ctx.isDemo,
      onClick: async () => {
        if (ctx.isDemo) return; // demo data is never sent
        const text = toShareText(trip);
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
        if (await copyText(text)) status.textContent = t('results.copied');
        else showManualCopy(text);
      },
    });
    const copy = button({
      id: 'r-copy', label: t('results.copyRow'), kind: 'secondary', iconName: 'copy', disabled: ctx.isDemo,
      onClick: async () => {
        if (ctx.isDemo) return;
        const row = toCsvRow(trip);
        if (await copyText(row)) status.textContent = t('results.rowCopied');
        else showManualCopy(row);
      },
    });
    const again = button({
      id: 'r-new', label: t('results.newTrip'), kind: 'secondary', iconName: 'plus',
      onClick: () => {
        if (!window.confirm(t('results.newTripConfirm'))) return;
        ctx.state.pastTrips.push(ctx.state.trip);
        ctx.state.trip = null;
        ctx.save();
        ctx.go('plan');
      },
    });

    const widgets = renderWidgets(ctx.features.resultsWidgets, { ...ctx, trip, results: r });

    // Let the avoided bottles fade once the screen is on the page.
    requestAnimationFrame(() => {
      if (byId('results-body')) setTimeout(pile.play, 350);
    });

    return [
      h('header', { class: 'screen-head' }, h('h1', {}, t('results.title'))),
      h('div', { id: 'results-body', class: 'results-grid' },
        h('div', { class: 'results-main' },
          h('div', { class: ['verdict', verdictClass] },
            h('p', { class: 'verdict-big' }, h('span', { class: 'verdict-number' }, head.big), h('span', { class: 'verdict-words' }, head.words)),
            claimBadge(r.claimHeld),
            h('p', { class: 'verdict-sentence' }, r.sentence),
            tripSizeText(trip, r) && h('p', { id: 'r-trip-size', class: 'trip-size' }, icon('people'), h('span', {}, tripSizeText(trip, r)))),
          pile.node),
        h('div', { class: 'results-side' },
          h('div', { class: 'stats' },
            stat({ label: t('results.avoided'), value: avoided.text, className: statLook(r.bottlesAvoided, avoided, 'stat-avoided') }),
            stat({ label: t('results.saved'), value: saved.text, unit: t('results.savedNote'), className: statLook(r.aedSavedEstimate, saved, 'stat-saved') })),
          barsCard(r),
          h('p', { class: 'hint count-line' }, icon('info'), h('span', {}, countLine)),
          h('div', { class: 'card actions-card' },
            send,
            copy,
            h('p', { class: 'hint' }, t('results.copyRowHint')),
            ctx.isDemo && h('p', { id: 'r-demo-note', class: 'note note-info' }, t('demo.disabled')),
            status,
            h('label', { for: 'r-manual', class: 'visually-hidden' }, t('results.copyManual')),
            manual),
          widgets,
          h('details', { class: 'card preview-card' },
            h('summary', {}, t('results.preview')),
            h('pre', { id: 'r-preview', class: 'preview' }, toShareText(trip, r))),
          again)),
    ];
  },
};
