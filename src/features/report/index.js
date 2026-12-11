// REPORT A RUBBISH SPOT (#report, "Report a rubbish spot" in the menu, and a
// small card on the Camp tab). A family that sees rubbish left behind picks
// the area, the kinds, roughly how much, the day, and maybe a landmark. The
// app writes a short message in the app's language, and the family sends it
// themselves: the phone's share menu, or WhatsApp with no number filled in,
// or copying. They pick the chat and press send. The app sends nothing.
//
// Files in this folder:
//   report.js  the choices, the checks, the message and the saved list (tested)
//
// No recipient is built in: we found no official WhatsApp number for
// reporting rubbish in Al Dhafra (see `sources` below). The screen shows the
// Abu Dhabi Government Contact Centre's number and the Environment Agency's
// violation form, both from the authorities' own pages, as something the
// family can use themselves. We have no agreement with any of them.
//
// No GPS: the area is picked from a fixed list of 6 places.
//
// Not open before consent: it keeps a short list on this phone (area,
// kinds, amount, date; never the landmark) under "refillcamp.reports", and
// the app only saves after consent. Example mode (?demo=1) never sends and
// never adds to the list.

import { h, fill } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button, choices, tickBox, textField } from '../../ui/components.js';
import { setFieldError, setMessage, radioValue } from '../../ui/forms.js';
import { askSure } from '../../ui/sheet.js';
import { copyText } from '../../ui/send.js';
import { t, formatNumber, formatDate } from '../../strings.js';
import { LITTER_KINDS } from '../../litter.js';
import { localDate } from '../../trip.js';
import { DEMO_TODAY } from '../../store.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import {
  AREAS, AMOUNTS, NOTE_MAX, MAX_DAYS_BACK, SAVED_KEY, CONTACT_CENTRE, LINKS,
  daysBefore, reportProblems, buildMessage, loadReports, saveReport,
} from './report.js';

const CHECKED = '2026-12-12';

// Example mode always uses the example "today", so its dates make sense.
const today = (ctx) => (ctx.isDemo ? DEMO_TODAY : localDate(new Date().toISOString()));

// --- sending -----------------------------------------------------------------------

// The same steps as src/ui/send.js sendText (share menu, then WhatsApp with
// no number, then copying), with words for this screen: sendText's words
// say "the team chat", and this message is not for the team.
// Returns true if the message was handed to the phone (we can't know if the
// person really pressed send), false in example mode or when they closed
// the share menu. `nav` and `win` are only for the tests.
export async function shareMessage(ctx, text, { nav = globalThis.navigator, win = globalThis.window } = {}) {
  if (ctx.isDemo) {
    ctx.toast(t('demo.disabled'));
    return false;
  }
  if (nav?.share) {
    try {
      await nav.share({ text });
      ctx.toast(t('report.shared'));
      return true;
    } catch (err) {
      if (err?.name === 'AbortError') return false; // the person closed the menu
    }
  }
  const opened = win?.open?.(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  if (opened) {
    opened.opener = null;
    ctx.toast(t('report.openedWhatsApp'));
  } else {
    await copyText(ctx, text, t('report.copied'));
  }
  return true;
}

// --- small pieces --------------------------------------------------------------------

// "Messages made on this phone: 3".
export const countText = (n) => t('report.count', { n: formatNumber(n, 0) });

function kindsField() {
  return h('fieldset', { class: 'field', 'aria-describedby': 'report-kinds-error' },
    h('legend', { class: 'field-label' }, t('report.kinds')),
    h('div', { class: 'report-kinds' }, LITTER_KINDS.map((kind) => tickBox({ id: `report-kind-${kind}`, label: t(`litter.${kind}`) }))),
    h('p', { id: 'report-kinds-error', class: 'field-error', hidden: true }));
}

function dateField(day) {
  return h('div', { class: 'field' },
    h('label', { for: 'report-date', class: 'field-label' }, icon('calendar'), h('span', {}, t('report.date'))),
    h('input', {
      id: 'report-date', type: 'date', class: 'report-input', value: day, max: day, min: daysBefore(day, MAX_DAYS_BACK),
      'aria-describedby': 'report-date-hint report-date-error',
    }),
    h('p', { id: 'report-date-hint', class: 'hint' }, t('report.dateHint', { n: formatNumber(MAX_DAYS_BACK, 0) })),
    h('p', { id: 'report-date-error', class: 'field-error', hidden: true }));
}

// "…call the Abu Dhabi Government Contact Centre on 800555." with the
// number as a link the person can tap to call.
function callLine() {
  const parts = t('report.whoCall').split('{phone}');
  const phone = h('bdi', { dir: 'ltr' }, h('a', { class: 'link', href: `tel:${CONTACT_CENTRE}` }, CONTACT_CENTRE));
  return h('p', {}, parts.flatMap((part, i) => (i === 0 ? [part] : [phone, part])));
}

function whoElse() {
  return h('div', { class: 'report-who' },
    h('h2', {}, t('report.whoTitle')),
    h('p', {}, t('report.whoNoLink')),
    callLine(),
    h('p', {}, t('report.whoForm')),
    h('ul', {}, LINKS.map((link) => h('li', {},
      h('a', { class: 'link', href: link.url, target: '_blank', rel: 'noopener noreferrer', dir: 'ltr', lang: 'en' }, link.title),
      h('span', { class: 'hint', dir: 'ltr', lang: 'en' }, link.site),
      h('span', { class: 'hint' }, t('report.checked', { date: formatDate(CHECKED) }))))));
}

// --- the screen ------------------------------------------------------------------------

function render(ctx) {
  const day = today(ctx);
  const note = textField({ id: 'report-note', label: t('report.note'), hint: t('report.noteHint', { n: formatNumber(NOTE_MAX, 0) }), maxLength: NOTE_MAX });
  const preview = h('p', { class: 'report-preview', dir: 'auto', 'aria-live': 'polite' });
  const past = h('div', { class: 'report-past' });

  const form = h('form', { id: 'form-report', class: 'stack', novalidate: true },
    h('p', { class: 'hint report-safe' }, icon('lock'), h('span', {}, t('report.noLocation'))),
    choices({ name: 'report-area', legend: t('report.area'), grid: true, options: AREAS.map((value) => ({ value, label: t(`report.area.${value}`) })) }),
    kindsField(),
    choices({ name: 'report-amount', legend: t('report.amount'), options: AMOUNTS.map((value) => ({ value, label: t(`report.amount.${value}`) })) }),
    dateField(day),
    note,
    h('h2', { class: 'report-heading' }, t('report.preview')),
    preview,
    button({ id: 'report-send', label: t('report.send'), type: 'submit', iconName: 'share' }),
    h('p', { class: 'hint' }, t('report.sendHint')),
    button({ id: 'report-copy', label: t('report.copy'), kind: 'soft', iconName: 'copy', onClick: async () => {
      const report = check();
      if (report) await copyText(ctx, buildMessage(report), t('report.copied'));
    } }));

  const dateInput = form.querySelector('#report-date');
  const read = () => ({
    area: radioValue(form, 'report-area'),
    kinds: LITTER_KINDS.filter((kind) => form.querySelector(`#report-kind-${kind}`)?.checked),
    amount: radioValue(form, 'report-amount'),
    date: dateInput.value,
    note: form.querySelector('#report-note').value,
  });

  // The message as it will be sent, or what is still missing.
  function drawPreview() {
    const report = read();
    preview.textContent = reportProblems(report, day).length === 0 ? buildMessage(report) : t('report.previewEmpty');
  }

  // Shows what is missing. Returns the report when it is complete.
  function check() {
    const report = read();
    const problems = reportProblems(report, day);
    setMessage('report-area-error', problems.includes('area') ? t('report.err.area') : null);
    setMessage('report-kinds-error', problems.includes('kinds') ? t('report.err.kinds') : null);
    setMessage('report-amount-error', problems.includes('amount') ? t('report.err.amount') : null);
    setFieldError(dateInput, problems.includes('date') ? t('report.err.date', { n: formatNumber(MAX_DAYS_BACK, 0) }) : null);
    if (problems.length === 0) return report;
    const first = { area: 'input[name="report-area"]', kinds: '#report-kind-waterBottles', amount: 'input[name="report-amount"]', date: '#report-date' }[problems[0]];
    form.querySelector(first)?.focus();
    return null;
  }

  function drawPast() {
    const list = loadReports(ctx.keys);
    fill(past, list.length > 0 && [
      h('h2', {}, t('report.past')),
      h('p', {}, h('b', {}, countText(list.length))),
      h('ul', { class: 'report-list' }, list.map((row) => h('li', { dir: 'auto' },
        [formatDate(row.date), t(`report.area.${row.area}`), t(`report.amount.${row.amount}`)].join(' · ')))),
      h('p', { class: 'hint' }, t('report.pastHint')),
      button({ id: 'report-clear', label: t('report.clear'), kind: 'quiet', iconName: 'trash', onClick: async () => {
        if (!await askSure({ title: t('report.clear'), text: t('report.clearSure'), yes: t('report.clear'), danger: true })) return;
        ctx.keys.remove(SAVED_KEY);
        drawPast();
        ctx.toast(t('report.cleared'));
      } }),
    ]);
  }

  form.addEventListener('input', drawPreview);
  form.addEventListener('change', drawPreview);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const report = check();
    if (!report) return;
    // The landmark goes in the message only; the list keeps the rest.
    if (await shareMessage(ctx, buildMessage(report))) {
      if (!saveReport(ctx.keys, report)) ctx.toast(t('report.saveFailed'));
      drawPast();
    }
  });

  drawPreview();
  drawPast();
  return [
    h('div', { class: 'sky' }, h('h1', {}, t('report.title')), h('p', { class: 'lede' }, t('report.lede'))),
    h('div', { class: 'panel' }, h('div', { class: 'stack' },
      ctx.isDemo && h('p', { class: 'safety' }, icon('warn'), h('span', {}, t('demo.disabled'))),
      form,
      past,
      whoElse(),
      h('p', { class: 'hint report-safe' }, icon('lock'), h('span', {}, t('report.privacy'))))),
  ];
}

// The card on the Camp tab: opens the screen.
function renderCard(ctx) {
  const n = loadReports(ctx.keys).length;
  return h('button', {
    type: 'button', class: 'report-card', id: 'report-open', 'aria-describedby': n > 0 ? 'report-card-count' : undefined,
    on: { click: () => ctx.go('report') },
  },
  icon('trash', { className: 'report-icon' }),
  h('span', { class: 'report-words' },
    h('b', {}, t('report.card')),
    n > 0 && h('span', { class: 'report-count', id: 'report-card-count' }, countText(n))),
  icon('arrow', { className: 'report-go' }));
}

export default {
  id: 'report',
  strings: { en, ar },
  styles: [new URL('./report.css', import.meta.url).href],
  campWidgets: [{ id: 'report', render: renderCard }],
  screens: [{ id: 'report', time: 'morning', titleKey: 'report.title', render }],
  menuItems: [{ screen: 'report', iconName: 'trash', labelKey: 'report.menu' }],
  sources: [
    {
      labelKey: 'report.src.contact.label',
      valueKey: 'report.src.contact.value',
      noteKey: 'report.src.contact.note',
      source: 'Environment Agency - Abu Dhabi: Contact Us',
      url: 'https://www.ead.gov.ae/en/ContactUs',
      where: 'Madinat Zayed Office (Al Dhafra Region): "Phone: 800555" (the same for the Abu Dhabi and Al Ain offices); and "Abu Dhabi Government Contact Center 800 555"',
      checked: CHECKED,
      basis: 'source',
    },
    {
      labelKey: 'report.src.waste.label',
      valueKey: 'report.src.waste.value',
      noteKey: 'report.src.waste.note',
      source: 'Department of Municipalities and Transport (Abu Dhabi City Municipality) news, 30 Jul 2026: proper disposal of bulky waste',
      url: 'https://www.dmt.gov.ae/en/adm/Media-Centre/News/30Jul2026',
      where: '"...the approved guidelines for the disposal of bulky waste by contacting the Abu Dhabi Government Contact Centre on 800555or through the TAMM platform and mobile application" (written with no space after 800555 on the page)',
      checked: CHECKED,
      basis: 'source',
    },
    {
      labelKey: 'report.src.form.label',
      valueKey: 'report.src.form.value',
      noteKey: 'report.src.form.note',
      source: 'Environment Agency - Abu Dhabi: Report a Violation',
      url: 'https://www.ead.gov.ae/en/Report-a-Violation',
      where: 'Page "Report a Violation", form "Environmental Violation" (name, email, emirate, subject, message)',
      checked: CHECKED,
      basis: 'source',
    },
    {
      labelKey: 'report.src.noNumber.label',
      valueKey: 'report.src.noNumber.value',
      noteKey: 'report.src.noNumber.note',
      source: 'Refill Camp team',
      where: 'On 12 Dec 2026 we looked on the pages of the Department of Municipalities and Transport, Al Dhafra Region Municipality, Tadweer and the Environment Agency - Abu Dhabi. None gives a WhatsApp number for reporting rubbish left at camps. Tadweer\'s website has a general "Contact us on WhatsApp" button. The Department\'s WhatsApp service (Abu Dhabi Media Office, 9 Aug 2021) is an automated menu for municipal emergencies that starts with the word "hello". Neither says it takes messages like this one, and we have no agreement with them, so the app has no number built in',
      checked: CHECKED,
      basis: 'team choice',
    },
    {
      value: NOTE_MAX,
      labelKey: 'report.src.note.label',
      valueKey: 'report.src.note.value',
      noteKey: 'report.src.note.note',
      source: 'Refill Camp team',
      where: 'The longest landmark note in a rubbish-spot message',
      checked: CHECKED,
      basis: 'team choice',
    },
  ],
};
