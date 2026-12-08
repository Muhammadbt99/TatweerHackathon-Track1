// Screen 1: Welcome + consent (#welcome).
// Shows what the app does, what it saves, and asks for the two ticks.

import { t } from '../strings.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, checkCard, note } from '../ui/components.js';
import { setMessage } from '../ui/forms.js';
import { duneScene } from '../ui/art.js';
import { languageToggle } from '../ui/language.js';

function howStep(iconName, title, text) {
  return h('li', { class: 'how-step' },
    h('span', { class: 'how-icon' }, icon(iconName)),
    h('span', { class: 'how-text' }, h('strong', {}, title), ' ', text));
}

export default {
  id: 'welcome',
  titleKey: 'step.welcome',

  render(ctx) {
    const consent = ctx.state.consent;
    const form = h('form', { id: 'form-welcome', class: 'consent-form', novalidate: true },
      checkCard({ id: 'w-parent', label: t('welcome.parentOk'), checked: Boolean(consent?.parentOk) }),
      checkCard({ id: 'w-understood', label: t('welcome.understood'), checked: Boolean(consent?.understood) }),
      h('p', { id: 'w-error', class: 'form-error', role: 'alert', hidden: true }),
      button({ label: t('welcome.continue'), type: 'submit', iconEnd: 'arrow' }));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const parentOk = form.querySelector('#w-parent').checked;
      const understood = form.querySelector('#w-understood').checked;
      if (!parentOk || !understood) {
        setMessage('w-error', t('welcome.needBoth'));
        return;
      }
      // Keep the first time they agreed; don't overwrite it on every visit.
      if (!ctx.state.consent?.at) {
        ctx.state.consent = { parentOk, understood, at: new Date().toISOString() };
        ctx.save();
      }
      ctx.go('plan');
    });

    // English or Arabic, right on the first screen (it is in the menu too).
    // The button names the other language in its own writing.
    const language = languageToggle({
      className: 'hero-lang',
      onPick: (code) => {
        ctx.switchLanguage?.(code);
        document.querySelector('.hero-lang')?.focus(); // keep the keyboard here
      },
    });

    return [
      // The picture and the title share one dune-coloured band.
      h('div', { class: 'hero' },
        h('div', { class: 'hero-art' }, duneScene('welcome'), language),
        h('div', { class: 'hero-band' },
          h('div', { class: 'hero-text' },
            h('h1', {}, t('welcome.title')),
            h('p', { class: 'lede' }, t('welcome.lede')),
            // Said up front: this is a test, and a parent agrees first.
            h('p', { class: 'hero-note' }, icon('people'), h('span', {}, t('welcome.heroNote')))))),
      h('div', { class: 'welcome-body' },
        h('div', { class: 'welcome-main' },
          h('h2', { class: 'section-title' }, t('welcome.howTitle')),
          h('ol', { class: 'how' },
            howStep('jug', t('welcome.how1Title'), t('welcome.how1')),
            howStep('count', t('welcome.how2Title'), t('welcome.how2')),
            howStep('chart', t('welcome.how3Title'), t('welcome.how3'))),
          h('div', { class: 'card about-test' },
            h('h2', { class: 'card-title' }, t('welcome.testTitle')),
            h('p', {}, t('welcome.testText'))),
          h('div', { class: 'card saved-card' },
            h('h2', { class: 'card-title' }, icon('lock'), h('span', {}, t('welcome.savedTitle'))),
            h('p', {}, t('welcome.saved'))),
          note(t('welcome.sameWay'), { kind: 'warn', iconName: 'phone' })),
        h('div', { class: 'welcome-side' },
          h('div', { class: 'card consent-card' },
            h('h2', { class: 'card-title' }, t('welcome.consentTitle')),
            h('p', { class: 'hint' }, t('welcome.consentHint')),
            form))),
    ];
  },
};
