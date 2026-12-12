// Everything the board says, as plain words and numbers. Pure (no page),
// so the tests can check every word for every kind of data, in English and
// Arabic: never NaN, Infinity, undefined or a made-up number.
//
//   boardModel({ files, pasted })   checks the rows and does the sums
//   boardView(model, { today })     turns the sums into the words on screen

import { t, formatNumber, languageInfo } from '../../strings.js';
import { checkTrips, checkGatherings, checkAppTests, TRIP_ROW_LENGTHS, TASK_COUNT } from './rows.js';
import { tripSummary, changeBars, gatheringSummary, appTestSummary, MIN_FOR_PERCENT } from './maths.js';

// The first test day (evidence/README.md).
export const TEST_START = '2026-12-11';

// files = { trips, gatherings, appTests }, each { file, found, records, skipped }
// (from data.js, or the example rows). pasted = trip records pasted on this phone.
export function boardModel({ files, pasted = [] }) {
  const trips = checkTrips([...files.trips.records, ...pasted]);
  const gatherings = checkGatherings(files.gatherings.records);
  const appTests = checkAppTests(files.appTests.records);
  const named = (list, file) => list.map((item) => ({ ...item, file }));
  return {
    tripsFound: files.trips.found,
    tripsFile: files.trips.file,
    trips: trips.trips,
    gatherings: gatherings.gatherings,
    testers: appTests.testers,
    skipped: [
      ...named(files.trips.skipped, files.trips.file), ...named(trips.skipped, files.trips.file),
      ...named(files.gatherings.skipped, files.gatherings.file), ...named(gatherings.skipped, files.gatherings.file),
      ...named(files.appTests.skipped, files.appTests.file), ...named(appTests.skipped, files.appTests.file),
    ],
  };
}

const none = () => t('board.none');

// Codes, file and column names are Latin text inside Arabic sentences. In
// Arabic they are "isolated" (U+2068 ... U+2069), so their dashes, dots and
// brackets stay in order: (EX-G2) instead of (G2-EX. A word joiner (U+2060)
// after each dash stops a code breaking over two lines, as on the share card.
const iso = (text) => (languageInfo().dir === 'rtl' ? `\u2068${String(text).replace(/-/g, '-\u2060')}\u2069` : text);
const count = (n) => formatNumber(n, 0);

// "61% fewer", "12% more" or "no change".
export function changeText(pct) {
  if (typeof pct !== 'number' || !Number.isFinite(pct)) return none();
  if (pct < 0) return t('board.fewer', { n: count(Math.abs(pct)) });
  if (pct > 0) return t('board.more', { n: count(pct) });
  return t('board.same');
}

// Why a row was not counted, in words.
export function whyText(item) {
  const vars = {
    column: iso(item.column ?? ''),
    other: iso('change_pct'),
    list: iso((item.allowed ?? []).join(', ')),
    cells: count(item.cells ?? 0),
    lengths: iso(TRIP_ROW_LENGTHS.join(', ')),
  };
  const key = `board.why.${item.reason}`;
  const text = t(key, vars);
  return text === key ? item.reason : text;
}

function skippedItem(item) {
  let where = item.file;
  if (item.source === 'pasted') where = t('board.where.pasted');
  if (item.source === 'example') where = t('board.where.example');
  return t('board.skipped.item', {
    where: iso(where ?? ''),
    line: count(item.line ?? 0),
    code: item.code ? ` (${iso(item.code)})` : '',
    why: whyText(item),
  });
}

function tripsView(model) {
  const s = tripSummary(model.trips);
  const from = s.fromPasted > 0 ? t('board.fromPasted', { n: count(s.trips), pasted: count(s.fromPasted) }) : t('board.from', { n: count(s.trips) });
  // "Rows used" is said once per section; a number built from fewer rows says so.
  const fromOf = (n) => (n === s.trips ? null : t('board.fromOf', { n: count(n), total: count(s.trips) }));
  const goalNotes = [];
  if (s.trips > 0) goalNotes.push(s.trips < MIN_FOR_PERCENT ? t('board.trips.tooFew') : t('board.trips.pct', { pct: count(s.heldPct) }));
  if (s.cantTell > 0) goalNotes.push(t('board.trips.cantTell', { n: count(s.cantTell) }));

  const { bars, noChange } = changeBars(model.trips);
  return {
    title: t('board.trips.title'),
    goal: t('board.trips.goal'),
    empty: model.trips.length === 0,
    emptyText: t('board.empty.section'),
    fileNote: model.tripsFound ? null : t('board.fileMissing', { file: iso(model.tripsFile) }),
    stats: [
      { id: 'trips', label: t('board.trips.count'), value: count(s.trips), notes: [s.fromTaps > 0 && t('board.trips.fromTaps', { n: count(s.fromTaps) })].filter(Boolean) },
      { id: 'held', label: t('board.trips.held'), value: s.trips > 0 ? t('board.trips.xOfN', { x: count(s.held), n: count(s.trips) }) : none(), notes: goalNotes },
      { id: 'avoided', label: t('board.trips.avoided'), value: s.avoided === null ? none() : count(s.avoided), notes: [fromOf(s.avoidedFrom)].filter(Boolean) },
      { id: 'median', label: t('board.trips.median'), value: changeText(s.medianChange), notes: [fromOf(s.medianFrom)].filter(Boolean) },
    ],
    from,
    howTitle: t('board.trips.howTitle'),
    how: [t('board.trips.countNote'), t('board.trips.avoidedHow'), t('board.trips.medianHow'), t('board.trips.cantTellHow')],
    comparison: s.comparison > 0 ? t('board.trips.comparison', { n: count(s.comparison), change: changeText(s.comparisonMedian) }) : null,
    chart: {
      title: t('board.chart.title'),
      fewer: t('board.chart.fewer'),
      more: t('board.chart.more'),
      goal: t('board.chart.goal'),
      bars: bars.map((bar) => ({
        code: bar.code,
        tags: [bar.group === 'comparison' && t('board.chart.comparison'), bar.source === 'pasted' && t('board.chart.pasted'), bar.countSource === 'counter' && t('board.chart.taps')].filter(Boolean),
        valueText: changeText(bar.changePct),
        // Drawn from -100 to +100. A bigger rise is cut at the edge, and
        // the words still give the real number.
        pct: Math.max(-100, Math.min(100, bar.changePct)),
        cut: Math.abs(bar.changePct) > 100,
        kind: bar.group,
        held: bar.held === true,
      })),
      cutNote: bars.some((bar) => Math.abs(bar.changePct) > 100) ? t('board.chart.cut') : null,
      noChange: noChange.length > 0 ? t('board.trips.noChange', { codes: iso(noChange.join(', ')) }) : null,
      from: bars.length === model.trips.length ? null : t('board.fromOf', { n: count(bars.length), total: count(model.trips.length) }),
    },
  };
}

// One column of a pair's table: people, water bottles, per person.
function gatheringColumn(g) {
  if (!g) return [none(), none(), none()];
  return [count(g.people), count(g.bottles), formatNumber(g.bottles / g.people, 2)];
}

function heldText(held) {
  if (held === true) return t('common.yes');
  if (held === false) return t('common.no');
  return t('board.gather.cantTest');
}

function gatheringsView(model) {
  const s = gatheringSummary(model.gatherings);
  const column = 'comparison_test_id';
  // Each pair is a small table with two columns (normal, with jugs), so it
  // fits on a phone: one line each for people, bottles, per person, change, held.
  const pairs = s.pairs.map((pair, i) => {
    const normal = gatheringColumn(pair.normal);
    const jugs = gatheringColumn(pair.jugs);
    const notes = [];
    if (pair.complete) {
      notes.push(pair.fair
        ? t('board.gather.fair')
        : t('board.gather.notFair', { why: pair.problems.map((p) => t(`board.fair.${p}`)).join(t('common.comma')) }));
      if (pair.hoursApart) notes.push(t('board.gather.hours'));
    } else {
      notes.push(t(pair.normal ? 'board.gather.waitJugs' : 'board.gather.waitNormal', { column: iso(column) }));
    }
    const col = (key) => t(`board.gather.col.${key}`);
    return {
      title: t('board.gather.pair', { n: count(i + 1) }),
      head: [col('gathering'), t('board.gather.normal', { id: iso(pair.normal?.id ?? none()) }), t('board.gather.jugs', { id: iso(pair.jugs?.id ?? none()) })],
      rows: [
        [col('people'), normal[0], jugs[0]],
        [col('bottles'), normal[1], jugs[1]],
        [col('perPerson'), normal[2], jugs[2]],
        [col('change'), none(), pair.complete ? changeText(pair.changePct) : none()],
        [col('held'), none(), pair.complete ? heldText(pair.held) : none()],
      ],
      notes,
      counts: Boolean(pair.complete && pair.fair && pair.held !== null),
    };
  });
  return {
    title: t('board.gather.title'),
    claimShort: t('board.gather.claimShort'),
    claimTitle: t('board.gather.claimTitle'),
    claim: t('board.gather.claim'),
    rules: t('board.gather.rules'),
    countedRule: t('board.gather.countedRule'),
    empty: model.gatherings.length === 0,
    emptyText: t('board.empty.section'),
    pairs,
    verdictTitle: t('board.verdict.title'),
    verdict: t(`board.verdict.${s.verdict}`, { n: count(s.counted), held: count(s.held) }),
    verdictKind: s.verdict,
    counted: t('board.gather.counted', { n: count(s.counted) }),
    from: t('board.from', { n: count(s.rows) }),
  };
}

function appTestsView(model) {
  return {
    title: t('board.app.title'),
    note: t('board.app.note'),
    target: t('board.app.target'),
    empty: model.testers.length === 0,
    emptyText: t('board.empty.section'),
    rows: appTestSummary(model.testers, TASK_COUNT).map((task) => ({
      task: t(`board.app.task${task.task}`),
      value: task.from > 0 ? t('board.app.alone', { x: count(task.alone), n: count(task.from) }) : none(),
      rest: task.from > 0 ? t('board.app.rest', { help: count(task.help), notDone: count(task.notDone) }) : '',
    })),
    from: t('board.from', { n: count(model.testers.length) }),
  };
}

// today = 'YYYY-MM-DD' (passed in, so the tests can choose the day).
export function boardView(model, { today = '' } = {}) {
  const empty = model.trips.length === 0 && model.gatherings.length === 0 && model.testers.length === 0;
  return {
    title: t('board.title'),
    lede: t('board.lede'),
    empty,
    emptyText: today >= TEST_START ? t('board.empty.after') : t('board.empty.before'),
    willShow: [t('board.empty.trips'), t('board.empty.gatherings'), t('board.empty.appTests')],
    willTitle: t('board.empty.will'),
    trips: tripsView(model),
    gatherings: gatheringsView(model),
    appTests: appTestsView(model),
    skippedTitle: t('board.skipped.title', { n: count(model.skipped.length) }),
    skipped: model.skipped.map(skippedItem),
  };
}
