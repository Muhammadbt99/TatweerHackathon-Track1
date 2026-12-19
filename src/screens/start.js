// The first screen: the whole scene, the three steps of a trip, and the two
// ticks that give consent. Shown every time the app opens: once agreed, the
// ticks stay ticked, and the family's last trip is shown under them.

import { t, formatDate } from '../strings.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, tickBox, tripSteps } from '../ui/components.js';
import { historyRows, bottlesText, sizeText, goalText } from '../features/history/history.js';
import { setMessage } from '../ui/forms.js';
import { planWater } from '../plan.js';

export default {
  id: 'start',
  time: 'morning',
  titleKey: 'start.title',

  // A family of four and their jugs, ready to go.
  scene(ctx) {
    const plan = { people: 4, days: 2, weather: 'normal' };
    ctx.scene.setPlan(plan, planWater(plan));
  },

  render(ctx) {
    const agreed = ctx.hasConsent();
    const form = h('form', { id: 'form-start', class: 'stack', novalidate: true },
      tickBox({ id: 'w-parent', label: t('start.parentOk'), checked: agreed }),
      tickBox({ id: 'w-understood', label: t('start.understood'), checked: agreed }),
      h('p', { id: 'w-error', class: 'form-error', role: 'alert', hidden: true }),
      button({ id: 'start-begin', label: t(agreed ? 'start.continue' : 'start.begin'), type: 'submit', iconEnd: 'arrow' }),
      button({ label: t('start.whatSaved'), kind: 'quiet', onClick: () => ctx.openSaved() }));

    // The message goes once both boxes are ticked.
    form.addEventListener('change', () => {
      if (form.querySelector('#w-parent').checked && form.querySelector('#w-understood').checked) setMessage('w-error', null);
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const parentOk = form.querySelector('#w-parent').checked;
      const understood = form.querySelector('#w-understood').checked;
      if (!parentOk || !understood) {
        setMessage('w-error', t('start.needBoth'));
        return;
      }
      // The first time only: keep the day consent was given.
      if (!agreed) {
        ctx.state.consent = { parentOk, understood, at: new Date().toISOString() };
        ctx.save();
      }
      ctx.continueFromStart();
    });

    return [
      h('div', { class: 'sky' },
        h('h1', {}, t('start.title')),
        tripSteps()),
      h('div', { class: 'panel stack' }, form, agreed && lastTrip(ctx)),
    ];
  },
};

// "Your last trip": the newest trip on this phone, with a way to open it
// and to see every trip. Only after consent, because it is the family's own.
function lastTrip(ctx) {
  const rows = historyRows(ctx.state);
  const row = rows.at(-1);
  if (!row) return null;
  const r = row.results;
  const where = row.kind === 'finished' || !ctx.state.trip ? 'result' : 'camp';
  return h('section', { id: 'start-last-trip', class: 'last-trip stack', 'aria-labelledby': 'start-last-title' },
    h('h2', { id: 'start-last-title' }, icon('chart'), h('span', {}, t('start.lastTrip'))),
    h('p', { class: 'hint' }, [row.code, row.day && formatDate(row.day)].filter(Boolean).join(' · ')),
    r
      ? h('ul', { class: 'last-trip-facts' },
        h('li', {}, bottlesText(r)), h('li', {}, sizeText(r)), h('li', {}, goalText(r)))
      : h('p', {}, t(row.kind === 'current' ? 'history.inProgress' : 'history.unfinished')),
    h('div', { class: 'pair' },
      row.kind !== 'unfinished' && button({ id: 'start-open-trip', label: t('start.openTrip'), kind: 'soft', onClick: () => ctx.go(where) }),
      button({ id: 'start-all-trips', label: t('history.seeAll'), kind: 'quiet', onClick: () => ctx.go('history') })));
}
