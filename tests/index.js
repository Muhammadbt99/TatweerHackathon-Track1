// Why this file exists: `npm test` runs `node --test tests/`.
// Node 22 does not search a folder given to --test; it loads the folder
// like a module, which means this index.js. So we load every *.test.js
// file here. (Node 20 searches the folder itself and skips this file, so
// the tests still run exactly once.)
import { readdirSync } from 'node:fs';

const here = new URL('./', import.meta.url);
const testFiles = readdirSync(here).filter((name) => name.endsWith('.test.js')).sort();

for (const name of testFiles) {
  await import(new URL(name, here).href);
}
