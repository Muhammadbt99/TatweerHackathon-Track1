// TEAM RESULTS (#board): one page that adds up every test, for the team
// and the judges. It opens before consent, because it shows only numbers
// that are already public in evidence/ (no names, no notes, no quotes).
//
// Files in this folder:
//   data.js      the rows, made from evidence/*.csv by "npm run board"
//   csv.js       reads CSV text (tested)
//   rows.js      checks each row, and says why a row is not counted (tested)
//   maths.js     the sums and the pass rules (tested)
//   view.js      every word on the page (tested in English and Arabic)
//   examples.js  made-up rows for demo mode, labelled "Example data"
//
// "Paste rows" lets the team add family rows on this phone (kept with
// ctx.keys as "boardPasted", so "Delete all my data" removes them too).

import { h } from '../../ui/dom.js';
import { button, textField, fold } from '../../ui/components.js';
import { askSure } from '../../ui/sheet.js';
import { t, formatNumber } from '../../strings.js';
import { localDate } from '../../trip.js';
import { planWater } from '../../plan.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { TRIP_FILE, GATHERING_FILE, APP_TEST_FILE } from './data.js';
import { EXAMPLE_FILES } from './examples.js';
import { tripRecordsFromText, checkTrips, TRIP_FIELDS } from './rows.js';
import { boardModel, boardView } from './view.js';

const PASTED_KEY = 'boardPasted';

// The pasted rows saved on this phone, as trip records.
export function readPasted(keys) {
  const saved = keys.get(PASTED_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter((values) => values && typeof values === 'object')
    .map((values, i) => ({ source: 'pasted', line: i + 1, values }));
}

// What the last "Add rows" did, shown until the page is closed.
let lastPaste = null;
if (typeof window !== 'undefined') window.addEventListener('refillcamp:deleted', () => { lastPaste = null; });

function filesFor(ctx) {
  return ctx.isDemo ? EXAMPLE_FILES : { trips: TRIP_FILE, gatherings: GATHERING_FILE, appTests: APP_TEST_FILE };
}

// Adds pasted text. Only rows that pass every check are kept; the rest
// are listed with the reason.
function addPasted(ctx, text) {
  if (!text.trim()) {
    lastPaste = { status: t('board.paste.nothing'), skipped: [] };
    return;
  }
  const files = filesFor(ctx);
  const saved = readPasted(ctx.keys);
  const fresh = tripRecordsFromText(text, 'pasted');
  // First the rows already counted, then the new ones: so every row the
  // second check refuses is a new one.
  const before = checkTrips([...files.trips.records, ...saved]);
  const check = checkTrips([...before.accepted, ...fresh.records]);
  const added = fresh.records.filter((record) => check.accepted.includes(record));
  const refused = [...fresh.skipped, ...check.skipped].sort((a, b) => a.line - b.line);
  const keep = [...saved, ...added].map((record) => Object.fromEntries(TRIP_FIELDS.map((field) => [field, record.values[field] ?? ''])));
  if (added.length > 0 && !ctx.keys.set(PASTED_KEY, keep)) {
    ctx.showAlert('common.saveFailed');
    return;
  }
  lastPaste = { status: t('board.paste.added', { n: formatNumber(added.length, 0), skipped: formatNumber(refused.length, 0) }), skipped: refused };
}

const notes = (list) => list.filter(Boolean).map((text) => h('p', { class: 'hint' }, text));

function exampleTag(ctx) {
  return ctx.isDemo && h('span', { class: 'board-tag' }, t('board.example'));
}

function sectionHead(ctx, title) {
  return h('h2', {}, h('span', {}, title), ' ', exampleTag(ctx));
}

function chart(c) {
  if (c.bars.length === 0) return null;
  return h('figure', { class: 'board-chart' },
    h('figcaption', {}, h('h3', {}, c.title)),
    h('div', { class: 'board-bar-row board-axis', 'aria-hidden': 'true' }, h('span'), h('span', { class: 'board-axis-words' }, h('span', {}, c.fewer), h('span', {}, c.more)), h('span')),
    h('ul', { class: 'board-bars' }, c.bars.map((bar) => h('li', { class: ['board-bar-row', `is-${bar.kind}`] },
      h('span', { class: 'board-bar-code' }, h('bdi', { dir: 'ltr' }, bar.code), bar.tags.map((tag) => h('small', {}, tag))),
      h('span', { class: 'board-track', 'aria-hidden': 'true' },
        h('span', { class: 'board-goal-line' }),
        h('span', { class: ['board-bar', bar.pct < 0 ? 'is-fewer' : 'is-more', bar.held && 'is-held', bar.cut && 'is-cut'], style: { 'inline-size': `${Math.abs(bar.pct) / 2}%` } })),
      h('b', { class: 'board-bar-value' }, bar.valueText)))),
    h('p', { class: 'hint board-goal-key' }, h('span', { class: 'board-goal-swatch', 'aria-hidden': 'true' }), c.goal),
    notes([c.cutNote, c.noChange, c.from]));
}

function tripsSection(ctx, v) {
  return h('section', { class: 'board-section', id: 'board-trips' },
    sectionHead(ctx, v.title),
    h('p', {}, v.goal),
    notes([v.fileNote]),
    v.empty && h('p', { class: 'board-empty-line' }, v.emptyText),
    h('div', { class: 'board-stats' }, v.stats.map((stat) => h('div', { class: 'board-stat', id: `board-stat-${stat.id}` },
      h('span', { class: 'board-stat-label' }, stat.label),
      h('strong', { class: 'board-stat-value' }, stat.value),
      notes(stat.notes)))),
    notes([v.from, v.comparison]),
    chart(v.chart),
    fold({ id: 'board-trips-how', label: v.howTitle, children: v.how.map((text) => h('p', { class: 'hint' }, text)) }));
}

function gatheringsSection(ctx, v) {
  return h('section', { class: 'board-section', id: 'board-gatherings' },
    sectionHead(ctx, v.title),
    h('p', {}, v.claimShort),
    fold({ id: 'board-claim-fold', label: v.claimTitle, children: [
      h('blockquote', { class: 'board-claim' }, v.claim),
      notes([v.rules, v.countedRule]),
    ] }),
    v.empty && h('p', { class: 'board-empty-line' }, v.emptyText),
    v.pairs.map((pair) => h('div', { class: ['board-pair', pair.counts && 'is-counted'] },
      h('h3', {}, pair.title),
      h('div', { class: 'board-table-wrap' }, h('table', { class: 'board-table' },
        h('thead', {}, h('tr', {}, pair.head.map((c) => h('th', { scope: 'col' }, c)))),
        h('tbody', {}, pair.rows.map((row) => h('tr', {}, row.map((cell, i) => (i === 0 ? h('th', { scope: 'row' }, cell) : h('td', {}, cell)))))))),
      notes(pair.notes))),
    h('div', { class: ['board-verdict', `is-${v.verdictKind}`] },
      h('h3', {}, v.verdictTitle),
      h('p', { class: 'board-verdict-words' }, v.verdict),
      notes([v.counted, v.from])));
}

function appTestsSection(ctx, v) {
  return h('section', { class: 'board-section', id: 'board-app-tests' },
    sectionHead(ctx, v.title),
    notes([v.note, v.target]),
    v.empty && h('p', { class: 'board-empty-line' }, v.emptyText),
    h('ul', { class: 'board-tasks' }, v.rows.map((row) => h('li', {},
      h('span', {}, row.task), h('b', {}, row.value), row.rest && h('small', {}, row.rest)))),
    notes([v.from]));
}

function pasteSection(ctx) {
  const pastedCount = readPasted(ctx.keys).length;
  const field = textField({ id: 'board-paste-box', label: t('board.paste.label'), maxLength: 50000, rows: 4 });
  const box = field.querySelector('textarea');
  box.setAttribute('dir', 'ltr');
  box.setAttribute('spellcheck', 'false');
  return h('section', { class: 'board-section', id: 'board-paste' },
    h('h2', {}, t('board.paste.title')),
    fold({ id: 'board-paste-how', label: t('board.paste.howTitle'), children: [h('p', { class: 'hint' }, t('board.paste.how'))] }),
    field,
    h('div', { class: 'stack' },
      button({ id: 'board-paste-add', label: t('board.paste.add'), iconName: 'plus', onClick: () => { addPasted(ctx, box.value); ctx.refresh(); } }),
      pastedCount > 0 && button({
        id: 'board-paste-clear', label: t('board.paste.clear'), kind: 'quiet', iconName: 'trash',
        onClick: async () => {
          if (!await askSure({ title: t('board.paste.clear'), text: t('board.paste.clearSure'), yes: t('board.paste.clear'), danger: true })) return;
          ctx.keys.remove(PASTED_KEY);
          lastPaste = null;
          ctx.refresh();
          ctx.toast(t('board.paste.cleared'));
        },
      })),
    h('p', { id: 'board-paste-status', role: 'status', class: 'board-status' }, lastPaste?.status ?? ''),
    notes([pastedCount > 0 && t('board.paste.kept', { n: formatNumber(pastedCount, 0) }), ctx.isDemo && t('board.paste.demo')]));
}

function skippedSection(v) {
  if (v.skipped.length === 0) return null;
  return h('section', { class: 'board-section board-skipped', id: 'board-skipped' },
    fold({ id: 'board-skipped-fold', label: v.skippedTitle, children: [h('ul', {}, v.skipped.map((text) => h('li', {}, text)))] }));
}

function renderBoard(ctx) {
  const pasted = readPasted(ctx.keys);
  const model = boardModel({ files: filesFor(ctx), pasted });
  // Rows refused by the last paste were never saved, so add them here.
  model.skipped.push(...(lastPaste?.skipped ?? []));
  const v = boardView(model, { today: localDate(new Date().toISOString()) });
  return [
    h('div', { class: 'sky' }, h('h1', {}, v.title), h('p', { class: 'lede' }, v.lede)),
    h('div', { class: 'panel board' },
      ctx.isDemo && h('p', { class: 'board-example-note' }, h('span', { class: 'board-tag' }, t('board.example')), ' ', t('board.exampleNote')),
      v.empty && h('div', { class: 'board-empty', id: 'board-empty' },
        h('p', { class: 'board-empty-title' }, v.emptyText),
        h('p', {}, v.willTitle),
        h('ul', {}, v.willShow.map((text) => h('li', {}, text)))),
      // With no rows, empty tables would only say "0" under our result.
      !v.empty && [gatheringsSection(ctx, v.gatherings), tripsSection(ctx, v.trips), appTestsSection(ctx, v.appTests)],
      skippedSection(v),
      pasteSection(ctx)),
  ];
}

export default {
  id: 'board',
  strings: { en, ar },
  styles: [new URL('./board.css', import.meta.url).href],
  screens: [{
    id: 'board',
    time: 'morning',
    titleKey: 'board.title',
    open: true, // only anonymous numbers, so judges can open it before consent
    scene(ctx) {
      const plan = ctx.state.trip?.plan ?? { people: 4, days: 2, weather: 'normal' };
      ctx.scene.setPlan(plan, planWater(plan));
    },
    render: renderBoard,
  }],
  // Not in the menu until real results are in evidence/: an empty page
  // would look like no testing happened. It still opens at #board.
  menuItems: [],
};
