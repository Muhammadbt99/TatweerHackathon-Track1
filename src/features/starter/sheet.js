// The kit sheet: one printed page that stays with a kit. What should be in
// it, how to look after it, and a table the keeper fills in by hand, for
// groups that don't want to use a phone for this.
//
// It asks for a family code, never a name or a phone number, like the kit
// library. The page is a separate box that only shows on paper (starter.css).

import { h } from '../../ui/dom.js';
import { t, formatNumber } from '../../strings.js';
import { DEPOSIT_AED } from '../kits/kits.js';
import { JUGS_PER_KIT } from './numbers.js';

export const PARTS = ['jugs', 'pump', 'cups', 'handle'];
export const CARE = [1, 2, 3, 4];
export const COLUMNS = ['family', 'out', 'back', 'all', 'deposit'];
export const ROWS = 10;

const say = (key, vars) => t(`starter.sheet.${key}`, vars);

export function kitSheet() {
  return h('div', { class: 'starter-print', 'aria-hidden': 'true' },
    h('h1', {}, say('title')),
    h('p', { class: 'starter-print-code' }, say('code')),
    h('div', { class: 'starter-print-two' },
      h('section', {}, h('h2', {}, say('inside')),
        h('ul', {}, PARTS.map((part) => h('li', {}, say(`part.${part}`, { n: formatNumber(JUGS_PER_KIT, 0) }))))),
      h('section', {}, h('h2', {}, say('care')),
        h('ul', {}, CARE.map((n) => h('li', {}, say(`care.${n}`)))))),
    h('table', {},
      h('thead', {}, h('tr', {}, COLUMNS.map((c) => h('th', { scope: 'col' }, say(`col.${c}`, { aed: formatNumber(DEPOSIT_AED, 0) }))))),
      h('tbody', {}, Array.from({ length: ROWS }, () => h('tr', {}, COLUMNS.map(() => h('td', {})))))),
    h('p', {}, say('privacy')),
    h('p', { class: 'starter-print-foot' }, say('foot')));
}

export function printKitSheet() {
  document.querySelector('.starter-print')?.remove();
  const sheet = kitSheet();
  document.body.append(sheet);
  document.documentElement.classList.add('is-printing-starter');
  window.addEventListener('afterprint', () => {
    sheet.remove();
    document.documentElement.classList.remove('is-printing-starter');
  }, { once: true });
  window.print();
}
