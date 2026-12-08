// Screen 2: Plan your water (#plan).
// The family sets people, days, weather and what the water is for. The jug
// picture, the bottle comparison and the money update as they change.
// The maths is in src/plan.js (planWater); this file only shows it.

import { t, formatNumber, formatMoney, formatDate } from '../strings.js';
import { CONSTANTS, LIMITS } from '../constants.js';
import { planWater } from '../plan.js';
import { newTripCode, createTrip } from '../trip.js';
import { h, fill } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, setButtonLabel, stepper, choiceGroup, checkCard, note } from '../ui/components.js';
import { readWholeNumber, setFieldError, setMessage, radioValue, focusFirstError } from '../ui/forms.js';
import { renderWidgets } from '../ui/features.js';
import { createJugPicture } from './plan-jugs.js';

const pct = () => Math.round(CONSTANTS.reserve.value * 100);
const litres = (n) => t('common.litres', { n: formatNumber(n) });

// "start" = no trip yet, "update" = trip in progress, "new" = last trip finished.
function startMode(trip) {
  if (!trip) return 'start';
  return trip.end ? 'new' : 'update';
}

// Trip codes must not repeat on this phone.
function uniqueTripCode(pastTrips) {
  const used = new Set(pastTrips.map((trip) => trip.code));
  let code = newTripCode();
  for (let tries = 0; used.has(code) && tries < 20; tries += 1) code = newTripCode();
  return code;
}

// One row of "How we worked it out".
function breakdownRow(label, amount, className) {
  return h('li', { class: className }, h('span', {}, label), h('span', { class: 'amount' }, litres(amount)));
}

function legendItem(swatch, text) {
  return h('li', {}, h('span', { class: ['swatch', `swatch-${swatch}`], 'aria-hidden': 'true' }), h('span', {}, text));
}

export default {
  id: 'plan',
  titleKey: 'step.plan',

  render(ctx) {
    const trip = ctx.state.trip;
    const saved = trip?.plan ?? {};

    // --- the form -----------------------------------------------------------
    const people = stepper({ id: 'p-people', label: t('plan.people'), value: saved.people, ...LIMITS.people, iconName: 'people' });
    const days = stepper({ id: 'p-days', label: t('plan.days'), value: saved.days, ...LIMITS.days, iconName: 'calendar' });
    const extra = stepper({
      id: 'p-extra', label: t('plan.extra'), hint: t('plan.extraHint'),
      value: saved.extraLitresPerPersonDay ?? 0, ...LIMITS.extraLitres, maxLength: 2, iconName: 'extra',
    });
    // --- the live picture (filled in by update) -------------------------------
    const picture = createJugPicture();
    const headline = h('div', { class: 'jug-headline' });
    const legend = h('ul', { class: 'jug-legend' });
    const instead = h('div', { class: 'jug-instead' });
    const visualNotes = h('div', { class: 'jug-notes' });
    // It sits inside the form, right after people and days, so on a phone
    // the jugs are in view while you press - and +.
    const visual = h('div', { id: 'plan-result', class: 'plan-visual', 'aria-live': 'polite' },
      h('h2', { class: 'visually-hidden' }, t('plan.resultTitle')),
      headline,
      h('div', { class: 'jug-stage' }, picture.root),
      legend,
      instead,
      visualNotes);

    const form = h('form', { id: 'form-plan', class: 'plan-form', novalidate: true },
      people.root,
      days.root,
      visual,
      choiceGroup({
        name: 'weather', legend: t('plan.weather'), idPrefix: 'p-weather', error: false,
        value: saved.weather === 'hot' ? 'hot' : 'normal',
        options: [
          { value: 'normal', label: t('plan.weatherNormal'), iconName: 'sun', hint: t('plan.perDayHint', { n: formatNumber(CONSTANTS.drinkingNormal.value) }) },
          { value: 'hot', label: t('plan.weatherHot'), iconName: 'hot', hint: t('plan.perDayHint', { n: formatNumber(CONSTANTS.drinkingHot.value) }) },
        ],
      }),
      h('fieldset', { class: 'field' },
        h('legend', { class: 'field-label' }, t('plan.uses')),
        checkCard({ id: 'p-cooking', label: t('plan.cooking'), checked: saved.cooking !== false, iconName: 'pot', hint: t('plan.perDayHint', { n: formatNumber(CONSTANTS.cooking.value) }) }),
        checkCard({ id: 'p-washing', label: t('plan.washing'), checked: saved.washing !== false, iconName: 'wash', hint: t('plan.perDayHint', { n: formatNumber(CONSTANTS.washing.value) }) })),
      extra.root);

    // --- the cards under the form ----------------------------------------------
    const swap = h('div', { id: 'plan-swap', class: 'card plan-swap' });
    const widgets = h('div', { id: 'plan-widgets', class: 'plan-widgets' });
    const details = h('div', { id: 'plan-details', class: 'card plan-details' });

    const mode = startMode(trip);
    const startLabel = { start: t('plan.start'), update: t('plan.update', { code: trip?.code }), new: t('plan.startNew') }[mode];
    const startButton = button({ id: 'plan-start', label: startLabel, iconEnd: 'arrow' });
    const actions = h('div', { class: 'plan-actions' },
      mode === 'new' && h('p', { id: 'plan-start-note', class: 'hint' }, t('plan.startNewNote', { code: trip.code })),
      startButton,
      h('p', { id: 'plan-error', class: 'form-error', role: 'alert', hidden: true }));

    // Reads the form. Shows a box's error only if it has something typed in
    // it, or if `showAll` is true (when the Start button is pressed).
    function readPlanForm(showAll) {
      const fields = [
        [people.input, LIMITS.people, {}],
        [days.input, LIMITS.days, {}],
        [extra.input, LIMITS.extraLitres, { optional: true, emptyValue: 0 }],
      ];
      const values = [];
      let ok = true;
      for (const [input, limits, options] of fields) {
        const result = readWholeNumber(input, limits, options);
        if (result.error) ok = false;
        setFieldError(input, result.error && (showAll || !result.empty) ? result.error : null);
        values.push(result.value);
      }
      if (!ok) return null;
      return {
        people: values[0],
        days: values[1],
        weather: radioValue(form, 'weather') === 'hot' ? 'hot' : 'normal',
        cooking: form.querySelector('#p-cooking').checked,
        washing: form.querySelector('#p-washing').checked,
        extraLitresPerPersonDay: values[2],
      };
    }

    function showHeadline(r) {
      if (!r) {
        fill(headline, h('p', { class: 'jug-empty-text' }, t('plan.empty')));
        return;
      }
      fill(headline,
        h('div', { class: 'jug-figure' },
          h('p', { class: 'kicker' }, t('plan.totalLabel')),
          h('p', { class: 'big-number' }, litres(r.totalLitres))),
        h('div', { class: 'jug-figure' },
          h('p', { class: 'kicker' }, t('plan.jugsLabel', { jugLitres: formatNumber(r.jugLitres) })),
          h('p', { class: 'big-number big-water' }, formatNumber(r.jugs, 0))));
    }

    function showLegend(r, drawn) {
      if (!r) {
        fill(legend);
        return;
      }
      const spare = Math.round((r.jugs * r.jugLitres - r.totalLitres) * 10) / 10;
      fill(legend,
        legendItem('water', t('plan.legendUse', { n: litres(r.subtotalLitres) })),
        legendItem('reserve', t('plan.legendReserve', { pct: pct(), n: litres(r.reserveLitres) })),
        spare > 0 && legendItem('spare', t('plan.legendSpare', { n: litres(spare) })),
        drawn.scale > 1 && h('li', { class: 'legend-scale' }, t('plan.legendScale', { n: drawn.scale })));
    }

    // "Instead of 34 small bottles", next to the jugs.
    function showInstead(r) {
      if (!r) {
        fill(instead);
        return;
      }
      const ml = Math.round(CONSTANTS.smallBottleLitres.value * 1000);
      fill(instead,
        icon('bottle', { className: 'instead-icon' }),
        h('div', { class: 'instead-text' },
          h('p', { class: 'kicker' }, t('plan.insteadOf')),
          h('p', { class: 'instead-line' },
            h('strong', { class: 'instead-number' }, formatNumber(r.smallBottlesEquivalent, 0)),
            ' ', t('plan.insteadBottles', { ml })),
          r.savingRefillOnlyAED > 0 && h('p', { class: 'instead-saving' }, t('plan.insteadSaving', { n: formatMoney(r.savingRefillOnlyAED) }))));
    }

    function showNotes(plan) {
      fill(visualNotes,
        plan && h('p', { class: 'hint' }, t('plan.jugsNote', { pct: pct() })),
        note(t('plan.minimum'), { kind: 'warn', className: 'strong' }),
        plan?.weather === 'hot' && note(t('plan.hotNote', { n: formatNumber(CONSTANTS.drinkingHot.value) }), { kind: 'warn', iconName: 'hot' }));
    }

    function showSwap(r) {
      if (!r) {
        swap.hidden = true;
        return;
      }
      swap.hidden = false;
      let saving;
      if (r.savingRefillOnlyAED > 0) saving = t('plan.saving', { n: formatMoney(r.savingRefillOnlyAED) });
      else if (r.savingRefillOnlyAED < 0) saving = t('plan.savingNegative', { n: formatMoney(-r.savingRefillOnlyAED), bottles: formatNumber(r.smallBottlesEquivalent, 0) });
      else saving = t('plan.savingZero');
      const ml = Math.round(CONSTANTS.smallBottleLitres.value * 1000);
      fill(swap,
        h('h2', { class: 'card-title' }, t('plan.drinkingTitle', { litres: formatNumber(r.drinkingLitres) })),
        h('p', { class: 'hint' }, t('plan.drinkingWhy')),
        h('div', { class: 'swap' },
          h('div', { class: 'swap-side swap-bottles' },
            icon('bottle', { className: 'swap-icon' }),
            h('p', { class: 'swap-number' }, formatNumber(r.smallBottlesEquivalent, 0)),
            h('p', { class: 'swap-what' }, t('plan.swapBottles', { ml })),
            h('p', { class: 'swap-cost' }, t('common.aed', { n: formatMoney(r.costSmallBottlesAED) })),
            h('p', { class: 'swap-each' }, t('plan.each', { price: formatMoney(CONSTANTS.priceSmallBottle.value) }))),
          h('p', { class: 'swap-or' }, t('plan.or')),
          h('div', { class: 'swap-side swap-jugs' },
            icon('jug', { className: 'swap-icon' }),
            h('p', { class: 'swap-number' }, formatNumber(r.drinkingJugRefills, 0)),
            h('p', { class: 'swap-what' }, t('plan.swapRefills')),
            h('p', { class: 'swap-cost' }, t('common.aed', { n: formatMoney(r.costJugRefillsAED) })),
            h('p', { class: 'swap-each' }, t('plan.each', { price: formatMoney(CONSTANTS.priceJugRefill.value) })))),
        h('p', { class: 'swap-saving' }, saving),
        h('p', {}, t('plan.newJugs', { n: formatNumber(r.drinkingJugRefills, 0), total: formatMoney(r.costNewJugsAED) })),
        h('p', { class: 'hint' },
          `${t('plan.prices', { date: formatDate(CONSTANTS.priceSmallBottle.checked) })} `,
          h('a', { href: '#sources' }, t('plan.seeSources'))));
    }

    function showDetails(plan, r) {
      if (!r) {
        details.hidden = true;
        return;
      }
      details.hidden = false;
      const drinkingKey = plan.weather === 'hot' ? 'drinkingHot' : 'drinkingNormal';
      fill(details,
        h('h2', { class: 'card-title' }, t('plan.breakdownTitle')),
        h('ul', { class: 'breakdown' },
          breakdownRow(t('plan.rowDrinking', { perDay: formatNumber(r.drinkingPerPersonDay), cite: t(`const.${drinkingKey}.cite`) }), r.drinkingLitres),
          plan.cooking && breakdownRow(t('plan.rowCooking', { perDay: formatNumber(r.cookingPerPersonDay), cite: t('const.cooking.cite') }), r.cookingLitres),
          plan.washing && breakdownRow(t('plan.rowWashing', { perDay: formatNumber(r.washingPerPersonDay), cite: t('const.washing.cite') }), r.washingLitres),
          r.extraPerPersonDay > 0 && breakdownRow(t('plan.rowExtra', { perDay: formatNumber(r.extraPerPersonDay) }), r.extraLitres),
          breakdownRow(t('plan.rowReserve', { pct: pct(), cite: t('const.reserve.cite') }), r.reserveLitres),
          breakdownRow(t('plan.rowTotal', { people: plan.people, days: plan.days }), r.totalLitres, 'total')));
    }

    // Lets features change the plan boxes, e.g. setPlan({ weather: 'hot' }).
    function setPlan(changes) {
      if ('people' in changes) people.input.value = String(changes.people);
      if ('days' in changes) days.input.value = String(changes.days);
      if ('extraLitresPerPersonDay' in changes) extra.input.value = String(changes.extraLitresPerPersonDay);
      if ('weather' in changes) form.querySelector(`#p-weather-${changes.weather === 'hot' ? 'hot' : 'normal'}`).checked = true;
      if ('cooking' in changes) form.querySelector('#p-cooking').checked = Boolean(changes.cooking);
      if ('washing' in changes) form.querySelector('#p-washing').checked = Boolean(changes.washing);
      for (const s of [people, days, extra]) s.refresh();
      update();
    }

    // Runs every time a plan box changes.
    function update(showAll = false) {
      const plan = readPlanForm(showAll);
      const result = plan ? planWater(plan) : null;
      showHeadline(result);
      showLegend(result, picture.update(result));
      showInstead(result);
      showNotes(plan);
      showSwap(result);
      showDetails(plan, result);
      fill(widgets);
      if (result) {
        const box = renderWidgets(ctx.features.planWidgets, { ...ctx, plan, result, setPlan });
        if (box) widgets.append(box);
      }
      return plan ? { plan, result } : null;
    }

    form.addEventListener('input', () => update());
    form.addEventListener('change', () => update());
    // Pressing Enter/Go on the phone keyboard should not start the trip by itself.
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      document.activeElement?.blur();
    });

    startButton.addEventListener('click', () => {
      const ready = update(true);
      if (!ready) {
        setMessage('plan-error', t('err.fixBoxes'));
        focusFirstError(form);
        return;
      }
      setMessage('plan-error', null);
      const { plan, result } = ready;
      const state = ctx.state;
      if (mode === 'update') {
        // Same trip, new plan: keep the code, the counts and the last-trip answers.
        state.trip.plan = plan;
        state.trip.planResult = result;
        ctx.save();
        ctx.go(state.trip.baseline ? 'trip' : 'before', t('plan.updated', { code: state.trip.code }));
        return;
      }
      if (mode === 'new') {
        // The finished trip can't be sent after this, so check first.
        if (!window.confirm(t('results.newTripConfirm'))) return;
        state.pastTrips.push(state.trip); // keep the finished trip
      }
      state.trip = createTrip({ code: uniqueTripCode(state.pastTrips), plan, planResult: result });
      ctx.save();
      ctx.go('before', t('plan.started', { code: state.trip.code }));
    });

    update();
    // Once the screen is on the page, let the water rise from empty.
    requestAnimationFrame(() => picture.replay());

    return [
      h('header', { class: 'screen-head' },
        h('h1', {}, t('plan.title')),
        h('p', { class: 'lede' }, t('plan.intro'))),
      form,
      h('div', { class: 'plan-lower' }, swap, widgets, actions, details),
    ];
  },
};
