// The QR stickers: one big code in a sheet (to scan on stage, or to check a
// sticker), and a printed page with every kit's sticker.
//
// The code holds a link like "https://.../index.html?kit=K-03#kits" (see
// kitLink in kits.js). Scanning it opens the app on that kit.

import { h } from '../../ui/dom.js';
import { button } from '../../ui/components.js';
import { qrSvg } from '../../ui/qr.js';
import { t } from '../../strings.js';
import { kitLink } from './kits.js';

// The second page of a kit's sheet: the big code, the kit code, and the
// link written out (for a phone that can't scan).
export function stickerPage(code, address, onPrint) {
  const link = kitLink(address, code);
  return [
    h('div', { class: 'kit-qr' }, qrSvg(link, { size: 288, label: t('kits.qrLabel', { code }) })),
    h('p', { class: 'kit-qr-code' }, h('bdi', {}, code)),
    h('p', { class: 'kit-link', dir: 'ltr' }, link),
    h('p', { class: 'hint' }, t('kits.qrHint')),
    button({ id: 'kit-print-one', label: t('kits.printOne'), kind: 'soft', iconName: 'print', onClick: onPrint }),
  ];
}

// Prints stickers for some kits. The page gets a separate box, outside the
// app, that only shows when printing (kits.css hides everything else then).
// That way the desktop layout (fixed panel, no scrolling) can't cut it off.
export function printStickers(codes, { address, demo = false }) {
  document.querySelector('.kit-print')?.remove();
  const sheet = h('div', { class: 'kit-print', 'aria-hidden': 'true' },
    demo && h('p', { class: 'kit-print-demo' }, t('demo.label')),
    codes.map((code) => h('figure', { class: 'kit-sticker' },
      qrSvg(kitLink(address, code), { size: 160 }),
      h('figcaption', {},
        h('strong', {}, h('bdi', {}, code)),
        h('span', {}, t('kits.stickerLine'))))));
  document.body.append(sheet);
  document.documentElement.classList.add('is-printing-kits');
  window.addEventListener('afterprint', () => {
    sheet.remove();
    document.documentElement.classList.remove('is-printing-kits');
  }, { once: true });
  window.print();
}
