// "Your last camping trip": one short sheet, asked when a trip starts. Its
// numbers are what this trip is compared with. A family that doesn't
// remember can say so, and then the app never shows them a percentage.

import { t } from '../strings.js';
import { LIMITS } from '../constants.js';
import { CAMP_REGIONS } from '../trip.js';
import { h } from '../ui/dom.js';
import { button, stepper, choices, tickBox } from '../ui/components.js';
import { readWholeNumber, setFieldError, setMessage, radioValue, focusFirstError } from '../ui/forms.js';
import { openSheet } from '../ui/sheet.js';

// Shows the sheet. Ends with the answers, or null if it was closed.
// fromApp: the numbers came from the trip this app saved last time.
export function askLastTrip(old, saveLabel, fromApp = false) {
  return openSheet({
    title: t('before.title'),
    render: (close) => {
      const people = stepper({ id: 'b-people', label: t('before.people'), value: old?.people, ...LIMITS.people, iconName: 'people' });
      const days = stepper({ id: 'b-days', label: t('before.days'), value: old?.days, ...LIMITS.days, iconName: 'calendar' });
      const bottles = stepper({ id: 'b-bottles', label: t('before.bottles'), value: old?.bottles, ...LIMITS.bottles, maxLength: 4, iconName: 'bottle' });
      // A first-timer has no last trip: one tick hides the questions.
      const isFirst = old?.sureness === 'first';
      const first = tickBox({ id: 'b-first', label: t('before.first'), hint: t('before.firstHint'), checked: isFirst });
      const questions = h('div', { class: 'stack', hidden: isFirst },
        fromApp && h('p', { id: 'b-from-app', class: 'hint' }, t('before.fromApp')),
        h('div', { class: 'pair' }, people.root, days.root),
        h('div', {}, bottles.root, h('p', { class: 'hint' }, t('before.bottlesHint'))),
        choices({
          name: 'sureness', legend: t('before.sureness'), value: old?.sureness,
          options: ['counted', 'good-guess', 'rough-guess'].map((value) => ({ value, label: t(`sureness.${value}`) })),
        }),
        choices({
          name: 'region', legend: t('before.campRegion'), value: old?.campRegion, grid: true,
          options: CAMP_REGIONS.map((value) => ({ value, label: t(`region.${value}`) })),
        }));
      const forgotButton = button({ id: 'b-forgot', label: t('before.forgot'), kind: 'quiet', onClick: forgot });
      forgotButton.hidden = isFirst;
      const form = h('form', { id: 'form-before', class: 'stack', novalidate: true },
        questions,
        first,
        button({ id: 'b-save', label: saveLabel, type: 'submit', iconEnd: 'arrow' }),
        forgotButton);
      const firstBox = first.querySelector('input');
      firstBox.addEventListener('change', () => {
        questions.hidden = firstBox.checked;
        forgotButton.hidden = firstBox.checked;
      });

      const region = () => radioValue(form, 'region');

      // "I don't remember": no bottle number, so no percentage later.
      function forgot() {
        close({ people: null, days: null, bottles: null, sureness: 'forgot', campRegion: region(), otherDrinks: null });
      }

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (firstBox.checked) {
          close({ people: null, days: null, bottles: null, sureness: 'first', campRegion: null, otherDrinks: null });
          return;
        }
        const p = readWholeNumber(people.input, LIMITS.people);
        const d = readWholeNumber(days.input, LIMITS.days);
        const n = readWholeNumber(bottles.input, LIMITS.bottles);
        const sureness = radioValue(form, 'sureness');
        setFieldError(people.input, p.error ?? null);
        setFieldError(days.input, d.error ?? null);
        setFieldError(bottles.input, n.error ?? null);
        setMessage('sureness-error', sureness ? null : t('err.choose'));
        setMessage('region-error', region() ? null : t('err.choose'));
        if (p.error || d.error || n.error || !sureness || !region()) {
          focusFirstError(form);
          return;
        }
        // otherDrinks was asked in version 1; keep it if it is there.
        close({ people: p.value, days: d.value, bottles: n.value, sureness, campRegion: region(), otherDrinks: old?.otherDrinks ?? null });
      });
      return form;
    },
  });
}
