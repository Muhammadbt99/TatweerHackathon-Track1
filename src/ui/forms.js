// Reading numbers from boxes, and showing red messages next to them.
// Shared by every screen with a form.

import { play } from './sound.js';
import { t } from '../strings.js';
import { byId } from './dom.js';

// Phones set to Arabic may type ٣ instead of 3. Turn those digits into 0-9.
export function toAsciiDigits(text) {
  return String(text)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}

// Reads a whole number from text.
// Returns { value } when fine, { value, empty: true } when empty and allowed,
// or { error } with a message to show.
export function readWholeNumberText(text, { min, max }, { optional = false, emptyValue = null } = {}) {
  const raw = toAsciiDigits(text).trim();
  if (raw === '') {
    if (optional) return { value: emptyValue, empty: true };
    return { error: t('err.range', { min, max }), empty: true };
  }
  const n = /^\d+$/.test(raw) ? Number(raw) : NaN;
  if (!Number.isInteger(n) || n < min || n > max) return { error: t('err.range', { min, max }) };
  return { value: n };
}

// The same, straight from an <input>.
export function readWholeNumber(input, limits, options) {
  return readWholeNumberText(input.value, limits, options);
}

// Shows (or hides, with message = null) the red message under one box.
// The message box is the element with id "<input id>-error".
export function setFieldError(input, message) {
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  const box = byId(`${input.id}-error`);
  if (box) {
    box.textContent = message ?? '';
    box.hidden = !message;
  }
}

// Shows (or hides) a message box by its id: for radio groups and whole forms.
export function setMessage(id, message) {
  const box = byId(id);
  if (!box) return;
  box.textContent = message ?? '';
  box.hidden = !message;
}

export function radioValue(form, name) {
  const checked = form.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : null;
}

// Takes a red message away as soon as that answer is changed.
export function clearErrorsWhenFixed(form) {
  const clear = ({ target }) => {
    if (target.type === 'radio') setMessage(`${target.name}-error`, null);
    else if (target.getAttribute?.('aria-invalid') === 'true') setFieldError(target, null);
  };
  form.addEventListener('input', clear);
  form.addEventListener('change', clear);
}

// Puts the cursor in the first box with a problem, so it is easy to fix.
export function focusFirstError(form) {
  play('oops');
  const bad = form.querySelector('[aria-invalid="true"]');
  if (bad) bad.focus();
}
