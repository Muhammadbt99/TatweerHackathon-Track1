// KIT LIBRARY (#kits, "Kit library" in the menu). The team lends Refill
// Camp kits (two 18.9 L jugs, a pump, steel cups, a carry handle) to
// families, with a deposit that is given back. This screen answers the
// judges' question "how many kits come back?" with "X of N".
//
// Files in this folder:
//   kits.js      the rules: status, summary, saving, the sticker link (tested)
//   stickers.js  the QR sticker sheet and the printed page
//
// Scanning a kit's sticker opens "<app address>?kit=K-03#kits". This screen
// reads the ?kit= part and opens that kit straight away (lend or return).
//
// Privacy: only kit codes, family codes and dates are saved, on this phone,
// under "refillcamp.kits". Example mode (?demo=1) shows made-up kits and
// never writes to the phone (ctx.keys keeps them in memory).

import { shareAddress } from '../../ui/address.js';
import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button, choices, tickBox } from '../../ui/components.js';
import { setFieldError, radioValue } from '../../ui/forms.js';
import { openSheet, askSure } from '../../ui/sheet.js';
import { copyText } from '../../ui/send.js';
import { facts } from '../../screens/plan.js';
import { t, plural, formatNumber, formatDate } from '../../strings.js';
import { localDate } from '../../trip.js';
import { DEMO_TODAY } from '../../store.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import {
  SAVED_KEY, DEPOSIT_AED, FAMILY_MAX, OUTCOMES, emptyLibrary, normalize, exampleLibrary, kitStatus, summary,
  addKit, canRemove, removeKit, lendKit, endLend, fixKit, familyProblem, cleanFamily, kitFromAddress, withoutKit, lendsCsv,
} from './kits.js';
import { stickerPage, printStickers } from './stickers.js';

// --- saving ---------------------------------------------------------------------------

function load(ctx) {
  const saved = ctx.keys.get(SAVED_KEY);
  if (saved === null) return ctx.isDemo ? exampleLibrary() : emptyLibrary();
  return normalize(saved);
}

function save(ctx, library) {
  if (ctx.keys.set(SAVED_KEY, library)) return true;
  ctx.showAlert('common.saveFailed');
  return false;
}

// Example mode always uses the example "today", so its dates make sense.
const today = (ctx) => (ctx.isDemo ? DEMO_TODAY : localDate(new Date().toISOString()));
const aed = (n) => t('common.aed', { n: formatNumber(n, 0) });

// --- small pieces ---------------------------------------------------------------------

// The status as a word with an icon (never colour alone).
const STATUS_ICONS = { home: 'check', out: 'calendar', broken: 'warn', lost: 'close' };
function statusBadge(status) {
  return h('span', { class: ['kit-status', `is-${status.kind}`] },
    icon(STATUS_ICONS[status.kind]),
    h('span', {}, t(`kits.status.${status.kind}`, { date: formatDate(status.since) })));
}

function lendForm(ctx, library, code, close) {
  const input = h('input', {
    id: 'kit-family', type: 'text', class: 'kit-input', maxlength: FAMILY_MAX, autocomplete: 'off',
    autocapitalize: 'characters', spellcheck: 'false', dir: 'auto', 'aria-describedby': 'kit-family-hint kit-family-error',
  });
  const deposit = tickBox({ id: 'kit-deposit', label: t('kits.deposit', { aed: aed(DEPOSIT_AED) }), checked: true });
  const form = h('form', { id: 'form-lend', class: 'stack', novalidate: true },
    h('div', { class: 'field' },
      h('label', { for: 'kit-family', class: 'field-label' }, t('kits.family')),
      input,
      h('p', { id: 'kit-family-hint', class: 'safety kit-hint' }, icon('warn'), h('span', {}, t('kits.familyHint'))),
      h('p', { id: 'kit-family-error', class: 'field-error', hidden: true })),
    deposit,
    button({ id: 'kit-lend', label: t('kits.lend'), type: 'submit', iconEnd: 'check' }));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const problem = familyProblem(input.value);
    setFieldError(input, problem && t(`kits.err.${problem}`, { n: FAMILY_MAX }));
    if (problem) {
      input.focus();
      return;
    }
    const family = cleanFamily(input.value);
    const next = lendKit(library, { code, family, date: today(ctx), deposit: form.querySelector('#kit-deposit').checked });
    close(next && { library: next, message: t('kits.lent', { code, family }) });
  });
  return form;
}

function endForm(ctx, library, code, lend, close) {
  const held = lend.deposit === 'held';
  const form = h('form', { id: 'form-end', class: 'stack', novalidate: true },
    h('p', {}, t('kits.outTo', { family: lend.family, date: formatDate(lend.out) }), ' ',
      h('span', { class: 'hint' }, held ? t('kits.depositHeld', { aed: aed(DEPOSIT_AED) }) : t('kits.noDeposit'))),
    choices({ name: 'kit-outcome', legend: t('kits.howEnded'), value: 'returned', options: OUTCOMES.map((value) => ({ value, label: t(`kits.outcome.${value}`) })) }),
    held && tickBox({ id: 'kit-deposit-back', label: t('kits.depositBack', { aed: aed(DEPOSIT_AED) }), checked: true }),
    button({ id: 'kit-end', label: t('kits.saveEnd'), type: 'submit', iconEnd: 'check' }));
  // A kit that came back usually gets its deposit back; a lost one usually
  // doesn't. Only a starting guess: the person can change the tick.
  form.addEventListener('change', (event) => {
    const tick = form.querySelector('#kit-deposit-back');
    if (tick && event.target.name === 'kit-outcome') tick.checked = event.target.value === 'returned';
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const outcome = radioValue(form, 'kit-outcome') ?? 'returned';
    const next = endLend(library, { code, date: today(ctx), outcome, depositBack: Boolean(form.querySelector('#kit-deposit-back')?.checked) });
    close(next && { library: next, message: t('kits.endSaved', { code, outcome: t(`kits.ended.${outcome}`) }) });
  });
  return form;
}

function lendHistory(library, code) {
  const lends = library.lends.filter((lend) => lend.kit === code).reverse(); // newest first
  if (lends.length === 0) return null;
  return h('div', { class: 'kit-history' },
    h('h3', {}, t('kits.history')),
    h('ul', {}, lends.map((lend) => h('li', { dir: 'auto' }, lend.outcome
      ? t('kits.historyLine', { family: lend.family, from: formatDate(lend.out), to: formatDate(lend.back), outcome: t(`kits.ended.${lend.outcome}`) })
      : t('kits.historyOut', { family: lend.family, from: formatDate(lend.out) })))));
}

// --- one kit: a sheet that lends it, ends its lend, or shows its sticker ---------------

async function openKit(ctx, code) {
  const library = load(ctx);
  if (!library.kits.some((kit) => kit.code === code)) {
    ctx.toast(t('kits.unknown', { code }));
    return;
  }
  const status = kitStatus(library, code);
  const answer = await openSheet({
    title: t('kits.kitTitle', { code }),
    className: 'kit-sheet',
    render: (close, show) => [
      h('p', {}, statusBadge(status)),
      status.kind === 'home' && lendForm(ctx, library, code, close),
      status.kind === 'out' && endForm(ctx, library, code, status.lend, close),
      (status.kind === 'broken' || status.kind === 'lost') && [
        h('p', {}, t('kits.endedOn', { date: formatDate(status.since), outcome: t(`kits.ended.${status.kind}`) })),
        button({ id: 'kit-fix', label: t('kits.fix'), iconName: 'check', onClick: () => {
          const next = fixKit(library, { code, date: today(ctx) });
          close(next && { library: next, message: t('kits.fixed', { code }) });
        } }),
      ],
      button({ id: 'kit-show-qr', label: t('kits.showQr'), kind: 'soft', iconName: 'qr', onClick: () => {
        show(t('kits.stickerTitle', { code }), stickerPage(code, shareAddress(location.href), () => close({ print: code })));
      } }),
      lendHistory(library, code),
      canRemove(library, code) && button({ id: 'kit-remove', label: t('kits.remove'), kind: 'quiet', iconName: 'trash', onClick: () => close({ remove: code }) }),
    ],
  });

  // Printing starts from the screen, after the sheet has closed.
  if (answer?.print) printStickers([answer.print], { address: shareAddress(location.href), demo: ctx.isDemo });
  if (answer?.remove) {
    if (!await askSure({ title: t('kits.remove'), text: t('kits.removeSure', { code }), yes: t('kits.remove'), danger: true })) return;
    const next = removeKit(load(ctx), code);
    if (next && save(ctx, next)) {
      ctx.refresh();
      ctx.toast(t('kits.removed', { code }));
    }
  }
  if (answer?.library && save(ctx, answer.library)) {
    ctx.refresh();
    ctx.toast(answer.message);
  }
}

// --- the screen ------------------------------------------------------------------------

const kitsScreen = {
  id: 'kits',
  time: 'morning',
  titleKey: 'kits.title',

  render(ctx) {
    // Opened from a sticker: open that kit once, then take ?kit= out of the
    // address so a redraw (after saving) doesn't open it again.
    const scanned = kitFromAddress(location.href);
    if (scanned) {
      history.replaceState(history.state, '', withoutKit(location.href));
      setTimeout(() => openKit(ctx, scanned), 0); // after the screen is on the page
    }

    const library = load(ctx);
    const s = summary(library);

    // The answer on the sky: "3 of 4 finished lends came back". Never a
    // percentage, and nothing made up when no lend has finished yet.
    const answer = s.finished > 0
      ? h('p', { class: 'answer', 'aria-live': 'polite' },
        h('strong', { class: 'giant' }, formatNumber(s.cameBack, 0)),
        h('span', { class: 'answer-words' }, h('b', {}, plural('kits.ofLends', s.finished)), t('kits.cameBack')))
      : h('p', { class: 'lede' }, s.out > 0 ? plural('kits.noneBack', s.out) : t('kits.none'));

    const add = button({ id: 'kits-add', label: t('kits.add'), iconName: 'plus', onClick: () => {
      const { code, library: next } = addKit(load(ctx), today(ctx));
      if (!save(ctx, next)) return;
      ctx.refresh();
      ctx.toast(t('kits.added', { code }));
    } });

    return [
      h('div', { class: 'sky' }, h('h1', {}, t('kits.title')), answer),
      h('div', { class: 'panel' }, h('div', { class: 'stack' },
        ctx.isDemo && h('p', { class: 'safety' }, icon('warn'), h('span', {}, t('kits.example'))),
        s.lends > 0 && facts([
          { iconName: 'calendar', number: formatNumber(s.out, 0), words: t('kits.factOut') },
          { iconName: 'coin', number: aed(s.heldAed), words: t('kits.factHeld') },
          s.finished > 0 && { iconName: 'warn', number: formatNumber(s.broken, 0), words: t('kits.factBroken'), className: s.broken > 0 && 'is-plastic' },
          s.finished > 0 && { iconName: 'close', number: formatNumber(s.lost, 0), words: t('kits.factLost'), className: s.lost > 0 && 'is-plastic' },
        ]),
        s.finished > 0 && h('p', { class: 'hint' }, t('kits.meaning')),
        h('h2', { class: 'kits-heading' }, t('kits.listTitle')),
        library.kits.length > 0
          ? h('ul', { class: 'kit-list' }, library.kits.map(({ code }) => h('li', {},
            h('button', { type: 'button', class: 'kit-row', id: `kit-${code}`, on: { click: () => openKit(ctx, code) } },
              icon('jug', { className: 'kit-icon' }),
              h('bdi', { class: 'kit-code' }, code),
              statusBadge(kitStatus(library, code)),
              icon('arrow', { className: 'kit-go' })))))
          : h('p', { class: 'hint' }, t('kits.empty')),
        add,
        library.kits.length > 0 && button({ id: 'kits-print', label: t('kits.print'), kind: 'soft', iconName: 'print', onClick: () => {
          printStickers(library.kits.map((kit) => kit.code), { address: shareAddress(location.href), demo: ctx.isDemo });
        } }),
        library.lends.length > 0 && button({ id: 'kits-copy', label: t('kits.copy'), kind: 'soft', iconName: 'copy', onClick: () => {
          copyText(ctx, lendsCsv(load(ctx)), t('kits.copied'));
        } }),
        h('p', { class: 'hint kits-privacy' }, icon('lock'), h('span', {}, t('kits.privacy'))))),
    ];
  },
};

export default {
  id: 'kits',
  strings: { en, ar },
  styles: [new URL('./kits.css', import.meta.url).href],
  screens: [kitsScreen],
  menuItems: [{ screen: 'kits', iconName: 'jug', labelKey: 'kits.menu' }],
};
