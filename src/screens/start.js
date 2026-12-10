// The first screen: the whole scene, one sentence, and the two ticks that
// give consent. Shown until both are ticked.

import { t } from '../strings.js';
import { h } from '../ui/dom.js';
import { button, tickBox } from '../ui/components.js';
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
    const form = h('form', { id: 'form-start', class: 'stack', novalidate: true },
      tickBox({ id: 'w-parent', label: t('start.parentOk') }),
      tickBox({ id: 'w-understood', label: t('start.understood') }),
      h('p', { id: 'w-error', class: 'form-error', role: 'alert', hidden: true }),
      button({ id: 'start-begin', label: t('start.begin'), type: 'submit', iconEnd: 'arrow' }),
      button({ label: t('start.whatSaved'), kind: 'quiet', onClick: () => ctx.openSaved() }));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const parentOk = form.querySelector('#w-parent').checked;
      const understood = form.querySelector('#w-understood').checked;
      if (!parentOk || !understood) {
        setMessage('w-error', t('start.needBoth'));
        return;
      }
      ctx.state.consent = { parentOk, understood, at: new Date().toISOString() };
      ctx.save();
      ctx.go('plan');
    });

    return [
      h('div', { class: 'sky' },
        h('h1', {}, t('start.title')),
        h('p', { class: 'lede' }, t('start.lede'))),
      h('div', { class: 'panel' }, form),
    ];
  },
};
