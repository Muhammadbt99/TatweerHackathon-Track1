// Screen 5: After the trip (#after). A short checklist:
//   1. Count the empty WATER bottles in the rubbish (the main measure),
//      plus juice and soda as optional extra info
//   2. Check who came and for how long (filled in from the plan)
//   3. The big jugs
//   4. Tell us what you think
// Each step's number turns into a tick once it is filled in.

import { t } from '../strings.js';
import { LIMITS } from '../constants.js';
import { tripResults } from '../trip.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, stepper, choiceGroup, textField } from '../ui/components.js';
import { readWholeNumber, setFieldError, setMessage, radioValue, focusFirstError } from '../ui/forms.js';
import { runAfterTrip } from '../ui/features.js';
import { countingBottles } from './trip-art.js';

// One step of the checklist: a round number (a tick when done) and a title.
function checkStep({ id, n, title, className = '' }, ...children) {
  // Screen readers hear "(done)" after the title; everyone else sees the tick.
  const doneText = h('span', { class: 'visually-hidden', hidden: true }, ` ${t('after.stepDone')}`);
  const node = h('li', { class: ['check-step', className], id },
    h('div', { class: 'check-head' },
      h('span', { class: 'check-mark', 'aria-hidden': 'true' },
        h('span', { class: 'check-num' }, String(n)),
        icon('check', { className: 'check-tick' })),
      h('h2', { class: 'check-title' }, title, doneText)),
    children);
  function setDone(done) {
    node.classList.toggle('is-done', done);
    doneText.hidden = !done;
  }
  return { node, setDone };
}

export default {
  id: 'after',
  titleKey: 'step.after',
  needsTrip: true,

  render(ctx) {
    const trip = ctx.state.trip;
    const end = trip.end;
    const rubbish = stepper({
      id: 'a-rubbish', label: t('after.rubbish'), hint: t('after.rubbishHint'),
      value: end?.bottlesInRubbish, ...LIMITS.bottles, maxLength: 4, iconName: 'bottle',
    });
    rubbish.root.classList.add('hero-field');
    // Juice and soda: optional, and clearly not part of the claim.
    const other = stepper({
      id: 'a-other-drinks', label: t('after.otherDrinks'), hint: t('common.extraInfo'),
      value: end?.otherDrinksInRubbish, ...LIMITS.bottles, maxLength: 4,
    });
    // Start from the plan: most families come as planned, so it is one check.
    const people = stepper({
      id: 'a-people', label: t('after.actualPeople'), value: end?.actualPeople ?? trip.plan?.people,
      ...LIMITS.people, iconName: 'people', describedBy: ['a-actual-hint'],
    });
    const days = stepper({
      id: 'a-days', label: t('after.actualDays'), value: end?.actualDays ?? trip.plan?.days,
      ...LIMITS.days, iconName: 'calendar', describedBy: ['a-actual-hint'],
    });
    const jugs = stepper({ id: 'a-jugs', label: t('after.jugsUsed'), value: end?.jugsUsed, ...LIMITS.jugs, iconName: 'jug' });
    const yesNo = [
      { value: 'yes', label: t('common.yes') },
      { value: 'no', label: t('common.no') },
    ];

    const steps = {
      count: checkStep({ id: 'a-step-count', n: 1, title: t('after.step.count'), className: 'is-hero' },
        h('div', { class: 'count-picture' }, countingBottles()),
        h('p', { class: 'count-how' }, t('after.intro')),
        rubbish.root,
        h('div', { class: 'extra-box' },
          h('p', { class: 'extra-box-tag' }, h('span', { class: 'tag' }, t('common.optional'))),
          other.root)),
      who: checkStep({ id: 'a-step-who', n: 2, title: t('after.step.who') },
        h('p', { class: 'hint', id: 'a-actual-hint' }, t('after.actualHint')),
        people.root,
        days.root),
      jugs: checkStep({ id: 'a-step-jugs', n: 3, title: t('after.step.jugs') },
        jugs.root,
        choiceGroup({
          name: 'refilled', legend: t('after.refilled'), idPrefix: 'a-refilled', row: true, options: yesNo,
          value: end ? (end.refilledDuringTrip ? 'yes' : 'no') : null,
        }),
        textField({ id: 'a-place', label: t('after.refillPlace'), value: end?.refillPlace ?? '', maxLength: 60 })),
      feedback: checkStep({ id: 'a-step-feedback', n: 4, title: t('after.step.feedback') },
        choiceGroup({
          name: 'again', legend: t('after.useAgain'), idPrefix: 'a-again', row: true, value: end?.useAgain ?? null,
          options: [yesNo[0], { value: 'maybe', label: t('common.maybe') }, yesNo[1]],
        }),
        h('p', { class: 'hint', id: 'a-text-hint' }, t('after.textHint')),
        textField({ id: 'a-annoying', label: t('after.annoying'), hintId: 'a-text-hint', value: end?.annoying ?? '', rows: 3 }),
        textField({ id: 'a-other', label: t('after.other'), hintId: 'a-text-hint', value: end?.other ?? '', rows: 3 })),
    };

    const form = h('form', { id: 'form-after', class: 'after-form', novalidate: true },
      h('ol', { class: 'checklist' }, Object.values(steps).map((s) => s.node)),
      h('div', { class: 'after-actions' },
        h('p', { id: 'a-error', class: 'form-error', role: 'alert', hidden: true }),
        button({ label: t('after.submit'), type: 'submit', iconEnd: 'arrow' })));

    // Ticks: a step is done when its boxes are filled in correctly.
    const filled = (input, limits) => !readWholeNumber(input, limits).error;
    function refreshTicks() {
      steps.count.setDone(filled(rubbish.input, LIMITS.bottles));
      steps.who.setDone(filled(people.input, LIMITS.people) && filled(days.input, LIMITS.days));
      steps.jugs.setDone(filled(jugs.input, LIMITS.jugs) && Boolean(radioValue(form, 'refilled')));
      steps.feedback.setDone(Boolean(radioValue(form, 'again')));
    }
    form.addEventListener('input', refreshTicks);
    form.addEventListener('change', refreshTicks);
    refreshTicks();

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const p = readWholeNumber(people.input, LIMITS.people);
      const d = readWholeNumber(days.input, LIMITS.days);
      // Empty rubbish box = "not counted" (null), which is NOT the same as 0.
      const r = readWholeNumber(rubbish.input, LIMITS.bottles, { optional: true, emptyValue: null });
      const o = readWholeNumber(other.input, LIMITS.bottles, { optional: true, emptyValue: null });
      const j = readWholeNumber(jugs.input, LIMITS.jugs);
      const refilled = radioValue(form, 'refilled');
      const again = radioValue(form, 'again');
      setFieldError(people.input, p.error ?? null);
      setFieldError(days.input, d.error ?? null);
      setFieldError(rubbish.input, r.error ?? null);
      setFieldError(other.input, o.error ?? null);
      setFieldError(jugs.input, j.error ?? null);
      setMessage('a-refilled-error', refilled ? null : t('err.choose'));
      setMessage('a-again-error', again ? null : t('err.choose'));
      if (p.error || d.error || r.error || o.error || j.error || !refilled || !again) {
        setMessage('a-error', t('err.fixBoxes'));
        focusFirstError(form);
        return;
      }
      const firstTime = !trip.end;
      trip.end = {
        actualPeople: p.value,
        actualDays: d.value,
        bottlesInRubbish: r.value,
        otherDrinksInRubbish: o.value, // extra info, not part of the claim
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
        h('p', { class: 'lede' }, t('after.lede'))),
      form,
    ];
  },
};
