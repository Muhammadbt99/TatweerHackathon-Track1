// Checks on the QR code maker (src/ui/qr.js).
//
// Where the expected answers come from:
// - Reed–Solomon: the worked examples in ISO/IEC 18004 ("01234567", 1-M)
//   and on thonky.com ("HELLO WORLD", 1-M), plus one byte-mode example
//   worked out by hand below.
// - Format and version bits: the tables in ISO/IEC 18004 (annex C and D).
// - Whole codes: made with Project Nayuki's QR Code generator, a well-known
//   reference library (level M, no automatic level boost), once, by hand.
//   Each code is stored as a short fingerprint (the first 16 hex digits of
//   the SHA-256 of its rows, "#" = dark, "." = light). The library is not
//   needed to run these tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  qrMatrix, encodeText, encodeBytes, reedSolomon, dataCodewords, formatBits, versionBits,
  alignmentPositions, byteCapacity, versionFor, sideFor, penalty, qrPath, QUIET_ZONE,
} from '../src/ui/qr.js';

const rowsOf = (modules) => modules.map((row) => row.map((dark) => (dark ? '#' : '.')).join(''));
const fingerprint = (modules) => createHash('sha256').update(rowsOf(modules).join('\n')).digest('hex').slice(0, 16);
const bytesOf = (text) => [...new TextEncoder().encode(text)];

// Long test texts, made the same way as when the fingerprints were made.
function fill(n, seed) {
  let s = '';
  for (let i = 0; s.length < n; i += 1) s += `${seed}${i} `;
  return s.slice(0, n);
}

// [text, version, mask the reference picked, fingerprints for masks 0-7]
const REFERENCE = [
  ['K-03', 1, 2, ['aac7765a6441b0d4', '45669bd6ed8ec092', '76c9d0ba16f20aa0', '7e7dab4eb3bfb401', '4cb7977093d1f597', 'c39f0885f2a5152d', '88b3c16c0a95bcff', '659dd7e28b9605ed']],
  ['x'.repeat(14), 1, 1, ['87bae821693809a1', '71008d50b2a3228a', '8210994c9f689002', '0fcfa2912f2963ce', 'e86d49bfabfb4e93', '329ac45e4e78d761', '0a86d224ff76ff76', 'c4b88e2b41543585']],
  ['x'.repeat(15), 2, 0, ['11b905ddb9f83c32', '1e4c54626441eb75', 'c5161d9f9c2c51be', 'fdb0ca76afe309c6', 'd98050f986231bf3', '337290e1863755b7', '44a7ff6e644c0312', '560d71f1fc2f6083']],
  ['Refill Camp K-01', 2, 6, ['3b67995fc76e98de', '7147e1104a234b2d', 'f6f45db06ad31202', '904a34fc0ee26b0c', '6e09ac1f5acb4c63', 'e4013aad99847d10', 'dd89fa08ae77e91f', 'de1790fa32bb38b2']],
  ['عُدّة Refill Camp رقم K-02', 3, 5, ['ed59849877f8eaa3', '3b8a8dcff3dcfd5c', '7216295b6922557b', '598df4134c27670d', 'b3e439bcec439f1e', 'eb3ad40895072b47', 'c0062bb7f657d494', 'ea03bf88ad6f8aa2']],
  ['https://example.org/refill/index.html?kit=K-03#kits', 4, 2, ['71274eb902e4da7f', '65d922af3e15b002', 'cdf4bceeb664b50d', '5cf907fa2f814975', '66830bc380596c02', '33623c64d8b38d36', '5eee4f9d522f40d4', '8e8c11b49de13ea8']],
  ['A'.repeat(62), 4, 0, ['73721f9084ef0877', 'e6b1c42f15852f1e', '61435a7a6caee99c', '10882c73328cafa7', '07dc2579708463ed', 'a841f0be21be7987', '540194d1d7da63f3', '3b2e7097aaba5789']],
  ['A'.repeat(63), 5, 4, ['2f3a65fa08b9cd52', 'c914f832df37276e', '72842a280bd768d8', '1b7bc8b131f6ac59', 'fbf97f8063d72ece', 'e1157762493f516e', '43f72e5bc8afd3f6', 'fed7f44ee8952e93']],
  [fill(100, 'jug'), 6, 3, ['bd86c15f8c074a65', '181cc96001ef5d34', '03162e6cf6ff0b30', 'd83080a02bac552a', '0b1b5459d76c1f62', 'e575ccd1049ee01b', 'd6afbd31f58f8844', 'b5efe6a14879cd32']],
  [fill(112, 'kit'), 7, 2, ['45347b45ae9fc192', 'ea9f441ff1c82328', '9aa1c01d32a7c60c', '18923b66b466e30c', '79687301b2f9661b', 'd8923d5c72af3688', '9be1bdd060082e4e', 'c5da0e157c1184a6']],
  [fill(136, 'cup'), 8, 2, ['9ca15cc665c1fe0d', 'f2abe7c3403f89a7', '31fdee0209c9ef41', 'fb59ad74c09294f7', '1b1ed5f2b6cdf733', '5922330ba5b17f81', 'f198a124a50dd36d', 'e02de5af5514abc5']],
  [fill(170, 'pump'), 9, 2, ['a36a1349d816d107', '61103e81e0d1e14f', 'e38c8f9282417b72', '77252acc418ebfe8', 'bfcf5b1b5f4ca742', 'c8061c602e3da62f', 'e0b7ba4b859aef4e', '8a1f4c2f862d685b']],
  [fill(184, 'camp'), 10, 2, ['6675b7be50f35abd', 'b3b4ce216b93feee', 'df5d90a48d0f26c6', '15dccbbe93a43302', '6a0239608ef3d0e3', 'f20bffca3f761d35', '524806ce452b7712', '45a3c1efc98f3886']],
  [fill(213, 'liwa'), 10, 2, ['a347450df8ca6105', 'a4d42d0d37931ff5', '7d087ec7c7b85fcf', '2d2443e9a94a6705', '26b1f3134e238a43', '288c49a22e068253', '019b661a948c44e5', '53c8ea5758f6c83f']],
  [fill(214, 'dhafra'), 11, 2, ['23075c269181d3ba', 'ff4846128320c199', 'a5aca3fff37a9747', '03316d6705747249', '9f89eb2679e15ebb', '99dae8ab357660a4', '0fe6d19da56ae67f', 'e40163e0409fc8f6']],
];

// "K-03", the whole code, as the reference library drew it (mask 2).
const K03 = [
  '#######....#..#######',
  '#.....#...###.#.....#',
  '#.###.#.###...#.###.#',
  '#.###.#.###...#.###.#',
  '#.###.#.#####.#.###.#',
  '#.....#.#...#.#.....#',
  '#######.#.#.#.#######',
  '........##.##........',
  '#.#####.....#.#####..',
  '##..##.#.##.#..#.#..#',
  '##...###.#.#.#..###..',
  '.#####..#.#....##.###',
  '##.#..#..###.#..##..#',
  '........#######...#..',
  '#######..#..#.##..##.',
  '#.....#.#..####...#..',
  '#.###.#.##..#..#.#.#.',
  '#.###.#.###.#..#..#..',
  '#.###.#.#..#.#..##...',
  '#.....#..#.....##.#..',
  '#######.##.#.#..#.##.',
];

// --- Reed–Solomon -----------------------------------------------------------------

test('Reed–Solomon: the ISO/IEC 18004 example ("01234567", version 1-M)', () => {
  const data = [0x10, 0x20, 0x0c, 0x56, 0x61, 0x80, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11];
  assert.deepEqual(reedSolomon(data, 10), [0xa5, 0x24, 0xd4, 0xc1, 0xed, 0x36, 0xc7, 0x87, 0x2c, 0x55]);
});

test('Reed–Solomon: the thonky.com example ("HELLO WORLD", version 1-M)', () => {
  const data = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
  assert.deepEqual(reedSolomon(data, 10), [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
});

test('byte mode, worked out by hand: "K-03" in version 1-M', () => {
  // 0100 (byte mode) 00000100 (4 bytes) 01001011 "K" 00101101 "-" 00110000 "0"
  // 00110011 "3" 0000 (end), then the pad bytes EC 11 EC 11...
  const data = dataCodewords(bytesOf('K-03'), 1);
  assert.deepEqual(data, [0x40, 0x44, 0xb2, 0xd3, 0x03, 0x30, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11]);
  assert.deepEqual(reedSolomon(data, 10), [167, 122, 145, 142, 132, 144, 37, 236, 26, 174]);
});

test('from version 10, the byte count is 16 bits long (not 8)', () => {
  const v9 = dataCodewords(bytesOf('a'), 9);
  const v10 = dataCodewords(bytesOf('a'), 10);
  assert.deepEqual(v9.slice(0, 3), [0x40, 0x16, 0x10]); // 0100 00000001 0110 0001...
  assert.deepEqual(v10.slice(0, 4), [0x40, 0x00, 0x16, 0x10]); // 0100 0000000000000001 0110 0001...
});

// --- format and version information ------------------------------------------------

test('format bits for level M match the standard\'s table, for all 8 masks', () => {
  const table = ['101010000010010', '101000100100101', '101111001111100', '101101101001011',
    '100010111111001', '100000011001110', '100111110010111', '100101010100000'];
  table.forEach((bits, mask) => assert.equal(formatBits(mask).toString(2).padStart(15, '0'), bits, `mask ${mask}`));
});

test('version bits match the standard\'s table (versions 7 to 10)', () => {
  assert.equal(versionBits(7), 0x07c94);
  assert.equal(versionBits(8), 0x085bc);
  assert.equal(versionBits(9), 0x09a99);
  assert.equal(versionBits(10), 0x0a4d3);
});

test('alignment pattern positions match the standard\'s table', () => {
  assert.deepEqual(alignmentPositions(1), []);
  assert.deepEqual(alignmentPositions(2), [6, 18]);
  assert.deepEqual(alignmentPositions(7), [6, 22, 38]);
  assert.deepEqual(alignmentPositions(10), [6, 28, 50]);
  assert.deepEqual(alignmentPositions(32), [6, 34, 60, 86, 112, 138]); // the odd one out in the table
  assert.deepEqual(alignmentPositions(40), [6, 30, 58, 86, 114, 142, 170]);
});

// Reads the 15 format bits back from a finished code, from both copies.
function readFormat(m) {
  const size = m.length;
  const first = [];
  for (let i = 0; i <= 5; i += 1) first.push(m[i][8]);
  first.push(m[7][8], m[8][8], m[8][7]);
  for (let i = 9; i < 15; i += 1) first.push(m[8][14 - i]);
  const second = [];
  for (let i = 0; i < 8; i += 1) second.push(m[8][size - 1 - i]);
  for (let i = 8; i < 15; i += 1) second.push(m[size - 15 + i][8]);
  const toNumber = (bits) => bits.reduce((n, bit, i) => n | ((bit ? 1 : 0) << i), 0);
  return [toNumber(first), toNumber(second)];
}

// --- whole codes, against the reference --------------------------------------------

test('whole codes match the reference library, for every mask (versions 1 to 11)', () => {
  for (const [text, version, , prints] of REFERENCE) {
    for (let mask = 0; mask < 8; mask += 1) {
      const code = encodeText(text, { mask });
      assert.equal(code.version, version, `${text.slice(0, 20)}: version`);
      assert.equal(fingerprint(code.modules), prints[mask], `${text.slice(0, 20)} (${version}): mask ${mask}`);
    }
  }
});

test('the automatic mask is the reference\'s choice, and has the lowest penalty', () => {
  for (const [text, version, refMask] of REFERENCE) {
    const code = encodeText(text);
    assert.equal(code.mask, refMask, `${text.slice(0, 20)} (${version})`);
    const scores = [0, 1, 2, 3, 4, 5, 6, 7].map((mask) => penalty(encodeText(text, { mask }).modules));
    assert.equal(Math.min(...scores), scores[code.mask]);
    assert.equal(scores.indexOf(Math.min(...scores)), code.mask, 'the first lowest wins a tie');
  }
});

test('qrMatrix("K-03") is exactly the reference code', () => {
  assert.deepEqual(rowsOf(qrMatrix('K-03')), K03);
});

// --- shape checks on any code --------------------------------------------------------

function assertFinder(m, left, top) {
  for (let dy = 0; dy < 7; dy += 1) {
    for (let dx = 0; dx < 7; dx += 1) {
      const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
      assert.equal(m[top + dy][left + dx], ring !== 2, `corner square at ${left},${top}: square ${dx},${dy}`);
    }
  }
}

test('every code has the right size, corner squares, timing lines, dark square and format bits', () => {
  for (const [text, version] of REFERENCE) {
    const { modules: m, mask } = encodeText(text);
    const size = sideFor(version);
    assert.equal(size, 21 + 4 * (version - 1));
    assert.equal(m.length, size);
    for (const row of m) assert.equal(row.length, size);
    assertFinder(m, 0, 0);
    assertFinder(m, size - 7, 0);
    assertFinder(m, 0, size - 7);
    // The light edge around each corner square.
    for (let i = 0; i < 8; i += 1) {
      assert.equal(m[7][i], false);
      assert.equal(m[i][7], false);
      assert.equal(m[7][size - 1 - i], false);
      assert.equal(m[size - 8][i], false);
    }
    for (let i = 8; i < size - 8; i += 1) {
      assert.equal(m[6][i], i % 2 === 0, `timing row at ${i}`);
      assert.equal(m[i][6], i % 2 === 0, `timing column at ${i}`);
    }
    assert.equal(m[size - 8][8], true, 'the dark square');
    const [first, second] = readFormat(m);
    assert.equal(first, formatBits(mask));
    assert.equal(second, formatBits(mask));
  }
});

test('from version 7, both version blocks are there', () => {
  for (const [text, version] of REFERENCE.filter(([, v]) => v >= 7)) {
    const m = qrMatrix(text);
    const size = m.length;
    let a = 0;
    let b = 0;
    for (let i = 0; i < 18; i += 1) {
      const x = size - 11 + (i % 3);
      const y = Math.floor(i / 3);
      if (m[y][x]) a |= 1 << i; // top right
      if (m[x][y]) b |= 1 << i; // bottom left
    }
    assert.equal(a, versionBits(version));
    assert.equal(b, versionBits(version));
  }
});

test('the smallest version that fits is used; texts that are too long are refused', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(byteCapacity), [14, 26, 42, 62, 84, 106, 122, 152, 180, 213]);
  assert.equal(byteCapacity(40), 2331);
  assert.equal(versionFor(0), 1);
  assert.equal(versionFor(14), 1);
  assert.equal(versionFor(15), 2);
  assert.equal(versionFor(213), 10);
  assert.equal(versionFor(214), 11);
  assert.equal(encodeBytes(new Array(2331).fill(65)).version, 40);
  assert.throws(() => encodeBytes(new Array(2332).fill(65)), RangeError);
  // Capacity is in bytes: each Arabic letter is 2 bytes in UTF-8.
  assert.equal(encodeText('ع'.repeat(7)).version, 1);
  assert.equal(encodeText('ع'.repeat(8)).version, 2);
});

test('an empty text still makes a valid code', () => {
  const m = qrMatrix('');
  assert.equal(m.length, 21);
  assertFinder(m, 0, 0);
});

// --- the picture ---------------------------------------------------------------------

test('the drawing covers every dark square once, inside the empty border', () => {
  const m = qrMatrix('https://example.org/refill/index.html?kit=K-03#kits');
  const d = qrPath(m);
  const drawn = new Set();
  for (const [, x, y, length] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) {
    for (let i = 0; i < Number(length); i += 1) {
      const key = `${Number(x) + i - QUIET_ZONE},${Number(y) - QUIET_ZONE}`;
      assert.ok(!drawn.has(key), `drawn twice: ${key}`);
      drawn.add(key);
    }
  }
  let dark = 0;
  m.forEach((row, y) => row.forEach((cell, x) => {
    assert.equal(drawn.has(`${x},${y}`), cell, `square ${x},${y}`);
    if (cell) dark += 1;
  }));
  assert.equal(drawn.size, dark);
  assert.equal(d.replace(/M\d+ \d+h\d+v1h-\d+z/g, ''), '', 'nothing else in the path');
});

test('QR links never hold a local address that other phones cannot open', async () => {
  const { shareAddress, screenLink, PUBLIC_URL } = await import('../src/ui/address.js');
  assert.equal(shareAddress('http://localhost:8090/index.html?kit=K-01#kits'), PUBLIC_URL);
  assert.equal(shareAddress('http://127.0.0.1:8090/'), PUBLIC_URL);
  assert.equal(shareAddress('https://example.org/app/'), 'https://example.org/app/');
  assert.equal(screenLink('http://localhost:8090/?demo=1#plan', 'avalanche'), `${PUBLIC_URL}#avalanche`);
  assert.equal(screenLink('https://example.org/app/index.html?lang=ar#plan', 'avalanche'), 'https://example.org/app/index.html#avalanche');
});
