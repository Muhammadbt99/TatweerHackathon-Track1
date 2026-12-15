// EMERGENCY NUMBERS (#emergency, in the menu and as a card on the Camp tab).
// Big buttons that call police, ambulance, fire, search and rescue, the
// coastguard and SAEED roadside help. The numbers and their source are in
// numbers.js.
//
// It saves nothing and sends nothing (a tap only asks the phone to call),
// so it opens before the consent ticks, and works with no internet.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { t } from '../../strings.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { NUMBERS, SOURCE } from './numbers.js';

// The first three are for life or fire: drawn in red.
const URGENT = ['police', 'ambulance', 'fire'];

function callButton(n) {
  const name = t(`emergency.${n.id}`);
  return h('li', {},
    h('a', {
      class: ['emergency-call', URGENT.includes(n.id) && 'is-urgent'],
      id: `emergency-${n.id}`,
      href: `tel:${n.dial}`,
      'aria-label': `${t('emergency.call', { name })}: ${n.shown}`,
    },
    icon('phone'),
    h('span', { class: 'emergency-name' }, name),
    h('bdi', { class: 'emergency-number', dir: 'ltr' }, n.shown)));
}

const screen = {
  id: 'emergency',
  time: 'night',
  titleKey: 'emergency.title',
  open: true, // saves nothing, so it works before the consent ticks

  render() {
    return [
      h('div', { class: 'sky' }, h('h1', {}, t('emergency.title')), h('p', { class: 'lede' }, t('emergency.lede'))),
      h('div', { class: 'panel' }, h('div', { class: 'stack' },
        h('ul', { class: 'emergency-list' }, NUMBERS.map(callButton)),
        h('p', { class: 'hint emergency-signal' }, icon('warn'), h('span', {}, t('emergency.signal'))))),
    ];
  },
};

const campWidget = {
  id: 'emergency-camp',
  render() {
    return h('a', { class: 'emergency-card', id: 'emergency-camp-link', href: '#emergency' },
      icon('phone'),
      h('span', { class: 'emergency-card-words' }, h('b', {}, t('emergency.title')), h('span', {}, t('emergency.cardText'))),
      icon('arrow', { className: 'emergency-go' }));
  },
};

export default {
  id: 'emergency',
  strings: { en, ar },
  styles: [new URL('./emergency.css', import.meta.url).href],
  screens: [screen],
  menuItems: [{ screen: 'emergency', iconName: 'phone', labelKey: 'emergency.title' }],
  campWidgets: [campWidget],
  sources: [{
    labelKey: 'emergency.src.label',
    valueKey: 'emergency.src.value',
    source: `${SOURCE.title} (${SOURCE.site})`,
    url: SOURCE.url,
    where: '"For immediate assistance anywhere in the UAE, dial: 999: Police 998: Ambulance 997: Fire Department (Civil Defence) 996: Coastguard 995: Search and Rescue"; "SAEED: 800 72233 (Abu Dhabi, Ajman, Umm Al Quwain, Fujairah, Ras Al Khaimah)"',
    checked: SOURCE.checked,
    basis: 'source',
  }],
};
