// The sums behind the board. Pure, so every number can be tested.
//
// Honesty rules:
// - Only rows that have a number are used for it, and every result says
//   how many rows it came from (`from`).
// - Nothing is guessed or stretched: a missing number stays null.
// - Percentages drop their decimals toward zero, like the rest of the app
//   (-49.9 becomes -49, never a -50 that the claim did not reach).

// The middle number of a list (the average of the two middle ones if the
// list is even), rounded toward zero. null for an empty list.
export function median(numbers) {
  const list = numbers.filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
  if (list.length === 0) return null;
  const mid = Math.floor(list.length / 2);
  const middle = list.length % 2 === 1 ? list[mid] : (list[mid - 1] + list[mid]) / 2;
  return Math.trunc(middle) + 0; // + 0 turns -0 into 0
}

// Below this many trips, "X of N" is shown without a percentage.
export const MIN_FOR_PERCENT = 5;

// Family trips. Only "app" families count toward the goal, the bottles
// avoided and the median: a comparison family did not use the app, so its
// change says nothing about the app (it is shown on its own).
export function tripSummary(trips) {
  const app = trips.filter((trip) => trip.group === 'app');
  const comparison = trips.filter((trip) => trip.group === 'comparison');
  const withAvoided = app.filter((trip) => trip.bottlesAvoided !== null);
  const withChange = app.filter((trip) => trip.changePct !== null);
  const held = app.filter((trip) => trip.claimHeld === true).length;
  const notHeld = app.filter((trip) => trip.claimHeld === false).length;
  const n = app.length;
  return {
    trips: n,
    fromFile: app.filter((trip) => trip.source !== 'pasted').length,
    fromPasted: app.filter((trip) => trip.source === 'pasted').length,
    held,
    notHeld,
    // Counted from the taps at camp, not from the rubbish at the end (rule 3
    // in evidence/README.md: the rubbish count is the main number).
    fromTaps: app.filter((trip) => trip.countSource === 'counter').length,
    cantTell: n - held - notHeld,
    // A percentage only from MIN_FOR_PERCENT trips up, rounded down.
    heldPct: n >= MIN_FOR_PERCENT ? Math.floor((100 * held) / n) : null,
    avoided: withAvoided.length > 0 ? withAvoided.reduce((sum, trip) => sum + trip.bottlesAvoided, 0) : null,
    avoidedFrom: withAvoided.length,
    medianChange: median(withChange.map((trip) => trip.changePct)),
    medianFrom: withChange.length,
    comparison: comparison.length,
    comparisonMedian: median(comparison.filter((t) => t.changePct !== null).map((t) => t.changePct)),
    comparisonFrom: comparison.filter((t) => t.changePct !== null).length,
  };
}

// One bar per trip that has a change, app trips first.
export function changeBars(trips) {
  const sorted = [...trips].sort((a, b) => (a.group === b.group ? 0 : a.group === 'app' ? -1 : 1));
  return {
    bars: sorted.filter((trip) => trip.changePct !== null).map((trip) => ({
      code: trip.code, group: trip.group, source: trip.source, changePct: trip.changePct, held: trip.claimHeld, countSource: trip.countSource,
    })),
    noChange: sorted.filter((trip) => trip.changePct === null).map((trip) => trip.code),
  };
}

// --- the gathering test: the pass rules of evidence/gathering-test.md ------------
//
// - Per person = water bottles ÷ people.
// - A pair held if the jug gathering's per person is at most half of the
//   normal one's.
// - Normal gathering with 0 water bottles: "could not be tested", never a pass.
// - A fair pair: the same kind of gathering, 10 people or more at each, and a
//   difference in people of no more than a third of the bigger one. The team
//   marks anything else that breaks the rules (weather, food, counter...) as
//   "not a fair pair" in the notes. Lengths more than 1 hour apart get a
//   warning, because the rule says "about" 1 hour.
// All the sums use whole numbers (cross-multiplying), so there is no
// rounding error at exactly 50%.

export const MIN_PEOPLE = 10;

export function fairProblems(normal, jugs) {
  const problems = [];
  if (normal.placeType !== jugs.placeType) problems.push('kind');
  if (normal.people < MIN_PEOPLE || jugs.people < MIN_PEOPLE) problems.push('fewPeople');
  if (3 * Math.abs(normal.people - jugs.people) > Math.max(normal.people, jugs.people)) problems.push('peopleDiffer');
  if (normal.markedNotFair || jugs.markedNotFair) problems.push('marked');
  return problems;
}

// The numbers of one complete pair.
export function pairResult(normal, jugs) {
  const nb = normal.bottles;
  const np = normal.people;
  const jb = jugs.bottles;
  const jp = jugs.people;
  const round2 = (x) => Math.round(x * 100) / 100;
  const result = {
    normalPerPerson: round2(nb / np),
    jugsPerPerson: round2(jb / jp),
    changePct: null,
    held: null, // null = could not be tested
  };
  if (nb > 0) {
    // (jb/jp - nb/np) / (nb/np) = (jb*np - nb*jp) / (nb*jp)
    result.changePct = Math.trunc((100 * (jb * np - nb * jp)) / (nb * jp)) + 0;
    result.held = 2 * jb * np <= nb * jp;
  }
  return result;
}

// Puts the gatherings into pairs (normal + jugs, linked by
// comparison_test_id) and gives the verdict.
export function gatheringSummary(gatherings) {
  const byId = new Map(gatherings.map((g) => [g.id, g]));
  const used = new Set();
  const pairs = [];
  for (const normal of gatherings.filter((g) => g.type === 'baseline')) {
    // The link can be written on either row (the rules ask for both).
    const jugs = (normal.partnerId ? byId.get(normal.partnerId) : null)
      ?? gatherings.find((g) => g.type === 'jugs' && g.partnerId === normal.id && !used.has(g.id));
    const linked = jugs && jugs.type === 'jugs' && !used.has(jugs.id) && (jugs.partnerId === '' || jugs.partnerId === normal.id);
    if (!linked) {
      pairs.push({ normal, jugs: null, complete: false });
      continue;
    }
    used.add(jugs.id);
    const problems = fairProblems(normal, jugs);
    const hoursApart = normal.hours !== null && jugs.hours !== null && Math.abs(normal.hours - jugs.hours) > 1;
    pairs.push({ normal, jugs, complete: true, fair: problems.length === 0, problems, hoursApart, ...pairResult(normal, jugs) });
  }
  for (const jugs of gatherings.filter((g) => g.type === 'jugs' && !used.has(g.id))) {
    pairs.push({ normal: null, jugs, complete: false });
  }

  // Pairs that count toward the verdict: complete, fair, and with at least
  // one water bottle at the normal gathering (else nothing could be cut).
  const counted = pairs.filter((p) => p.complete && p.fair && p.held !== null);
  let verdict;
  if (pairs.length === 0) verdict = 'none';
  else if (counted.length === 0) verdict = 'notTested';
  else if (counted.length === 1) verdict = counted[0].held ? 'earlyHeld' : 'earlyNotHeld';
  else verdict = counted.every((p) => p.held) ? 'supported' : 'failed';
  return { pairs, counted: counted.length, held: counted.filter((p) => p.held).length, verdict, rows: gatherings.length };
}

// --- the app test ---------------------------------------------------------------

// For each task: how many did it alone, with help, or not at all, out of
// the testers who have a result for that task.
export function appTestSummary(testers, taskCount = 5) {
  return Array.from({ length: taskCount }, (_, i) => {
    const results = testers.map((tester) => tester.tasks[i]).filter(Boolean);
    return {
      task: i + 1,
      alone: results.filter((r) => r === 'done').length,
      help: results.filter((r) => r === 'help').length,
      notDone: results.filter((r) => r === 'not-done').length,
      from: results.length,
    };
  });
}
