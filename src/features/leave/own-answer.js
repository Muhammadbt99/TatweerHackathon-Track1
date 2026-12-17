// "Your own answer", on the Result tab: one question, asked once,
// "Without the jugs, how many small water bottles would you have opened on
// this trip?". The answer minus the bottles this trip used is shown as
// bottles avoided "by your own answer", always apart from the app's own
// estimate (which comes from the last trip). Saved in the trip's record
// (record.js), so it can be changed later.

import { h } from '../../ui/dom.js';
import { button, stepper } from '../../ui/components.js';
import { t, formatNumber } from '../../strings.js';
import { toAsciiDigits } from '../../ui/forms.js';
import { loadRecord, saveRecord, ownAvoided, MAX_WOULD_HAVE } from './record.js';
import { play } from '../../ui/sound.js';

const say = (key, vars) => t(`leave.${key}`, vars);

// The line under the question once it is answered.
export function answerLine(wouldHave, used) {
  const n = ownAvoided(wouldHave, used);
  if (n === null) return say('own.noCount', { would: formatNumber(wouldHave, 0) });
  if (n === 0) return say('own.noneSaved', { would: formatNumber(wouldHave, 0), used: formatNumber(used, 0) });
  return say('own.result', { n: formatNumber(n, 0), would: formatNumber(wouldHave, 0), used: formatNumber(used, 0) });
}

export function ownAnswer(ctx, code) {
  const used = ctx.results?.bottlesCounted ?? null;
  const box = h('section', { class: 'leave-own stack', id: 'leave-own', 'aria-labelledby': 'leave-own-title' });
  let editing = false;

  function show() {
    const { wouldHave } = loadRecord(ctx.keys, code);
    const title = h('h3', { id: 'leave-own-title' }, say('own.title'));
    if (wouldHave !== null && !editing) {
      box.replaceChildren(title,
        h('p', { class: 'leave-own-line', id: 'leave-own-line' }, answerLine(wouldHave, used)),
        h('p', { class: 'hint' }, say('own.apart')),
        button({ id: 'leave-own-change', kind: 'quiet', label: say('own.change'), onClick: () => { editing = true; show(); } }));
      return;
    }
    const field = stepper({ id: 'leave-own-number', label: say('own.ask'), value: wouldHave, min: 0, max: MAX_WOULD_HAVE, maxLength: 3 });
    field.input.addEventListener('input', () => {
      field.input.removeAttribute('aria-invalid');
      field.root.querySelector('.field-error').hidden = true;
    });
    const save = button({
      id: 'leave-own-save', label: say('own.save'), kind: 'soft', iconName: 'check',
      onClick: () => {
        const raw = toAsciiDigits(field.input.value).trim();
        const n = /^\d+$/.test(raw) ? Number(raw) : null;
        const error = field.root.querySelector('.field-error');
        if (n === null || n > MAX_WOULD_HAVE) {
          error.textContent = say('own.needNumber');
          error.hidden = false;
          field.input.setAttribute('aria-invalid', 'true');
          field.input.focus();
          play('oops');
          return;
        }
        if (!saveRecord(ctx.keys, code, { wouldHave: n })) ctx.toast(say('saveFailed'));
        editing = false;
        show();
      },
    });
    box.replaceChildren(title, field.root, h('p', { class: 'hint' }, say('own.hint')), save);
  }
  show();
  return box;
}
