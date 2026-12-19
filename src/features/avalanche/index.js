// BOTTLE AVALANCHE (#avalanche): the demo-day moment. Somebody picks the
// number of people, days and the weather, taps "Show me", and small
// plastic bottles rain down and pile up until they fill the picture. Then
// they are swept away, and the big jugs that hold the same water drop in.
//
// It is open before the consent screen (open: true), for judges and a
// demo-day audience, so it saves NOTHING: no trip, no counts, no settings.
// The last numbers are only kept in memory, so switching language keeps them.
//
// Files in this folder:
//   numbers.js       the numbers, all from planWater() in src/plan.js (tested)
//   motion.js        where each bottle and jug is at each moment (tested)
//   words.js         the sentences in English and Arabic (tested)
//   stage.js         the canvas that draws it
//   real-results.js  the team's real results, shown under the picture once filled in

import { h, fill } from '../../ui/dom.js';
import { qrSvg } from '../../ui/qr.js';
import { screenLink } from '../../ui/address.js';
import { t, getLanguage, languageInfo } from '../../strings.js';
import { LIMITS } from '../../constants.js';
import { button, stepper, choices, fold } from '../../ui/components.js';
import { readWholeNumber, setFieldError, radioValue, focusFirstError } from '../../ui/forms.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { avalancheNumbers } from './numbers.js';
import { counterText, equalsText, finalSentence, scaleNotes, workingLine, realResultsLine, say } from './words.js';
import { REAL_RESULTS } from './real-results.js';
import { createStage } from './stage.js';

// What the screen shows first. Changed by the person, in memory only.
let choice = { people: 4, days: 2, weather: 'normal' };

const prefersLessMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

function render() {
  const lang = getLanguage();
  const rtl = languageInfo(lang).dir === 'rtl';
  let current = null;

  const people = stepper({ id: 'av-people', label: t('plan.people'), value: choice.people, ...LIMITS.people, iconName: 'people' });
  const days = stepper({ id: 'av-days', label: t('plan.days'), value: choice.days, ...LIMITS.days, iconName: 'calendar' });

  // The words over the picture. Screen readers get the result from the
  // status line in the panel instead (the counter changes too fast to read).
  const count = h('p', { class: ['avalanche-count', 'is-intro'] }, t('avalanche.intro'));
  const final = h('p', { class: 'avalanche-final' });
  const notes = h('p', { class: 'avalanche-notes' });
  const callout = h('div', { class: 'avalanche-callout', 'aria-hidden': 'true' }, count, notes, final);

  const status = h('p', { id: 'av-status', class: 'avalanche-status', role: 'status' });
  const again = button({ id: 'av-again', label: t('avalanche.again'), kind: 'soft', iconName: 'undo', onClick: () => start() });
  again.hidden = true;
  const workingBody = h('div', { class: 'fold-body-inner' });
  // Made once: replacing it while someone taps it would lose the tap.
  const sourcesLink = h('a', { class: 'link', href: '#sources' }, t('plan.seeSources'));

  const stage = createStage({
    label: t('avalanche.picture'),
    rtl,
    // The jugs stand below the words, so the words never cover them.
    reserveTop: () => callout.offsetTop + callout.offsetHeight + 8,
    onCount: (bottles) => {
      count.textContent = counterText(lang, bottles);
    },
    onPhase: (phase) => {
      if (phase !== 'jugs' && phase !== 'done') return;
      count.classList.add('is-water');
      count.textContent = equalsText(lang, current.jugs);
      if (phase !== 'done') return;
      final.classList.remove('is-waiting');
      status.textContent = [finalSentence(lang, current), ...scaleNotes(lang, current)].join(' ');
      again.hidden = false;
    },
  });
  const stageBox = h('div', { class: 'avalanche-stage' }, stage.canvas, callout);

  const form = h('form', { id: 'form-avalanche', class: 'stack', novalidate: true },
    h('div', { class: 'pair' }, people.root, days.root),
    choices({
      name: 'av-weather', legend: t('plan.weather'), hideLegend: true, value: choice.weather,
      options: [
        { value: 'normal', label: t('plan.weatherNormal'), iconName: 'sun' },
        { value: 'hot', label: t('plan.weatherHot'), iconName: 'hot' },
      ],
    }),
    button({ id: 'av-show', type: 'submit', label: t('avalanche.show'), iconName: 'bottle' }));

  // Reads the boxes, or gives null (and shows the red messages) if a number is wrong.
  function read() {
    const [p, d] = [[people.input, LIMITS.people], [days.input, LIMITS.days]].map(([input, limits]) => {
      const result = readWholeNumber(input, limits);
      setFieldError(input, result.error ?? null);
      return result;
    });
    if (p.error || d.error) return null;
    return { people: p.value, days: d.value, weather: radioValue(form, 'av-weather') === 'hot' ? 'hot' : 'normal' };
  }

  // "How we worked it out", for the numbers in the boxes now.
  function updateWorking() {
    const picked = read();
    if (!picked) return null;
    const numbers = avalancheNumbers(picked);
    fill(workingBody,
      h('p', {}, workingLine(lang, numbers)),
      h('p', { class: 'hint' }, say(lang, 'avalanche.drinkingOnly')));
    return { picked, numbers };
  }

  function start() {
    const ready = updateWorking();
    if (!ready) {
      focusFirstError(form);
      return;
    }
    choice = ready.picked;
    current = ready.numbers;
    count.classList.remove('is-intro', 'is-water');
    count.textContent = counterText(lang, 0);
    // The last words are put in now but stay invisible until the end, so
    // the picture can leave room for them from the start.
    final.textContent = finalSentence(lang, current);
    final.classList.add('is-waiting');
    notes.textContent = scaleNotes(lang, current).join(' ');
    status.textContent = '';
    again.hidden = true;
    const reduced = prefersLessMotion();
    // The still before/after picture (less motion) shows the bottles AND
    // the jugs, so the last line says it all and the counter is left out.
    count.hidden = reduced;
    // On a phone the picture is under the title: bring it into view.
    const box = stageBox.getBoundingClientRect();
    if (getComputedStyle(stageBox).position !== 'fixed' && (box.top < 0 || box.bottom > window.innerHeight)) {
      stageBox.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    }
    stage.play(current, { reduced });
  }

  form.addEventListener('input', () => updateWorking());
  form.addEventListener('change', () => updateWorking());
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    start();
  });
  updateWorking();

  const real = realResultsLine(lang, REAL_RESULTS);

  // A QR code that opens this screen, so a demo-day audience can try it on
  // their own phones. It always holds the public address (see address.js).
  const qrLink = screenLink(location.href, 'avalanche');
  const qrSlot = h('div', { class: 'avalanche-qr', 'data-screen': 'avalanche' },
    qrSvg(qrLink, { size: 180, label: t('avalanche.qrLabel') }),
    h('p', { class: 'hint' }, t('avalanche.qrHint')));

  return [
    h('div', { class: 'sky' }, h('h1', {}, t('avalanche.title')), h('p', { class: 'lede' }, t('avalanche.lede'))),
    stageBox,
    h('div', { class: 'panel' },
      h('div', { class: 'stack' },
        form,
        status,
        again,
        real && h('section', { class: 'avalanche-real' },
          h('h2', {}, t('avalanche.realTitle')),
          h('p', {}, h('bdi', {}, real.label), ': ', real.change)),
        h('div', { class: 'folds' }, fold({ id: 'av-working', label: t('plan.workingTitle'), children: [workingBody, sourcesLink] })),
        h('p', { class: 'hint' }, t('avalanche.nothingSaved')),
        qrSlot)),
  ];
}

export const avalancheScreen = {
  id: 'avalanche',
  time: 'morning',
  titleKey: 'avalanche.title',
  open: true, // works before consent: it saves nothing
  render,
};

export default {
  id: 'avalanche',
  strings: { en, ar },
  styles: [new URL('./avalanche.css', import.meta.url).href],
  screens: [avalancheScreen],
  menuItems: [{ screen: 'avalanche', iconName: 'bottle', labelKey: 'avalanche.title' }],
};
