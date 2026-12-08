// Screen 3: Before you go, your last trip (#before).
// This is the baseline: the number this trip is compared with. Three short
// cards: the last trip itself, its WATER bottles, and (optional) other
// drinks, which are extra info and never part of the 50% claim.

import { t } from '../strings.js';
import { LIMITS } from '../constants.js';
import { CAMP_REGIONS } from '../trip.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, stepper, choiceGroup } from '../ui/components.js';
import { readWholeNumber, setFieldError, setMessage, radioValue, focusFirstError } from '../ui/forms.js';
import { lastTripPhoto } from './trip-art.js';

// One card of the form, with an icon and a title.
function part({ className, iconName, title, tag }, ...children) {
  return h('section', { class: ['card', 'before-part', className] },
    h('h2', { class: 'card-title' },
      iconName && icon(iconName),
      h('span', {}, title),
      tag && h('span', { class: 'tag' }, tag)),
    children);
}

export default {
  id: 'before',
  titleKey: 'step.before',
  needsTrip: true,

  render(ctx) {
    const b = ctx.state.trip.baseline;
    const people = stepper({ id: 'b-people', label: t('before.people'), value: b?.people, ...LIMITS.people, iconName: 'people' });
    const days = stepper({ id: 'b-days', label: t('before.days'), value: b?.days, ...LIMITS.days, iconName: 'calendar' });
    const bottles = stepper({ id: 'b-bottles', label: t('before.bottles'), hint: t('before.bottlesHint'), value: b?.bottles, ...LIMITS.bottles, maxLength: 4, iconName: 'bottle' });
    // Juice and soda: optional, and clearly not part of the claim.
    const other = stepper({ id: 'b-other-drinks', label: t('before.otherDrinks'), hint: t('common.extraInfo'), value: b?.otherDrinks, ...LIMITS.bottles, maxLength: 4 });

    const form = h('form', { id: 'form-before', class: 'before-form', novalidate: true },
      part({ className: 'part-trip', iconName: 'tent', title: t('before.tripTitle') },
        people.root,
        days.root,
        choiceGroup({
          name: 'region', legend: t('before.campRegion'), idPrefix: 'b-region', value: b?.campRegion ?? null,
          options: CAMP_REGIONS.map((value) => ({ value, label: t(`region.${value}`) })),
        })),
      part({ className: 'part-bottles', iconName: 'bottle', title: t('before.bottlesTitle') },
        bottles.root,
        choiceGroup({
          name: 'sureness', legend: t('before.sureness'), idPrefix: 'b-sure', value: b?.sureness ?? null,
          options: [
            { value: 'counted', idSuffix: 'counted', label: t('before.counted') },
            { value: 'good-guess', idSuffix: 'good', label: t('before.goodGuess') },
            { value: 'rough-guess', idSuffix: 'rough', label: t('before.roughGuess') },
          ],
        })),
      part({ className: 'part-extra', title: t('before.otherTitle'), tag: t('common.optional') },
        other.root),
      h('div', { class: 'before-actions' },
        h('p', { id: 'b-error', class: 'form-error', role: 'alert', hidden: true }),
        button({ label: t('before.save'), type: 'submit', iconEnd: 'arrow' })));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const p = readWholeNumber(people.input, LIMITS.people);
      const d = readWholeNumber(days.input, LIMITS.days);
      const n = readWholeNumber(bottles.input, LIMITS.bottles);
      // Empty = "don't know" (null), which is NOT the same as 0.
      const o = readWholeNumber(other.input, LIMITS.bottles, { optional: true, emptyValue: null });
      const region = radioValue(form, 'region');
      const sureness = radioValue(form, 'sureness');
      setFieldError(people.input, p.error ?? null);
      setFieldError(days.input, d.error ?? null);
      setFieldError(bottles.input, n.error ?? null);
      setFieldError(other.input, o.error ?? null);
      setMessage('b-region-error', region ? null : t('err.choose'));
      setMessage('b-sure-error', sureness ? null : t('err.choose'));
      if (p.error || d.error || n.error || o.error || !region || !sureness) {
        setMessage('b-error', t('err.fixBoxes'));
        focusFirstError(form);
        return;
      }
      ctx.state.trip.baseline = {
        people: p.value,
        days: d.value,
        bottles: n.value,
        sureness,
        campRegion: region,
        otherDrinks: o.value,
      };
      ctx.save();
      ctx.go('trip', t('before.saved'));
    });

    return [
      // A friendly look back: the words, and an old photo of the camp.
      h('header', { class: 'screen-head before-head' },
        h('div', { class: 'before-head-text' },
          h('h1', {}, t('before.title')),
          h('p', { class: 'lede' }, t('before.intro'))),
        h('div', { class: 'before-head-art' }, lastTripPhoto())),
      form,
    ];
  },
};
