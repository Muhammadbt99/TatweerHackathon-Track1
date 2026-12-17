// SHARE CARD: on the Result tab, "Make a picture to share" draws the
// family's result as a picture (1080 x 1350) with the sunrise behind it.
//
// Files in this folder:
//   lines.js   the words on the picture, for every kind of result (tested)
//   draw.js    where the words go (tested) and the drawing
//   share.js   share menu and clipboard, with every refusal caught (tested)
//
// Privacy: no names and no trip code on the picture. It is made on the
// phone, and only leaves it if the family shares or saves it.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button } from '../../ui/components.js';
import { openSheet } from '../../ui/sheet.js';
import { t, getLanguage } from '../../strings.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { cardLines, cardKind, cardAltText } from './lines.js';
import { makeCardPicture, FILE_NAME } from './draw.js';
import { canShareFile, sharePicture, canCopyPicture, copyPicture } from './share.js';

// The sheet with the finished picture and its buttons.
function pictureSheet(blob, lines) {
  let file = null;
  try {
    file = new File([blob], FILE_NAME, { type: 'image/png' });
  } catch {
    // Very old browsers have no File, so no share menu. Saving still works.
  }
  const url = URL.createObjectURL(blob);
  const status = h('p', { id: 'sc-status', class: 'hint', role: 'status' });

  // No waiting before navigator.share: browsers only allow it right after a tap.
  const share = canShareFile(navigator, file) && button({
    id: 'sc-share', label: t('share-card.share'), iconName: 'share',
    onClick: async () => {
      const outcome = await sharePicture(navigator, file, { title: t('share-card.shareTitle') });
      status.textContent = outcome === 'shared' ? t('share-card.shared') : outcome === 'cancelled' ? '' : t('share-card.shareFailed');
    },
  });
  // Save: a plain download link. Works on every phone and computer.
  const save = h('a', { id: 'sc-save', class: ['btn', share ? 'btn-soft' : 'btn-primary'], download: FILE_NAME, href: url },
    icon('save'), h('span', { class: 'btn-label' }, t('share-card.save')));
  const copy = canCopyPicture(navigator, globalThis.ClipboardItem, window.isSecureContext) && button({
    id: 'sc-copy', label: t('share-card.copy'), kind: 'soft', iconName: 'copy',
    onClick: async () => {
      const outcome = await copyPicture(navigator, globalThis.ClipboardItem, blob, window.isSecureContext);
      status.textContent = t(outcome === 'copied' ? 'share-card.copied' : 'share-card.copyFailed');
    },
  });

  return openSheet({
    title: t('share-card.title'),
    render: () => [
      h('img', { id: 'sc-preview', class: 'share-card-preview', width: '1080', height: '1350', src: url, alt: t('share-card.previewAlt', { text: cardAltText(lines) }) }),
      share, save, copy, status,
    ],
  }).finally(() => URL.revokeObjectURL(url)); // frees the phone's memory
}

function renderShareCard(ctx) {
  const kind = cardKind(ctx.results);
  if (kind === 'none') return null; // no bottle count: nothing honest to draw

  const make = button({
    id: 'sc-make', label: t('share-card.make'), kind: 'soft', iconName: 'picture',
    onClick: async () => {
      make.disabled = true;
      try {
        const lang = getLanguage();
        const lines = cardLines(ctx.results, lang, { demo: ctx.isDemo });
        const { blob } = await makeCardPicture(lines, { lang, kind });
        await pictureSheet(blob, lines);
      } catch (err) {
        console.error('Share card: could not draw the picture', err);
        ctx.toast(t('share-card.drawFailed'));
      } finally {
        make.disabled = false;
      }
    },
  });
  return make;
}

export default {
  id: 'share-card',
  strings: { en, ar },
  styles: [new URL('./share-card.css', import.meta.url).href],
  resultsWidgets: [{ id: 'share-card', order: 10, render: renderShareCard }],
};
