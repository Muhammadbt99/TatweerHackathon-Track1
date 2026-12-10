// Reading CSV text (spreadsheet rows) into lists of cells.
// Pure: no page and no files, so the tests and tools/board-data.mjs use it too.
//
// The CSV rules it follows:
// - Cells are split by commas.
// - A cell in double quotes can hold commas, new lines and quotes. A quote
//   inside is written twice: "She said ""hi""" -> She said "hi".
// - Lines can end with \r\n (Windows, Google Sheets), \n or \r.
// - A BOM at the very start (added by Excel) is ignored.
// - Empty lines are skipped.

// Returns { rows, problems }.
//   rows      [{ line, cells }]  line = the line number where the row starts (from 1)
//   problems  [{ line, reason }] reason 'unclosedQuote' or 'textAfterQuote'
// A row with a problem is left out of `rows`, so it can never be counted.
export function parseCsv(text) {
  const source = String(text ?? '').replace(/^﻿/, '');
  const rows = [];
  const problems = [];
  let cells = [];
  let cell = '';
  let quoted = false; // inside "..."
  let wasQuoted = false; // this cell started with a quote
  let broken = null; // a problem found in this row
  let line = 1;
  let rowLine = 1;

  function endCell() {
    cells.push(cell);
    cell = '';
    wasQuoted = false;
  }
  function endRow() {
    endCell();
    const empty = cells.length === 1 && cells[0] === '';
    if (broken) problems.push({ line: rowLine, reason: broken });
    else if (!empty) rows.push({ line: rowLine, cells });
    cells = [];
    broken = null;
    rowLine = line;
  }

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        if (ch === '\n' || (ch === '\r' && source[i + 1] !== '\n')) line += 1;
        cell += ch;
      }
    } else if (ch === '"' && cell === '' && !wasQuoted) {
      quoted = true;
      wasQuoted = true;
    } else if (ch === ',') {
      endCell();
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && source[i + 1] === '\n') i += 1;
      line += 1;
      endRow();
    } else {
      // Text after a closing quote ("abc"x) is not valid CSV.
      if (wasQuoted) broken = broken ?? 'textAfterQuote';
      cell += ch;
    }
  }
  if (quoted) broken = 'unclosedQuote';
  if (quoted || cell !== '' || cells.length > 0) endRow();
  return { rows, problems };
}
