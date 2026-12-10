// QR codes, made on the phone (no library and no website, so it works
// offline). Written from the QR code standard, ISO/IEC 18004.
//
//   qrMatrix('hello')               a square of true (dark) / false (light)
//   qrSvg('hello', { size, label }) the same as a picture, black on white,
//                                   with the empty border scanners need
//
// What we chose, and why:
// - Byte mode only. Our codes hold web links, and byte mode can hold any
//   text (it is sent as UTF-8). Other modes only make codes a bit smaller.
// - Error correction level M: a code still reads with about 15% of it
//   scratched or dirty. Good for a sticker on a kit that goes camping.
// - Any size from version 1 (21 x 21 squares) to 40 (177 x 177). The
//   smallest one that fits the text is used.
// - Of the 8 mask patterns, we pick the one with the lowest "penalty" score
//   (the standard's rules), so the code has no big blocks or fake corner
//   squares that confuse a scanner.
//
// This file only touches the page inside qrSvg(), so the tests can load it.

import { svg } from './dom.js';

// For level M, by version (index 0 is not used): error correction bytes
// per block, and how many blocks. From the standard's table 9.
const ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];

const MODE_BYTE = 0b0100;
const LEVEL_M = 0b00; // the 2 bits for level M in the format information

// --- sizes ------------------------------------------------------------------------

// Squares along one side: 21 for version 1, 4 more for each version after.
export const sideFor = (version) => 17 + 4 * version;

// How many squares carry data (everything except the fixed patterns).
export function dataModules(version) {
  let n = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    n -= (25 * align - 10) * align - 55; // alignment patterns
    if (version >= 7) n -= 36; // the two version information blocks
  }
  return n;
}

// Bytes of the message (not error correction) a version can hold.
export const dataBytes = (version) => Math.floor(dataModules(version) / 8) - ECC_PER_BLOCK[version] * BLOCKS[version];

// The byte count is 8 bits long up to version 9, then 16 bits.
const countBits = (version) => (version <= 9 ? 8 : 16);

// The longest text (in bytes) each version can hold in byte mode.
export const byteCapacity = (version) => Math.floor((dataBytes(version) * 8 - 4 - countBits(version)) / 8);

export function versionFor(byteLength) {
  for (let version = 1; version <= 40; version += 1) {
    if (byteLength <= byteCapacity(version)) return version;
  }
  throw new RangeError(`Too long for a QR code: ${byteLength} bytes (the most is ${byteCapacity(40)}).`);
}

// --- Reed–Solomon error correction --------------------------------------------------
// Sums and products in GF(256), the number system QR codes use: 256 values,
// where adding is XOR. EXP[i] is 2 to the power i; LOG goes back.

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i += 1) {
  EXP[i] = x;
  LOG[x] = i;
  x <<= 1;
  if (x & 0x100) x ^= 0x11d; // the standard's polynomial
}
for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];

const multiply = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

// (x - 1)(x - 2)(x - 4)... with `degree` factors. Highest power first.
function generator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < next.length; j += 1) {
      next[j] = (j < poly.length ? poly[j] : 0) ^ (j > 0 ? multiply(poly[j - 1], EXP[i]) : 0);
    }
    poly = next;
  }
  return poly;
}

// The error correction bytes for one block of data bytes: the remainder
// after dividing the data by the generator.
export function reedSolomon(data, eccLength) {
  const gen = generator(eccLength);
  const rest = new Array(eccLength).fill(0);
  for (const byte of data) {
    const factor = byte ^ rest.shift();
    rest.push(0);
    for (let j = 0; j < eccLength; j += 1) rest[j] ^= multiply(gen[j + 1], factor);
  }
  return rest;
}

// --- the message as bytes ----------------------------------------------------------

// Mode, length, the text's bytes, then padding to fill the version.
export function dataCodewords(bytes, version) {
  const bits = [];
  const put = (value, length) => {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
  };
  put(MODE_BYTE, 4);
  put(bytes.length, countBits(version));
  for (const byte of bytes) put(byte, 8);
  const capacity = dataBytes(version) * 8;
  put(0, Math.min(4, capacity - bits.length)); // the "end" mark
  put(0, (8 - (bits.length % 8)) % 8); // fill up the last byte
  const words = [];
  for (let i = 0; i < bits.length; i += 8) words.push(bits.slice(i, i + 8).reduce((byte, bit) => (byte << 1) | bit, 0));
  for (let pad = 0xec; words.length < dataBytes(version); pad ^= 0xec ^ 0x11) words.push(pad); // 0xEC, 0x11, 0xEC...
  return words;
}

// Splits the data into blocks, adds each block's error correction, then
// takes one byte from each block in turn (so a scratch hurts every block a
// little, not one block a lot). Short blocks come first.
export function allCodewords(data, version) {
  const blocks = BLOCKS[version];
  const eccLength = ECC_PER_BLOCK[version];
  const total = Math.floor(dataModules(version) / 8);
  const shortBlocks = blocks - (total % blocks);
  const shortLength = Math.floor(total / blocks) - eccLength; // data bytes in a short block
  const dataBlocks = [];
  const eccBlocks = [];
  for (let i = 0, at = 0; i < blocks; i += 1) {
    const length = shortLength + (i < shortBlocks ? 0 : 1);
    const block = data.slice(at, at + length);
    at += length;
    dataBlocks.push(block);
    eccBlocks.push(reedSolomon(block, eccLength));
  }
  const out = [];
  for (let i = 0; i <= shortLength; i += 1) {
    for (const block of dataBlocks) if (i < block.length) out.push(block[i]);
  }
  for (let i = 0; i < eccLength; i += 1) {
    for (const block of eccBlocks) out.push(block[i]);
  }
  return out;
}

// --- format and version information -------------------------------------------------

// 15 bits: level M and the mask, 10 check bits (BCH code), XOR 0x5412 so
// the bits are never all light.
export function formatBits(mask) {
  const data = (LEVEL_M << 3) | mask;
  let rest = data;
  for (let i = 0; i < 10; i += 1) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
  return ((data << 10) | rest) ^ 0x5412;
}

// 18 bits from version 7 up: the version and 12 check bits.
export function versionBits(version) {
  let rest = version;
  for (let i = 0; i < 12; i += 1) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25);
  return (version << 12) | rest;
}

// Centres of the small alignment squares, the same list across and down.
export function alignmentPositions(version) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
  const list = [6];
  for (let pos = sideFor(version) - 7; list.length < count; pos -= step) list.splice(1, 0, pos);
  return list;
}

// --- masks and the penalty score ----------------------------------------------------

// The 8 patterns. Where one is true, the data square is flipped.
const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// The standard's 4 rules; lower is easier to scan.
//   N1: 5 or more squares of one colour in a row (or column)
//   N2: every 2 x 2 block of one colour
//   N3: a pattern like the corner squares (dark-light-dark dark dark-light-dark
//       with 4 light on one side). The border outside the code counts as light.
//   N4: far from half dark and half light
export function penalty(modules) {
  const size = modules.length;
  let score = 0;
  const line = (get) => {
    // Runs of one colour, with the light border added at both ends.
    const runs = [];
    let colour = false;
    let length = size; // the light border before the code
    for (let i = 0; i < size; i += 1) {
      const dark = get(i);
      if (dark === colour) {
        length += 1;
      } else {
        runs.push(length);
        colour = dark;
        length = 1;
      }
    }
    if (colour) {
      runs.push(length);
      length = 0;
    }
    runs.push(length + size); // the light border after the code
    // runs alternate light, dark, light... and start and end light.
    // N1 counts only squares of the code, not the border.
    for (let i = 0; i < runs.length; i += 1) {
      const real = runs[i] - (i === 0 ? size : 0) - (i === runs.length - 1 ? size : 0);
      if (real >= 5) score += 3 + (real - 5);
    }
    for (let i = 1; i + 5 < runs.length; i += 2) {
      const n = runs[i];
      const core = runs[i + 1] === n && runs[i + 2] === 3 * n && runs[i + 3] === n && runs[i + 4] === n;
      if (!core) continue;
      const before = runs[i - 1];
      const after = runs[i + 5];
      if (before >= 4 * n && after >= n) score += 40;
      if (after >= 4 * n && before >= n) score += 40;
    }
  };
  for (let y = 0; y < size; y += 1) line((x) => modules[y][x]);
  for (let x = 0; x < size; x += 1) line((y) => modules[y][x]);

  for (let y = 0; y + 1 < size; y += 1) {
    for (let x = 0; x + 1 < size; x += 1) {
      const c = modules[y][x];
      if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) score += 3;
    }
  }

  let dark = 0;
  for (const row of modules) for (const cell of row) if (cell) dark += 1;
  const total = size * size;
  // The smallest k where the dark share is between 45-5k % and 55+5k %.
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
  score += Math.max(0, k) * 10;
  return score;
}

// --- drawing the code --------------------------------------------------------------

function blankGrid(size) {
  return Array.from({ length: size }, () => new Array(size).fill(false));
}

// The fixed patterns: corner squares, timing lines, alignment squares,
// and room for the format and version information.
function drawFixed(version, modules, fixed) {
  const size = modules.length;
  const set = (x, y, dark) => {
    modules[y][x] = dark;
    fixed[y][x] = true;
  };
  for (let i = 0; i < size; i += 1) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  // Corner squares, each with a light edge (the "separator").
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const x = cx + dx;
        const y = cy + dy;
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, ring !== 2 && ring !== 4);
      }
    }
  }
  const spots = alignmentPositions(version);
  const last = spots.length - 1;
  spots.forEach((cy, i) => spots.forEach((cx, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return; // under a corner square
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }));
  drawFormat(0, modules, fixed);
  if (version >= 7) {
    const bits = versionBits(version);
    for (let i = 0; i < 18; i += 1) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, dark);
      set(b, a, dark);
    }
  }
}

// The format information, twice: around the top-left corner square, and
// split between the other two. Plus the one square that is always dark.
function drawFormat(mask, modules, fixed) {
  const size = modules.length;
  const bits = formatBits(mask);
  const bit = (i) => ((bits >>> i) & 1) === 1;
  const set = (x, y, dark) => {
    modules[y][x] = dark;
    fixed[y][x] = true;
  };
  for (let i = 0; i <= 5; i += 1) set(8, i, bit(i));
  set(8, 7, bit(6));
  set(8, 8, bit(7));
  set(7, 8, bit(8));
  for (let i = 9; i < 15; i += 1) set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i += 1) set(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i += 1) set(8, size - 15 + i, bit(i));
  set(8, size - 8, true);
}

// The data goes up and down in columns two squares wide, from the bottom
// right, skipping the fixed patterns (and the timing column).
function drawData(codewords, modules, fixed) {
  const size = modules.length;
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let step = 0; step < size; step += 1) {
      const y = upward ? size - 1 - step : step;
      for (let j = 0; j < 2; j += 1) {
        const x = right - j;
        if (fixed[y][x]) continue;
        if (i < codewords.length * 8) {
          modules[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i += 1;
        }
        // Squares left over (0 to 7 "remainder bits") stay light.
      }
    }
  }
}

function applyMask(mask, modules, fixed) {
  const test = MASKS[mask];
  for (let y = 0; y < modules.length; y += 1) {
    for (let x = 0; x < modules.length; x += 1) {
      if (!fixed[y][x] && test(x, y)) modules[y][x] = !modules[y][x];
    }
  }
}

// Makes the code for some bytes. mask: 0-7 to force one (for the tests),
// or null to pick the best. Returns { version, mask, size, modules }.
export function encodeBytes(bytes, { mask = null } = {}) {
  const version = versionFor(bytes.length);
  const codewords = allCodewords(dataCodewords(bytes, version), version);
  const size = sideFor(version);
  const modules = blankGrid(size);
  const fixed = blankGrid(size);
  drawFixed(version, modules, fixed);
  drawData(codewords, modules, fixed);

  let chosen = mask;
  if (chosen === null) {
    let best = Infinity;
    for (let m = 0; m < 8; m += 1) {
      applyMask(m, modules, fixed);
      drawFormat(m, modules, fixed);
      const score = penalty(modules);
      if (score < best) {
        best = score;
        chosen = m;
      }
      applyMask(m, modules, fixed); // flipping twice undoes it
    }
  }
  applyMask(chosen, modules, fixed);
  drawFormat(chosen, modules, fixed);
  return { version, mask: chosen, size, modules };
}

export function encodeText(text, options) {
  return encodeBytes([...new TextEncoder().encode(String(text))], options);
}

// THE MAIN ONE: rows of true (dark) and false (light), top row first.
export function qrMatrix(text) {
  return encodeText(text).modules;
}

// --- the picture ---------------------------------------------------------------------

export const QUIET_ZONE = 4; // empty squares around the code; scanners need them

// One SVG path for all the dark squares (one rectangle per run in a row),
// so even a big code is a short drawing. Pure, so it can be tested.
export function qrPath(modules, margin = QUIET_ZONE) {
  const parts = [];
  modules.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (!row[x]) continue;
      let end = x;
      while (end + 1 < row.length && row[end + 1]) end += 1;
      const length = end - x + 1;
      parts.push(`M${x + margin} ${y + margin}h${length}v1h-${length}z`);
      x = end;
    }
  });
  return parts.join('');
}

// Black on white always (never the theme's colours): a light-on-dark code
// confuses many scanners. `label` is read out by screen readers.
export function qrSvg(text, { size = 256, label } = {}) {
  const modules = qrMatrix(text);
  const side = modules.length + 2 * QUIET_ZONE;
  return svg('svg', {
    class: 'qr', viewBox: `0 0 ${side} ${side}`, width: size, height: size,
    'shape-rendering': 'crispEdges', focusable: 'false',
    role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : 'true',
  },
  svg('rect', { width: side, height: side, fill: '#fff' }),
  svg('path', { d: qrPath(modules), fill: '#000' }));
}
