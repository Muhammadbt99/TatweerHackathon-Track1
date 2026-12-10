// Example rows for demo mode (?demo=1), so judges can see what the board
// will look like. They are MADE UP: the screen labels them "Example data"
// everywhere, and they are never mixed with the team's real rows.
// Codes start with EX- so they can't be mistaken for real trip codes.

const record = (line, values) => ({ source: 'example', line, values });

const trip = (line, trip_code, group, change_pct, bottles_avoided, claim_held) => record(line, {
  trip_code, group, test_date: '2026-12-13', count_source: 'rubbish',
  before_per_person_day: '', now_per_person_day: '', change_pct, bottles_avoided, claim_held,
});

export const EXAMPLE_FILES = {
  trips: {
    file: 'example', found: true, skipped: [],
    records: [
      trip(1, 'EX-1', 'app', '-70', '28', 'yes'),
      trip(2, 'EX-2', 'app', '-55', '18', 'yes'),
      trip(3, 'EX-3', 'app', '-20', '6', 'no'),
      trip(4, 'EX-4', 'app', '', '', ''), // no last trip: could not be tested
      trip(5, 'EX-5', 'comparison', '-10', '3', 'no'),
    ],
  },
  gatherings: {
    file: 'example', found: true, skipped: [],
    records: [
      record(1, { test_id: 'EX-G1', date: '2026-12-11', type: 'baseline', place_type: 'majlis', people: '24', hours: '3', water_bottles_thrown: '31', comparison_test_id: 'EX-G2', marked_not_fair: 'no' }),
      record(2, { test_id: 'EX-G2', date: '2026-12-13', type: 'jugs', place_type: 'majlis', people: '22', hours: '3', water_bottles_thrown: '9', comparison_test_id: 'EX-G1', marked_not_fair: 'no' }),
    ],
  },
  appTests: {
    file: 'example', found: true, skipped: [],
    records: [
      record(1, { tester_id: 'EX-U1', task1_result: 'done', task2_result: 'done', task3_result: 'done', task4_result: 'help', task5_result: 'done' }),
      record(2, { tester_id: 'EX-U2', task1_result: 'done', task2_result: 'help', task3_result: 'done', task4_result: 'done', task5_result: 'not-done' }),
      record(3, { tester_id: 'EX-U3', task1_result: 'done', task2_result: 'done', task3_result: 'done', task4_result: 'done', task5_result: 'done' }),
      record(4, { tester_id: 'EX-U4', task1_result: 'help', task2_result: 'done', task3_result: 'done', task4_result: 'done', task5_result: '' }),
    ],
  },
};
