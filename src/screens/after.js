// Screen 5: After the trip (#after).
// The real people and days, the end count, jugs used, and 3 feedback questions.

import { t } from '../strings.js';
import { LIMITS } from '../constants.js';
import { tripResults } from '../trip.js';
import { h } from '../ui/dom.js';
import { button, stepper, choiceGroup, textField } from '../ui/components.js';
import { readWholeNumber, setFieldError, setMessage, radioValue, focusFirstError } from '../ui/forms.js';
import { runAfterTrip } from '../ui/features.js';

export default {
  id: 'after',
  titleKey: 'step.after',
  needsTrip: true,

  render(ctx) {
    const trip = ctx.state.trip;
    const end = trip.end;
    // Start from the plan: most families come as planned, so it is one check.
    const people = stepper({
      id: 'a-people', label: t('after.actualPeople'), value: end?.actualPeople ?? trip.plan?.people,
      ...LIMITS.people, iconName: 'people', describedBy: ['a-actual-hint'],
    });
    const days = stepper({
      id: 'a-days', label: t('after.actualDays'), value: end?.actualDays ?? trip.plan?.days,
      ...LIMITS.days, iconName: 'calendar', describedBy: ['a-actual-hint'],
    });
    const rubbish = stepper({
      id: 'a-rubbish', label: t('after.rubbish'), hint: t('after.rubbishHint'),
      value: end?.bottlesInRubbish, ...LIMITS.bottles, maxLength: 4, iconName: 'bottle',
    });
    const jugs = stepper({ id: 'a-jugs', label: t('after.jugsUsed'), value: end?.jugsUsed, ...LIMITS.jugs, iconName: 'jug' });
    const yesNo = [
      { value: 'yes', label: t('common.yes') },
      { value: 'no', label: t('common.no') },
    ];

    const form = h('form', { id: 'form-after', class: 'stack-form', novalidate: true },
      h('p', { class: 'hint', id: 'a-actual-hint' }, t('after.actualHint')),
      people.root,
      days.root,
      rubbish.root,
      jugs.root,
      choiceGroup({
        name: 'refilled', legend: t('after.refilled'), idPrefix: 'a-refilled', row: true, options: yesNo,
        value: end ? (end.refilledDuringTrip ? 'yes' : 'no') : null,
      }),
      textField({ id: 'a-place', label: t('after.refillPlace'), value: end?.refillPlace ?? '', maxLength: 60 }),
      choiceGroup({
        name: 'again', legend: t('after.useAgain'), idPrefix: 'a-again', row: true, value: end?.useAgain ?? null,
        options: [yesNo[0], { value: 'maybe', label: t('common.maybe') }, yesNo[1]],
      }),
      h('p', { class: 'hint', id: 'a-text-hint' }, t('after.textHint')),
      textField({ id: 'a-annoying', label: t('after.annoying'), hintId: 'a-text-hint', value: end?.annoying ?? '', rows: 3 }),
      textField({ id: 'a-other', label: t('after.other'), hintId: 'a-text-hint', value: end?.other ?? '', rows: 3 }),
      h('p', { id: 'a-error', class: 'form-error', role: 'alert', hidden: true }),
      button({ label: t('after.submit'), type: 'submit', iconEnd: 'arrow' }));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const p = readWholeNumber(people.input, LIMITS.people);
      const d = readWholeNumber(days.input, LIMITS.days);
      // Empty rubbish box = "not counted" (null), which is NOT the same as 0.
      const r = readWholeNumber(rubbish.input, LIMITS.bottles, { optional: true, emptyValue: null });
      const j = readWholeNumber(jugs.input, LIMITS.jugs);
      const refilled = radioValue(form, 'refilled');
      const again = radioValue(form, 'again');
      setFieldError(people.input, p.error ?? null);
      setFieldError(days.input, d.error ?? null);
      setFieldError(rubbish.input, r.error ?? null);
      setFieldError(jugs.input, j.error ?? null);
      setMessage('a-refilled-error', refilled ? null : t('err.choose'));
      setMessage('a-again-error', again ? null : t('err.choose'));
      if (p.error || d.error || r.error || j.error || !refilled || !again) {
        setMessage('a-error', t('err.fixBoxes'));
        focusFirstError(form);
        return;
      }
      const firstTime = !trip.end;
      trip.end = {
        actualPeople: p.value,
        actualDays: d.value,
        bottlesInRubbish: r.value,
        jugsUsed: j.value,
        refilledDuringTrip: refilled === 'yes',
        refillPlace: refilled === 'yes' ? form.querySelector('#a-place').value.trim().slice(0, 60) : '',
        useAgain: again,
        annoying: form.querySelector('#a-annoying').value.trim().slice(0, 500),
        other: form.querySelector('#a-other').value.trim().slice(0, 500),
        finishedAt: trip.end?.finishedAt ?? new Date().toISOString(),
      };
      ctx.save();
      // Features (like the challenge badges) hear about a finished trip once.
      if (firstTime) runAfterTrip(ctx.features.afterTrip, { ...ctx, trip, results: tripResults(trip) });
      ctx.go('results');
    });

    return [
      h('header', { class: 'screen-head' },
        h('h1', {}, t('after.title')),
        h('p', { class: 'lede' }, t('after.intro'))),
      h('div', { class: 'card form-card' }, form),
    ];
  },
};
