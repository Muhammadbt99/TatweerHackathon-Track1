// Screen 3: Before you go, your last trip (#before).
// This is the baseline: the number this trip is compared with.

import { t } from '../strings.js';
import { LIMITS } from '../constants.js';
import { h } from '../ui/dom.js';
import { button, stepper, choiceGroup } from '../ui/components.js';
import { readWholeNumber, setFieldError, setMessage, radioValue, focusFirstError } from '../ui/forms.js';

export default {
  id: 'before',
  titleKey: 'step.before',
  needsTrip: true,

  render(ctx) {
    const b = ctx.state.trip.baseline;
    const people = stepper({ id: 'b-people', label: t('before.people'), value: b?.people, ...LIMITS.people, iconName: 'people' });
    const days = stepper({ id: 'b-days', label: t('before.days'), value: b?.days, ...LIMITS.days, iconName: 'calendar' });
    const bottles = stepper({ id: 'b-bottles', label: t('before.bottles'), hint: t('before.bottlesHint'), value: b?.bottles, ...LIMITS.bottles, maxLength: 4, iconName: 'bottle' });

    const form = h('form', { id: 'form-before', class: 'stack-form', novalidate: true },
      people.root,
      days.root,
      bottles.root,
      choiceGroup({
        name: 'sureness', legend: t('before.sureness'), idPrefix: 'b-sure', value: b?.sureness ?? null,
        options: [
          { value: 'counted', idSuffix: 'counted', label: t('before.counted') },
          { value: 'good-guess', idSuffix: 'good', label: t('before.goodGuess') },
          { value: 'rough-guess', idSuffix: 'rough', label: t('before.roughGuess') },
        ],
      }),
      h('p', { id: 'b-error', class: 'form-error', role: 'alert', hidden: true }),
      button({ label: t('before.save'), type: 'submit', iconEnd: 'arrow' }));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const p = readWholeNumber(people.input, LIMITS.people);
      const d = readWholeNumber(days.input, LIMITS.days);
      const n = readWholeNumber(bottles.input, LIMITS.bottles);
      const sureness = radioValue(form, 'sureness');
      setFieldError(people.input, p.error ?? null);
      setFieldError(days.input, d.error ?? null);
      setFieldError(bottles.input, n.error ?? null);
      setMessage('b-sure-error', sureness ? null : t('err.choose'));
      if (p.error || d.error || n.error || !sureness) {
        setMessage('b-error', t('err.fixBoxes'));
        focusFirstError(form);
        return;
      }
      ctx.state.trip.baseline = { people: p.value, days: d.value, bottles: n.value, sureness };
      ctx.save();
      ctx.go('trip', t('before.saved'));
    });

    return [
      h('header', { class: 'screen-head' },
        h('h1', {}, t('before.title')),
        h('p', { class: 'lede' }, t('before.intro'))),
      h('div', { class: 'card form-card' }, form),
    ];
  },
};
