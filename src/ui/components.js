// Small shared pieces of the page: buttons, number steppers, choice cards,
// text boxes, cards and notes. Screens and features build their forms from
// these, so everything looks and behaves the same.
//
// Every piece returns a normal page element. Words are passed in already
// translated (call t() before), so these helpers don't care about language.

import { h } from './dom.js';
import { icon } from './icons.js';
import { t } from '../strings.js';
import { toAsciiDigits } from './forms.js';

// A button. kind = 'primary' (the main action), 'secondary' or 'danger'.
export function button({ label, kind = 'primary', iconName = null, iconEnd = null, type = 'button', id, onClick, disabled = false, className = '' }) {
  return h('button', {
    type, id, disabled,
    class: ['btn', `btn-${kind}`, className],
    on: onClick ? { click: onClick } : undefined,
  }, iconName && icon(iconName), h('span', { class: 'btn-label' }, label), iconEnd && icon(iconEnd));
}

// Changes a button's words but keeps its icon.
export function setButtonLabel(btn, label) {
  btn.querySelector('.btn-label').textContent = label;
}

// A link that looks like a button (for moving to another screen).
export function linkButton({ href, label, kind = 'secondary', iconName = null, iconEnd = null, className = '' }) {
  return h('a', { href, class: ['btn', `btn-${kind}`, className] },
    iconName && icon(iconName), h('span', { class: 'btn-label' }, label), iconEnd && icon(iconEnd));
}

// A red message box under a field (filled in by setFieldError).
export function fieldError(id) {
  return h('p', { id, class: 'field-error', hidden: true });
}

// A number box with big − and + buttons on each side.
// Typing still works (and Arabic digits are accepted), because 30 taps to
// reach 30 people would be silly. The buttons never go past min and max.
// After a tap it sends an "input" event, so the screen updates as if typed.
export function stepper({ id, label, hint, value = '', min, max, maxLength = 3, iconName = null, describedBy = [] }) {
  const hintId = hint ? `${id}-hint` : null;
  const errorId = `${id}-error`;
  const input = h('input', {
    id,
    type: 'text',
    inputmode: 'numeric',
    pattern: '[0-9]*',
    autocomplete: 'off',
    maxlength: maxLength,
    value: value === null || value === undefined ? '' : String(value),
    'aria-describedby': [hintId, ...describedBy, errorId].filter(Boolean).join(' '),
  });

  function current() {
    const raw = toAsciiDigits(input.value).trim();
    return /^\d+$/.test(raw) ? Number(raw) : null;
  }

  // Shows the − or + as "off" at the ends of the range. We use aria-disabled
  // (not disabled) so keyboard focus is not lost when the end is reached.
  function refresh() {
    const n = current();
    minus.setAttribute('aria-disabled', n !== null && n <= min ? 'true' : 'false');
    plus.setAttribute('aria-disabled', n !== null && n >= max ? 'true' : 'false');
  }

  function step(delta) {
    const n = current();
    // Empty or junk: start at the lowest allowed number.
    const next = n === null ? min : Math.min(max, Math.max(min, n + delta));
    if (String(next) === input.value) return;
    input.value = String(next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  const minus = h('button', {
    type: 'button', class: 'stepper-btn', 'data-step': '-1',
    'aria-label': t('ui.less', { label }),
    on: { click: () => step(-1) },
  }, icon('minus'));
  const plus = h('button', {
    type: 'button', class: 'stepper-btn', 'data-step': '1',
    'aria-label': t('ui.more', { label }),
    on: { click: () => step(1) },
  }, icon('plus'));
  input.addEventListener('input', refresh);
  refresh();

  const root = h('div', { class: 'field stepper-field' },
    h('label', { for: id, class: 'field-label' }, iconName && icon(iconName), h('span', {}, label)),
    hint && h('p', { id: hintId, class: 'hint' }, hint),
    h('div', { class: 'stepper' }, minus, input, plus),
    fieldError(errorId));
  return { root, input, refresh };
}

// A group of big radio-button cards (pick one).
// options: [{ value, label, hint, iconName }]
export function choiceGroup({ name, legend, idPrefix, options, value = null, row = false, error = true }) {
  const errorId = `${idPrefix}-error`;
  return h('fieldset', { class: 'field', 'aria-describedby': error ? errorId : undefined },
    h('legend', { class: 'field-label' }, legend),
    h('div', { class: ['choice-list', row && 'choice-row'] }, options.map((option) => {
      const id = `${idPrefix}-${option.idSuffix ?? option.value}`;
      const hintId = option.hint ? `${id}-hint` : null;
      return h('div', { class: 'choice' },
        h('input', { type: 'radio', name, id, value: option.value, checked: option.value === value, 'aria-describedby': hintId }),
        h('label', { for: id },
          option.iconName && icon(option.iconName, { className: 'choice-icon' }),
          h('span', { class: 'choice-text' },
            h('span', { class: 'choice-label' }, option.label),
            option.hint && h('span', { id: hintId, class: 'choice-hint' }, option.hint))));
    })),
    error && fieldError(errorId));
}

// One big tick box card.
export function checkCard({ id, label, hint, checked = false, iconName = null }) {
  const hintId = hint ? `${id}-hint` : null;
  return h('div', { class: 'check' },
    h('input', { type: 'checkbox', id, checked, 'aria-describedby': hintId }),
    h('label', { for: id },
      iconName && icon(iconName, { className: 'choice-icon' }),
      h('span', { class: 'choice-text' },
        h('span', { class: 'choice-label' }, label),
        hint && h('span', { id: hintId, class: 'choice-hint' }, hint))));
}

// A text box (one line, or several with rows > 1).
// dir="auto": an answer typed in English on the Arabic page (or the other
// way round) still lines up from the side its own language starts on.
export function textField({ id, label, hint, hintId, value = '', maxLength = 500, rows = 0 }) {
  const ownHintId = hint ? `${id}-hint` : null;
  const describedBy = [ownHintId, hintId].filter(Boolean).join(' ') || undefined;
  const box = rows > 0
    ? h('textarea', { id, rows, maxlength: maxLength, dir: 'auto', 'aria-describedby': describedBy, value })
    : h('input', { id, type: 'text', autocomplete: 'off', maxlength: maxLength, dir: 'auto', 'aria-describedby': describedBy, value });
  return h('div', { class: 'field' },
    h('label', { for: id, class: 'field-label' }, label),
    hint && h('p', { id: ownHintId, class: 'hint' }, hint),
    box);
}

// A card: a light box that groups related things.
export function card({ className = '', title = null, level = 'h2', children = [] } = {}) {
  return h('div', { class: ['card', className] }, title && h(level, { class: 'card-title' }, title), children);
}

// A short message with an icon. kind = 'info', 'warn' or 'good'.
export function note(text, { kind = 'info', iconName = null, className = '', id } = {}) {
  const icons = { info: 'info', warn: 'warn', good: 'check' };
  return h('div', { class: ['note', `note-${kind}`, className], id },
    icon(iconName ?? icons[kind] ?? 'info'),
    h('p', {}, text));
}

// One number with a label above and a unit below.
export function stat({ label, value, unit = null, className = '' }) {
  return h('div', { class: ['stat', className] },
    h('p', { class: 'stat-label' }, label),
    h('p', { class: 'stat-value' }, value),
    unit && h('p', { class: 'stat-unit' }, unit));
}
