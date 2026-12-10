// Made by "npm run board" (tools/board-data.mjs) from the CSV files in evidence/.
// Do not edit by hand: change the CSV files, then run "npm run board".
// Only the columns the board needs are here; no names, notes or quotes.

export const TRIP_FILE = {
  file: "evidence/results.csv",
  found: false,
  records: [],
  skipped: [],
};

export const GATHERING_FILE = {
  file: "evidence/gathering-results.csv",
  found: true,
  records: [],
  skipped: [],
};

export const APP_TEST_FILE = {
  file: "evidence/usability-results.csv",
  found: true,
  records: [],
  skipped: [],
};
