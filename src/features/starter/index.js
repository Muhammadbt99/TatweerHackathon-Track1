// START A KIT GROUP (#starter, in the menu): pick how many families, and see
// how many kits, what the jugs and pumps cost, and after how many borrowed
// trips that money is saved. Then two messages to send: one to the families,
// one to a water shop. It works before consent: it saves nothing.

import { h, fill } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button, stepper } from '../../ui/components.js';
import { sendText, copyText } from '../../ui/send.js';
import { readWholeNumber, setFieldError } from '../../ui/forms.js';
import { facts } from '../../screens/plan.js';
import { t, plural, formatNumber, formatMoney } from '../../strings.js';
import { DEPOSIT_AED } from '../kits/kits.js';
import { FAMILIES, PUMP_AED, starterPlan } from './numbers.js';
import { printKitSheet } from './sheet.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

const say = (key, vars) => t(`starter.${key}`, vars);
const num = (n) => formatNumber(n, 0);
const aed = (n) => t('common.aed', { n: num(Math.ceil(n)) }); // rounded up, so nobody collects too little

// The two messages, with this group's numbers.
export const messageFor = (kind, p) => say(`message.${kind}`, {
  families: num(p.families), kits: num(p.kits), jugs: num(p.jugs), each: num(Math.ceil(p.perFamilyAed)), deposit: num(DEPOSIT_AED),
});

let lastFamilies = 10; // kept when the screen is drawn again, for example in another language

function render(ctx) {
  let plan = starterPlan(lastFamilies);
  const field = stepper({ id: 'starter-families', label: say('families'), value: plan.families, ...FAMILIES, maxLength: 2, iconName: 'people' });
  const answer = h('div', { class: 'answer', id: 'starter-answer', 'aria-live': 'polite' });
  const under = h('div', { id: 'starter-facts' });
  const texts = { families: h('p', { class: 'starter-message', id: 'starter-text-families' }), shop: h('p', { class: 'starter-message', id: 'starter-text-shop' }) };

  function show() {
    fill(answer,
      h('strong', { class: 'giant' }, num(plan.kits)),
      h('span', { class: 'answer-words' }, h('b', {}, plural('starter.kits', plan.kits)), h('span', {}, say('contents', { jugs: num(plan.jugs), pumps: num(plan.pumps) }))));
    fill(under, facts([
      { iconName: 'coin', number: aed(plan.costAed), words: say('cost') },
      { iconName: 'people', number: aed(plan.perFamilyAed), words: say('perFamily') },
    ]),
    h('p', { class: 'goal' }, icon('check'), h('span', {}, say('payback', { n: num(plan.tripsToPayBack), saved: num(Math.floor(plan.savedPerTripAed)) }))),
    h('p', { class: 'hint' }, say('notPriced')));
    for (const [kind, node] of Object.entries(texts)) node.textContent = messageFor(kind, plan);
  }
  field.input.addEventListener('input', () => {
    const read = readWholeNumber(field.input, FAMILIES, {});
    setFieldError(field.input, read.error ?? null);
    if (read.error) return; // keep the last good answer while they type
    lastFamilies = read.value;
    plan = starterPlan(read.value);
    show();
  });
  show();

  const message = (kind) => h('section', { class: 'stack', 'aria-labelledby': `starter-h-${kind}` },
    h('h2', { id: `starter-h-${kind}`, class: 'kits-heading' }, say(`to.${kind}`)),
    texts[kind],
    h('div', { class: 'starter-buttons' },
      button({ id: `starter-send-${kind}`, label: say('send'), kind: 'soft', iconName: 'share', onClick: () => sendText(ctx, messageFor(kind, plan)) }),
      button({ id: `starter-copy-${kind}`, label: say('copy'), kind: 'quiet', iconName: 'copy', onClick: () => copyText(ctx, messageFor(kind, plan), say('copied')) })));

  return [
    h('div', { class: 'sky' }, h('h1', { class: 'starter-title' }, say('title')), answer),
    h('div', { class: 'panel' }, h('div', { class: 'stack' },
      field.root,
      under,
      h('h2', { class: 'kits-heading' }, say('steps')),
      h('ol', { class: 'starter-steps' }, [1, 2, 3, 4].map((n) => h('li', {}, say(`step.${n}`, { deposit: num(DEPOSIT_AED) })))),
      h('h2', { class: 'kits-heading' }, say('sheet.title')),
      h('p', {}, say('sheet.about')),
      button({ id: 'starter-print', label: say('sheet.print'), kind: 'soft', iconName: 'print', onClick: printKitSheet }),
      message('families'),
      message('shop'),
      button({ id: 'starter-kits', label: say('openKits'), iconEnd: 'arrow', onClick: () => ctx.go('kits') }),
      h('p', { class: 'hint' }, say('honest')))),
  ];
}

export const starterScreen = { id: 'starter', time: 'morning', titleKey: 'starter.title', open: true, render };

export default {
  id: 'starter',
  strings: { en, ar },
  styles: [new URL('./starter.css', import.meta.url).href],
  screens: [starterScreen],
  menuItems: [{ screen: 'starter', iconName: 'people', labelKey: 'starter.title' }],
  sources: [
    {
      labelKey: 'starter.src.pump', valueKey: 'starter.src.pumpValue', value: PUMP_AED,
      source: 'Carrefour UAE: manual hand pump for water bottles',
      url: 'https://www.carrefouruae.com/mafuae/en/utensils-gadgets/rahalife-water-bottles-pump-manual-hand-pressure-drinking-water-pump-with-an-extra-tube-and-fits-most-2-6-gallon-water-coolers-and-jars/p/6294018705246',
      where: 'Price shown on the product page', checked: '2026-12-10', basis: 'source',
    },
    {
      labelKey: 'starter.src.share', valueKey: 'starter.src.shareValue', noteKey: 'starter.src.shareNote',
      source: 'Refill Camp team: our own choice', where: 'docs/feasibility.md, "Starting size"', checked: '2026-12-19', basis: 'team choice',
    },
  ],
};
