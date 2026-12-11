// Makes the list of files the service worker saves for offline use, and
// writes it into sw.js (between the two "APP_FILES" marker lines).
//
//   npm run precache                  update sw.js
//   node tools/precache.mjs --check   only check (the tests do this too)
//
// Run it after adding, renaming or deleting any app file, or after adding a
// feature to src/features/registry.js. Then change APP_VERSION in
// src/constants.js and CACHE_VERSION in sw.js, so phones get the new list.
//
// Which files are saved:
//   index.html, app.js, manifest.webmanifest, everything in icons/,
//   the fonts (.woff2 and fonts.css), and every .js and .css file in src/,
//   but in src/features/ only the folders of features in the registry,
//   and the self-running demo page (every .html, .js and .css in demo/).
// Only files, never a folder: the website workflow copies this list
// (.github/workflows/pages.yml), so a file left out is not published.
// Never saved: licences and notes (.txt, .md), and anything inside a
// folder called "no-precache".

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, relative, sep } from 'node:path';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
const START = '// --- APP_FILES: made by "npm run precache" (tools/precache.mjs). Do not edit by hand. ---';
const END = '// --- end of APP_FILES ---';

// All files under a folder, as paths like "src/ui/dom.js".
function walk(root, folder) {
  const full = join(root, folder);
  if (!existsSync(full)) return [];
  return readdirSync(full).flatMap((name) => {
    const path = join(folder, name);
    return statSync(join(root, path)).isDirectory() ? walk(root, path) : [path.split(sep).join('/')];
  });
}

const isSkipped = (path) => /\.(md|txt)$/i.test(path) || path.split('/').includes('no-precache');

// The registered feature ids (each feature lives in src/features/<id>/).
export async function registeredFeatureIds(root = ROOT) {
  const registry = await import(pathToFileURL(join(root, 'src/features/registry.js')).href);
  return registry.FEATURES.map((feature) => feature.id);
}

// The full list, sorted, as "./path" strings.
export function appFiles(root, featureIds) {
  const files = ['index.html', 'app.js', 'manifest.webmanifest'];
  files.push(...walk(root, 'icons'));
  files.push(...walk(root, 'fonts').filter((path) => /\.(woff2|css)$/.test(path)));
  for (const path of walk(root, 'src')) {
    if (!/\.(js|css)$/.test(path)) continue;
    const feature = path.match(/^src\/features\/([^/]+)\//);
    if (feature && !featureIds.includes(feature[1])) continue; // not in the registry
    files.push(path);
  }
  files.push(...walk(root, 'demo').filter((path) => /\.(html|js|css)$/.test(path)));
  return ['./', ...files.filter((path) => !isSkipped(path)).sort().map((path) => `./${path}`)];
}

// The block of code that goes into sw.js.
export function appFilesBlock(files) {
  return [START, 'const APP_FILES = [', ...files.map((file) => `  '${file}',`), '];', END].join('\n');
}

// sw.js with the block replaced.
export function withAppFiles(swText, files) {
  const start = swText.indexOf(START);
  const end = swText.indexOf(END);
  if (start < 0 || end < start) throw new Error('sw.js is missing the APP_FILES marker lines');
  return swText.slice(0, start) + appFilesBlock(files) + swText.slice(end + END.length);
}

// Run from the command line.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = appFiles(ROOT, await registeredFeatureIds());
  const swPath = join(ROOT, 'sw.js');
  const before = readFileSync(swPath, 'utf8').replace(/\r\n/g, '\n');
  const after = withAppFiles(before, files);
  if (process.argv.includes('--check')) {
    if (before !== after) {
      console.error('sw.js is out of date. Run: npm run precache');
      process.exit(1);
    }
    console.log(`sw.js is up to date (${files.length} files).`);
  } else {
    writeFileSync(swPath, after);
    console.log(`sw.js now saves ${files.length} files for offline use.`);
    console.log(relative(ROOT, swPath), before === after ? '(no change)' : '(updated)');
  }
}
