// The Plan tab: a golden morning. The family picks people, days and weather
// and the scene packs the right number of jugs. The maths is in src/plan.js
// (planWater); this file only shows it.

import { t, plural, formatNumber, formatMoney, formatDate } from '../strings.js';
import { CONSTANTS, LIMITS } from '../constants.js';
import { planWater } from '../plan.js';
import { newTripCode, createTrip } from '../trip.js';
import { jugScale } from '../scene/camp.js';
import { h, fill } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, stepper, choices, tickBox, fold, tripSteps } from '../ui/components.js';
import { readWholeNumber, setFieldError, radioValue, focusFirstError } from '../ui/forms.js';
import { askSure } from '../ui/sheet.js';
import { askLastTrip } from './before-sheet.js';
import { renderWidgets } from '../ui/features.js';

// What a new family sees first; they change it to their own numbers.
const FIRST_PLAN = { people: 4, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 };

// Trip codes must not repeat on this phone.
function uniqueTripCode(ctx) {
  if (ctx.isDemo) return 'RC-DEMO'; // an example trip can never look real
  const used = new Set(ctx.state.pastTrips.map((trip) => trip.code));
  let code = newTripCode();
  for (let tries = 0; used.has(code) && tries < 20; tries += 1) code = newTripCode();
  return code;
}

// Big facts side by side: a number and what it means.
export function facts(list) {
  return h('div', { class: 'facts' }, list.filter(Boolean).map((fact) => h('p', { class: ['fact', fact.className] },
    icon(fact.iconName),
    h('span', {}, fact.lead, ' ', h('strong', {}, fact.number), ' ', h('span', { class: 'fact-words' }, fact.words)))));
}

function planFacts(r) {
  const saving = Math.round(r.savingRefillOnlyAED);
  return facts([
    { iconName: 'bottle', className: 'is-plastic', number: formatNumber(r.smallBottlesEquivalent, 0), lead: t('plan.instead'), words: plural('plan.smallBottles', r.smallBottlesEquivalent) },
    { iconName: 'coin', className: 'is-water', number: t('common.aed', { n: formatNumber(Math.abs(saving), 0) }), words: t(saving > 0 ? 'plan.saves' : saving < 0 ? 'plan.costsMore' : 'plan.costsSame') },
  ]);
}

// "How we worked it out": every step of the sum, with its source.
function working(plan, r) {
  const cite = (key) => t(`const.${key}.cite`);
  const row = (words, litres, className) => h('li', { class: className }, h('span', {}, words), h('b', {}, t('common.litres', { n: formatNumber(litres) })));
  return [
    h('ul', { class: 'sums' },
      row(t('plan.rowDrinking', { perDay: formatNumber(r.drinkingPerPersonDay), cite: cite(plan.weather === 'hot' ? 'drinkingHot' : 'drinkingNormal') }), r.drinkingLitres),
      plan.cooking && row(t('plan.rowCooking', { perDay: formatNumber(r.cookingPerPersonDay), cite: cite('cooking') }), r.cookingLitres),
      plan.washing && row(t('plan.rowWashing', { perDay: formatNumber(r.washingPerPersonDay), cite: cite('washing') }), r.washingLitres),
      r.extraLitres > 0 && row(t('plan.rowExtra', { perDay: formatNumber(r.extraPerPersonDay) }), r.extraLitres),
      row(t('plan.rowReserve', { pct: Math.round(CONSTANTS.reserve.value * 100), cite: cite('reserve') }), r.reserveLitres),
      row(t('plan.rowTotal'), r.totalLitres, 'is-total')),
    h('p', {}, t('plan.workingJugs', { jugLitres: formatNumber(r.jugLitres) }),
      jugScale(r.jugs) > 1 && ` ${t('plan.workingScale', { n: jugScale(r.jugs) })}`),
    plan.weather === 'hot' && h('p', {}, t('plan.workingHot', { n: formatNumber(CONSTANTS.drinkingHot.value) })),
    h('p', {}, t('plan.workingMoney', {
      bottles: formatNumber(r.smallBottlesEquivalent, 0), ml: Math.round(CONSTANTS.smallBottleLitres.value * 1000), bottleCost: formatMoney(r.costSmallBottlesAED),
      refills: formatNumber(r.drinkingJugRefills, 0), refillCost: formatMoney(r.costJugRefillsAED), newJugs: formatMoney(r.costNewJugsAED),
    })),
    h('p', { class: 'hint' }, t('plan.workingPrices', { date: formatDate(CONSTANTS.priceSmallBottle.checked) })),
    h('a', { class: 'link', href: '#sources' }, t('plan.seeSources')),
  ];
}

export default {
  id: 'plan',
  time: 'morning',
  titleKey: 'plan.title',

  render(ctx) {
    const trip = ctx.state.trip;
    const saved = { ...FIRST_PLAN, ...trip?.plan };

    const people = stepper({ id: 'p-people', label: t('plan.people'), value: saved.people, ...LIMITS.people, iconName: 'people' });
    const days = stepper({ id: 'p-days', label: t('plan.days'), value: saved.days, ...LIMITS.days, iconName: 'calendar' });
    const extra = stepper({ id: 'p-extra', label: t('plan.extra'), value: saved.extraLitresPerPersonDay, ...LIMITS.extraLitres, maxLength: 2 });
    const hint = (key) => t('plan.perDayHint', { n: formatNumber(CONSTANTS[key].value) });

    const answer = h('div', { class: 'answer', 'aria-live': 'polite' });
    const under = h('div');
    const minimum = h('p', { class: 'minimum' });
    const workingBody = h('div');

    const ongoing = trip && !trip.end;
    const form = h('form', { id: 'form-plan', class: 'stack', novalidate: true },
      tripSteps('plan'),
      h('div', { class: 'pair' }, people.root, days.root),
      choices({
        name: 'weather', legend: t('plan.weather'), hideLegend: true, value: saved.weather,
        options: [
          { value: 'normal', label: t('plan.weatherNormal'), iconName: 'sun' },
          { value: 'hot', label: t('plan.weatherHot'), iconName: 'hot' },
        ],
      }),
      // Extra features (for example the forecast) can add something here.
      renderWidgets(ctx.features?.planWidgets ?? [], { ...ctx, trip, planForm: { read: readPlan, setWeather } }),
      under,
      button({ id: 'plan-start', type: 'submit', iconEnd: 'arrow', label: t(ongoing ? 'plan.update' : 'plan.go') }),
      !ongoing && h('p', { class: 'count-hint' }, t('plan.countHint')),
      minimum,
      h('div', { class: 'folds' },
        fold({
          id: 'plan-adjust',
          label: t('plan.adjust'),
          children: [
            tickBox({ id: 'p-cooking', label: t('plan.cooking'), hint: hint('cooking'), checked: saved.cooking !== false }),
            tickBox({ id: 'p-washing', label: t('plan.washing'), hint: hint('washing'), checked: saved.washing !== false }),
            extra.root,
            trip && !trip.end && button({ id: 'plan-edit-before', label: t('plan.editBefore'), kind: 'quiet', onClick: editBefore }),
          ],
        }),
        fold({ id: 'plan-working', label: t('plan.workingTitle'), children: workingBody })));

    // Reads the form, or gives null if a number is missing or wrong.
    function readPlan() {
      const read = [
        [people.input, LIMITS.people, {}],
        [days.input, LIMITS.days, {}],
        [extra.input, LIMITS.extraLitres, { optional: true, emptyValue: 0 }],
      ].map(([input, limits, options]) => {
        const result = readWholeNumber(input, limits, options);
        setFieldError(input, result.error ?? null);
        return result;
      });
      if (read.some((r) => r.error)) return null;
      return {
        people: read[0].value,
        days: read[1].value,
        weather: radioValue(form, 'weather') === 'hot' ? 'hot' : 'normal',
        cooking: form.querySelector('#p-cooking').checked,
        washing: form.querySelector('#p-washing').checked,
        extraLitresPerPersonDay: read[2].value,
      };
    }

    // Lets a feature pick the weather for the family (they can still change it).
    function setWeather(value) {
      const radio = form.querySelector(`input[name="weather"][value="${value === 'hot' ? 'hot' : 'normal'}"]`);
      if (!radio) return;
      radio.checked = true;
      update();
    }

    // Runs every time something changes.
    function update() {
      const plan = readPlan();
      if (!plan) return null; // keep the last good picture while they type
      const r = planWater(plan);
      fill(answer,
        h('strong', { class: 'giant' }, formatNumber(r.jugs, 0)),
        h('span', { class: 'answer-words' },
          h('b', {}, plural('plan.jugs', r.jugs)),
          h('span', {}, t('plan.litres', { n: formatNumber(r.totalLitres) }))));
      fill(under, planFacts(r));
      minimum.textContent = t(plan.weather === 'hot' ? 'plan.minimumHot' : 'plan.minimum');
      fill(workingBody, working(plan, r));
      ctx.scene.setPlan(plan, r);
      return { plan, result: r };
    }

    async function editBefore() {
      const baseline = await askLastTrip(trip.baseline, t('before.save'));
      if (!baseline) return;
      trip.baseline = baseline;
      ctx.save();
      ctx.toast(t('plan.saved'));
    }

    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const ready = update();
      if (!ready) {
        focusFirstError(form);
        return;
      }
      if (trip && !trip.end) {
        // Same trip, new plan: keep the code, the counts and the last trip.
        trip.plan = ready.plan;
        trip.planResult = ready.result;
        ctx.save();
        ctx.toast(t('plan.saved'));
        ctx.go('camp');
        return;
      }
      // The finished trip can't be sent after this, so check first.
      if (trip && !await askSure({ title: t('plan.startNew'), text: t('result.newTripText'), yes: t('result.newTripYes') })) return;
      const baseline = await askLastTrip(null, t('plan.start'));
      if (!baseline) return; // closed the sheet: no trip yet
      if (trip) ctx.state.pastTrips.push(trip);
      ctx.state.trip = createTrip({ code: uniqueTripCode(ctx), plan: ready.plan, planResult: ready.result });
      ctx.state.trip.baseline = baseline;
      ctx.save();
      ctx.go('camp');
    });

    update();
    return [
      h('div', { class: 'sky' }, h('h1', { class: 'visually-hidden' }, t('plan.title')), answer),
      h('div', { class: 'panel' }, form),
    ];
  },
};
