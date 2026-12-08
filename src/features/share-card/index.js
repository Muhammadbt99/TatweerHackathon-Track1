// SHARE CARD: on the Results screen, the family taps "Make a picture to
// share" and gets a picture of their result (1080 x 1350, for a WhatsApp
// status or an Instagram post) in the app's desert look.
//
// Files in this folder:
//   lines.js   the words on the picture, for every kind of result (tested)
//   draw.js    where the words go (tested) and the canvas drawing
//   share.js   share menu and clipboard, with every refusal caught (tested)
//
// Privacy: the picture has no names. The trip code is only on it when the
// family ticks "Show our trip code". Nothing is sent anywhere: the picture
// is made on the phone, and only leaves it if the family shares or saves it.

import { h, svg } from '../../ui/dom.js';
import { button, card, checkCard, note } from '../../ui/components.js';
import { t, getLanguage } from '../../strings.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { cardLines, cardKind, cardAltText } from './lines.js';
import { makeCardPicture, FILE_NAME } from './draw.js';
import { canShareFile, sharePicture, canCopyPicture, copyPicture } from './share.js';

// The last picture's address (a blob: link). Each new picture frees the
// old one, so old pictures don't stay in the phone's memory.
let lastUrl = null;
function freeLastPicture() {
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = null;
}

// Two small line icons in the same style as src/ui/icons.js.
function lineIcon(paths) {
  return svg('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
    paths.map((d) => svg('path', { d })));
}
// A picture frame with a sun and a dune.
const pictureIcon = () => lineIcon(['M3.5 4.5h17v15h-17z', 'M14 9.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0', 'M3.5 16c3-2.6 6-3.4 9-2s5.5 1 8-.8']);
// An arrow down onto a line: "save".
const saveIcon = () => lineIcon(['M12 3.5v11', 'M7.5 10.5 12 15l4.5-4.5', 'M5 19.5h14']);

function renderShareCard(ctx) {
  const results = ctx.results;
  const kind = cardKind(results);
  if (kind === 'none') return null; // no bottle count: nothing honest to draw

  let picture = null; // { blob, file } of the picture on show
  let drawing = false;

  const status = h('p', { id: 'sc-status', class: 'status', role: 'status' });
  const codeBox = checkCard({ id: 'sc-show-code', label: t('share-card.showCode'), hint: t('share-card.showCodeHint') });
  const codeTick = codeBox.querySelector('input');
  const preview = h('img', { id: 'sc-preview', class: 'share-card-preview', width: '1080', height: '1350', alt: '' });

  // Share: only shown when this phone's share menu takes picture files.
  // No waiting before navigator.share: browsers only allow it right after a tap.
  const shareBtn = button({
    id: 'sc-share', label: t('share-card.share'), iconName: 'share',
    onClick: async () => {
      if (!picture) return;
      const outcome = await sharePicture(navigator, picture.file, { title: t('share-card.shareTitle') });
      if (outcome === 'shared') status.textContent = t('share-card.shared');
      else if (outcome === 'cancelled') status.textContent = '';
      else status.textContent = t('share-card.shareFailed');
    },
  });
  // Save: a plain download link. Works on every phone and computer.
  const saveLink = h('a', { id: 'sc-save', class: 'btn btn-secondary', download: FILE_NAME, href: '#' },
    saveIcon(), h('span', { class: 'btn-label' }, t('share-card.save')));
  // Copy: only shown where the browser lets a page copy a picture.
  const copyBtn = button({
    id: 'sc-copy', label: t('share-card.copy'), kind: 'secondary', iconName: 'copy',
    onClick: async () => {
      if (!picture) return;
      const outcome = await copyPicture(navigator, globalThis.ClipboardItem, picture.blob, window.isSecureContext);
      status.textContent = outcome === 'copied' ? t('share-card.copied') : t('share-card.copyFailed');
    },
  });
  const made = h('div', { class: 'share-card-made', hidden: true },
    preview,
    h('div', { class: 'share-card-actions' }, shareBtn, saveLink, copyBtn));

  function clearPicture() {
    picture = null;
    made.hidden = true;
    preview.removeAttribute('src');
    saveLink.setAttribute('href', '#');
    freeLastPicture();
  }

  async function make() {
    if (drawing) return;
    drawing = true;
    makeBtn.disabled = true;
    codeTick.disabled = true; // the picture must match the tick box
    status.textContent = t('share-card.making');
    try {
      const lang = getLanguage();
      const lines = cardLines(results, lang, { code: ctx.trip?.code, showCode: codeTick.checked, demo: ctx.isDemo });
      const { blob } = await makeCardPicture(lines, { lang, kind });
      clearPicture();
      let file = null;
      try {
        file = new File([blob], FILE_NAME, { type: 'image/png' });
      } catch {
        file = null; // very old browsers: no File, so no share menu (saving still works)
      }
      picture = { blob, file };
      lastUrl = URL.createObjectURL(blob);
      preview.src = lastUrl;
      preview.alt = t('share-card.previewAlt', { text: cardAltText(lines) });
      saveLink.setAttribute('href', lastUrl);
      shareBtn.hidden = !canShareFile(navigator, file);
      copyBtn.hidden = !canCopyPicture(navigator, globalThis.ClipboardItem, window.isSecureContext);
      made.hidden = false;
      status.textContent = t('share-card.ready');
    } catch (err) {
      console.error('Share card: could not draw the picture', err);
      status.textContent = t('share-card.drawFailed');
    } finally {
      drawing = false;
      makeBtn.disabled = false;
      codeTick.disabled = false;
    }
  }

  const makeBtn = button({ id: 'sc-make', label: t('share-card.make'), onClick: make });
  makeBtn.prepend(pictureIcon());

  // Ticking or unticking the trip code throws the old picture away and
  // makes a new one, so a picture with the code can't be shared by mistake.
  codeTick.addEventListener('change', () => {
    if (!picture) return;
    clearPicture();
    make();
  });

  return card({
    className: 'share-card',
    title: t('share-card.title'),
    children: [
      h('p', { class: 'hint' }, t('share-card.intro')),
      ctx.isDemo && note(t('share-card.demoNote'), { className: 'share-card-demo' }),
      codeBox,
      makeBtn,
      status,
      made,
    ],
  });
}

export default {
  id: 'share-card',
  strings: { en, ar },
  styles: [new URL('./share-card.css', import.meta.url).href],
  resultsWidgets: [{ id: 'share-card', render: renderShareCard }],
};
