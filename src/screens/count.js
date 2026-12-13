// "Count rubbish at a spot" (#count, from the menu): the same tapping
// counter, for any public place. The team uses it to find out what rubbish
// near the camps is really made of. No GPS: the person picks the place.

import { t, plural, formatNumber, formatDate } from '../strings.js';
import { LIMITS } from '../constants.js';
import { localDate } from '../trip.js';
import { DEMO_TODAY } from '../store.js';
import { SPOT_PLACES, newCountId, createSpotCount, litterTotal, sharePct, spotCsvRow, spotShareText } from '../litter.js';
import { h, fill } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, stepper, choices, fold } from '../ui/components.js';
import { readWholeNumber, setFieldError, setMessage, radioValue, focusFirstError } from '../ui/forms.js';
import { createTally } from '../ui/tally.js';
import { rubbishBar } from '../ui/rubbish-bar.js';
import { copyText, sendText } from '../ui/send.js';
import { askSure } from '../ui/sheet.js';

// Saved under their own keys, next to the trip (see src/ui/storage.js).
const SAVED = 'spots';
const DRAFT = 'spotDraft'; // the tiles so far, so a closed page loses nothing

// What example mode shows. It is never saved.
const example = () => [createSpotCount({ id: 'LC-DEMO', date: DEMO_TODAY, place: 'liwa', minutes: 20, counts: { waterBottles: 23, juiceSoda: 14, bags: 9, foodPacks: 12, charcoalWood: 5, other: 4 } })];

const savedSpots = (ctx) => {
  const list = ctx.keys.get(SAVED);
  return Array.isArray(list) ? list : ctx.isDemo ? example() : [];
};

// One saved count: a line that opens.
function savedCount(ctx, spot, remove) {
  const total = litterTotal(spot.counts);
  const pct = sharePct(spot.counts.waterBottles, total);
  return fold({
    id: `spot-${spot.id}`,
    label: `${formatDate(spot.date)} · ${t(`place.${spot.place}`)}`,
    children: [
      h('p', {}, h('b', {}, plural('count.pieces', total)), pct !== null && `${t('common.comma')}${t('count.water', { pct: formatNumber(pct, 0) })}`),
      rubbishBar(spot.counts),
      button({ label: t('count.send'), kind: 'primary', iconName: 'share', onClick: () => sendText(ctx, spotShareText(spot)) }),
      button({ label: t('result.copyRow'), kind: 'soft', iconName: 'copy', onClick: () => copyText(ctx, spotCsvRow(spot), t('result.rowCopied')) }),
      button({ label: t('count.delete'), kind: 'quiet', iconName: 'trash', onClick: remove }),
    ],
  });
}

export default {
  id: 'count',
  time: 'sunrise',
  titleKey: 'count.title',

  scene(ctx) {
    ctx.scene.setResult({ expected: null, now: ctx.keys.get(DRAFT)?.waterBottles ?? 0 });
  },

  render(ctx) {
    const number = h('strong', { class: 'giant' });
    const words = h('span', { class: 'answer-words' });
    const past = h('div', { class: 'folds' });

    function drawTotal(counts) {
      const total = litterTotal(counts);
      number.textContent = formatNumber(total, 0);
      words.textContent = plural('count.total', total);
    }
    const tally = createTally({
      values: ctx.keys.get(DRAFT) ?? {},
      onChange: (counts) => {
        ctx.keys.set(DRAFT, counts);
        drawTotal(counts);
        ctx.scene.setResult({ expected: null, now: counts.waterBottles ?? 0 });
      },
    });
    drawTotal(tally.values());

    const minutes = stepper({ id: 'c-minutes', label: t('count.minutes'), ...LIMITS.minutes, step: 5, iconName: 'calendar' });
    const form = h('form', { id: 'form-count', class: 'stack', novalidate: true },
      h('p', { class: 'safety' }, icon('warn'), h('span', {}, t('tally.safety'))),
      tally.root,
      h('p', { id: 'tally-error', class: 'form-error', role: 'alert', hidden: true }),
      choices({ name: 'place', legend: t('count.place'), grid: true, options: SPOT_PLACES.map((value) => ({ value, label: t(`place.${value}`) })) }),
      minutes.root,
      button({ id: 'c-save', label: t('count.save'), type: 'submit', iconEnd: 'check' }));

    function drawPast() {
      const list = savedSpots(ctx);
      fill(past, list.length > 0 && h('h2', {}, t('count.past')), list.map((spot) => savedCount(ctx, spot, async () => {
        if (!await askSure({ title: t('count.delete'), text: t('count.deleteSure'), yes: t('count.delete'), danger: true })) return;
        ctx.keys.set(SAVED, savedSpots(ctx).filter((other) => other.id !== spot.id));
        drawPast();
      })));
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const counts = tally.values();
      const place = radioValue(form, 'place');
      const read = readWholeNumber(minutes.input, LIMITS.minutes);
      const tapped = Object.values(counts).some((n) => n !== null);
      setMessage('tally-error', tapped ? null : t('count.empty'));
      setMessage('place-error', place ? null : t('err.choose'));
      setFieldError(minutes.input, read.error ?? null);
      if (!tapped || !place || read.error) {
        if (tapped) focusFirstError(form);
        else form.querySelector('.tile-add').focus();
        return;
      }
      const list = savedSpots(ctx);
      let id = newCountId();
      while (list.some((spot) => spot.id === id)) id = newCountId();
      const date = ctx.isDemo ? DEMO_TODAY : localDate(new Date().toISOString());
      if (!ctx.keys.set(SAVED, [createSpotCount({ id, date, place, minutes: read.value, counts }), ...list])) {
        ctx.showAlert('common.saveFailed');
        return;
      }
      ctx.keys.remove(DRAFT);
      ctx.refresh();
      window.scrollTo({ top: 0, behavior: 'instant' });
      ctx.toast(t('count.saved'));
    });

    drawPast();
    return [
      h('div', { class: 'sky' },
        h('h1', {}, t('count.title')),
        h('p', { class: 'answer', 'aria-live': 'polite' }, number, ' ', words)),
      h('div', { class: 'panel' }, h('div', { class: 'stack' }, form, past)),
    ];
  },
};
