// Small shared pieces of the page: buttons, number steppers, choices, tick
// boxes, folds. Screens build their forms from these, so everything looks
// and behaves the same. Words are passed in already translated.

import { h } from './dom.js';
import { icon } from './icons.js';
import { t } from '../strings.js';
import { toAsciiDigits } from './forms.js';

// The three steps of a trip: plan, count, result. With current = null it is
// the full list (first screen); with current = 'plan' etc. it is a short
// strip showing where you are, so nobody mistakes the app for a calculator.
export const TRIP_STEPS = ['plan', 'count', 'result'];
export function tripSteps(current = null) {
  const at = TRIP_STEPS.indexOf(current);
  const words = (step) => t(current ? `steps.short.${step}` : `steps.${step}`);
  return h('ol', { class: ['trip-steps', current ? 'is-strip' : 'is-list'], 'aria-label': t('steps.label') },
    TRIP_STEPS.map((step, i) => h('li', {
      class: [i < at && 'is-done', i === at && 'is-here'],
      'aria-current': i === at ? 'step' : undefined,
    },
    h('span', { class: 'step-number' }, i < at ? icon('check') : String(i + 1)),
    h('span', { class: 'step-words' }, words(step)),
    // Phones: the first screen's list shows these short words in one row,
    // so the tent, family and jugs behind it stay in view (screens.css).
    !current && h('span', { class: 'step-short', 'aria-hidden': 'true' }, t(`steps.short.${step}`)))));
}

// A button. kind = 'primary' (the main action), 'soft', 'quiet' or 'danger'.
export function button({ label, kind = 'primary', iconName = null, iconEnd = null, type = 'button', id, onClick, disabled = false, className = '' }) {
  return h('button', {
    type, id, disabled,
    class: ['btn', `btn-${kind}`, className],
    on: onClick ? { click: onClick } : undefined,
  }, iconName && icon(iconName), h('span', { class: 'btn-label' }, label), iconEnd && icon(iconEnd));
}

// Tapping does the action once; holding keeps doing it, faster than tapping.
export function repeatWhileHeld(btn, action) {
  let wait;
  let repeat;
  const stop = () => { clearTimeout(wait); clearInterval(repeat); };
  btn.addEventListener('click', action);
  btn.addEventListener('pointerdown', () => {
    stop();
    wait = setTimeout(() => { repeat = setInterval(action, 90); }, 450);
  });
  for (const type of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(type, stop);
  btn.addEventListener('contextmenu', (event) => event.preventDefault()); // no pop-up menu on a long press
}

// A number box with big − and + buttons. Typing works too (and Arabic digits
// are accepted). After a tap it sends an "input" event, so the screen
// updates as if somebody had typed.
export function stepper({ id, label, value = null, min, max, step = 1, maxLength = 3, iconName = null }) {
  const errorId = `${id}-error`;
  const input = h('input', {
    id, type: 'text', inputmode: 'numeric', pattern: '[0-9]*', autocomplete: 'off', maxlength: maxLength,
    placeholder: '–',
    value: value === null || value === undefined ? '' : String(value),
    'aria-describedby': errorId,
  });

  function current() {
    const raw = toAsciiDigits(input.value).trim();
    return /^\d+$/.test(raw) ? Number(raw) : null;
  }
  // Shows − or + as "off" at the ends of the range. aria-disabled (not
  // disabled) keeps the keyboard on the button when the end is reached.
  function refresh() {
    const n = current();
    minus.setAttribute('aria-disabled', n !== null && n <= min ? 'true' : 'false');
    plus.setAttribute('aria-disabled', n !== null && n >= max ? 'true' : 'false');
  }
  function move(delta) {
    const n = current();
    // Empty: start at the lowest allowed number.
    const next = n === null ? Math.max(min, step > 1 ? step : min) : Math.min(max, Math.max(min, n + delta));
    if (String(next) === input.value) return;
    input.value = String(next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  const minus = h('button', { type: 'button', class: 'stepper-btn', 'aria-label': t('ui.less', { label }) }, icon('minus'));
  const plus = h('button', { type: 'button', class: 'stepper-btn', 'aria-label': t('ui.more', { label }) }, icon('plus'));
  repeatWhileHeld(minus, () => move(-step));
  repeatWhileHeld(plus, () => move(step));
  input.addEventListener('input', refresh);
  input.addEventListener('focus', () => input.select());
  refresh();

  const root = h('div', { class: 'field' },
    h('label', { for: id, class: 'field-label' }, iconName && icon(iconName), h('span', {}, label)),
    h('div', { class: 'stepper' }, minus, input, plus),
    h('p', { id: errorId, class: 'field-error', hidden: true }));
  return { root, input };
}

// Pick one of a few answers, shown as one row of buttons (or two per row
// with `grid`). They are real radio buttons; the chosen one also gets a tick.
export function choices({ name, legend, options, value = null, grid = false, hideLegend = false }) {
  const errorId = `${name}-error`;
  return h('fieldset', { class: 'field', 'aria-describedby': errorId },
    h('legend', { class: ['field-label', hideLegend && 'visually-hidden'] }, legend),
    h('div', { class: ['choices', grid && 'is-grid'] }, options.map((option) => h('label', { class: 'choice' },
      h('input', { type: 'radio', name, id: `${name}-${option.value}`, value: option.value, checked: option.value === value }),
      h('span', { class: 'choice-face' },
        icon('check', { className: 'choice-tick' }),
        option.iconName && icon(option.iconName, { className: 'choice-icon' }),
        h('span', {}, option.label))))),
    h('p', { id: errorId, class: 'field-error', hidden: true }));
}

// A tick box with its words.
export function tickBox({ id, label, hint = null, checked = false }) {
  return h('label', { class: 'tick', for: id },
    h('input', { type: 'checkbox', id, checked }),
    h('span', { class: 'tick-box', 'aria-hidden': 'true' }, icon('check')),
    h('span', { class: 'tick-words' }, label, hint && h('span', { class: 'hint' }, hint)));
}

// A bigger text box. dir="auto": an English answer on the Arabic page (or
// the other way round) still lines up from its own side.
export function textField({ id, label, hint, value = '', maxLength = 500, rows = 2 }) {
  return h('div', { class: 'field' },
    h('label', { for: id, class: 'field-label' }, label),
    h('textarea', { id, rows, maxlength: maxLength, dir: 'auto', value, 'aria-describedby': hint ? `${id}-hint` : undefined }),
    hint && h('p', { id: `${id}-hint`, class: 'hint' }, hint));
}

// Words that open to show more ("How we worked it out").
export function fold({ id, label, children }) {
  return h('details', { class: 'fold', id },
    h('summary', {}, h('span', {}, label), icon('down')),
    h('div', { class: 'fold-body' }, children));
}
