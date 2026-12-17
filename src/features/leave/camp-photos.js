// The camp spot, before and after: one photo when the family arrives (a
// card on the Camp tab) and one before they drive home (in the "Before you
// drive home" sheet). The Result tab shows the two side by side, and can
// make them into one picture to share.
//
// Both photos are made small on the phone (photo.js) with no location in
// them, and saved in the trip's record (record.js). They only leave the
// phone if the family shares the picture themselves.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button } from '../../ui/components.js';
import { openSheet } from '../../ui/sheet.js';
import { t, getLanguage, languageInfo } from '../../strings.js';
import { loadRecord, saveRecord } from './record.js';
import { shrinkPhoto } from './photo.js';
import { canShareFile, sharePicture } from '../share-card/share.js';
import { play } from '../../ui/sound.js';

const say = (key, vars) => t(`leave.${key}`, vars);

// Which photo: where it is saved in the record, and the page ids it uses.
// The leaving photo keeps the ids it had before version 2.20.0.
export const SHOTS = {
  arrival: { field: 'arrival', at: 'arrivalAt', id: 'arrive-photo', words: 'arrive' },
  leaving: { field: 'photo', at: 'photoAt', id: 'leave-photo', words: 'photo' },
};

// One photo box: a title, the photo (or why to take it) and a button.
// className lets the Camp tab card look different from the sheet.
// compact: once the photo is taken, shrink to one row (a small picture,
// "Photo saved" and a quiet "Take it again"), so the Camp tab stays short.
export function photoBox(ctx, code, which, { className = '', compact = false } = {}) {
  const shot = SHOTS[which];
  const box = h('section', { class: ['leave-photo', className], id: shot.id, 'aria-labelledby': `${shot.id}-title` });
  const input = h('input', { type: 'file', accept: 'image/*', capture: 'environment', id: `${shot.id}-input`, class: 'visually-hidden' });
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) { // a document, not a photo
      play('oops');
      ctx.toast(say('photo.failed'));
      return;
    }
    try {
      const photo = await shrinkPhoto(file);
      if (saveRecord(ctx.keys, code, { [shot.field]: photo, [shot.at]: new Date().toISOString() })) play('camera');
      else ctx.toast(say('photo.saveFailed'));
    } catch {
      play('oops');
      ctx.toast(say('photo.failed'));
    }
    show();
  });
  function show() {
    const record = loadRecord(ctx.keys, code);
    const photo = record[shot.field];
    // Leaving, after an arrival photo: stand in the same place.
    const why = which === 'leaving' && record.arrival ? say('photo.same') : say(`${shot.words}.why`);
    const take = () => input.click();
    box.classList.toggle('is-compact', Boolean(compact && photo));
    if (compact && photo) {
      box.replaceChildren(
        h('img', { class: 'leave-photo-thumb', id: `${shot.id}-img`, src: photo, alt: say(`${shot.words}.alt`) }),
        h('div', { class: 'leave-photo-words' },
          h('h3', { id: `${shot.id}-title` }, say(which === 'arrival' ? 'arrive.short' : `${shot.words}.title`)),
          h('p', { class: 'leave-photo-saved' }, icon('check'), h('span', {}, say('photo.saved')))),
        input,
        button({ id: `${shot.id}-take`, kind: 'quiet', label: say('photo.again'), onClick: take }));
      return;
    }
    box.replaceChildren(
      h('h3', { id: `${shot.id}-title` }, say(`${shot.words}.title`)),
      photo
        ? h('img', { class: 'leave-photo-img', id: `${shot.id}-img`, src: photo, alt: say(`${shot.words}.alt`) })
        : h('p', { class: 'hint' }, why),
      input,
      button({ id: `${shot.id}-take`, kind: 'soft', iconName: 'picture', label: say(photo ? 'photo.again' : 'photo.take'), onClick: take }),
      h('p', { class: 'hint' }, icon('lock'), h('span', {}, say('photo.private'))));
  }
  show();
  return box;
}

// --- the Result tab: side by side, and one picture to share ---------------------

export const PAIR_WIDTH = 1080;
export const PAIR_HEIGHT = 1080; // square: fits every chat and social app
export const PAIR_FILE = 'refill-camp-before-after.png';

// Where things go on the picture: the app name and title at the top, then
// the two photos side by side (arrived first, in reading order), each with
// its label under it. Pure numbers, so it is tested.
export function pairLayout(width = PAIR_WIDTH, height = PAIR_HEIGHT) {
  const pad = 64;
  const gap = 32;
  const photoW = Math.floor((width - pad * 2 - gap) / 2);
  const photoH = Math.round(photoW * 4 / 3);
  const top = 270;
  const photos = [0, 1].map((i) => ({ x: pad + i * (photoW + gap), y: top, w: photoW, h: photoH, labelY: top + photoH + 64 }));
  return { pad, brandY: 105, titleY: 195, photos, footerY: height - 48 };
}

// Draws img to fill the box, cut to shape from the middle (like CSS cover).
export function coverCrop(imgW, imgH, boxW, boxH) {
  const scale = Math.max(boxW / imgW, boxH / imgH);
  const sw = boxW / scale;
  const sh = boxH / scale;
  return { sx: (imgW - sw) / 2, sy: (imgH - sh) / 2, sw, sh };
}

async function loadImage(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

// The app's own fonts, as on the share card.
const DISPLAY = '"Reem Kufi", "Readex Pro", sans-serif';
const TEXT = '"Readex Pro", "Segoe UI", sans-serif';

// The two photos as one PNG: "Refill Camp", "Before and after", the two
// photos labelled "When you arrived" / "When you left", and the address.
export async function makePairPicture(record, doc = document) {
  const canvas = doc.createElement('canvas');
  canvas.width = PAIR_WIDTH;
  canvas.height = PAIR_HEIGHT;
  const g = canvas.getContext('2d');
  const sand = g.createLinearGradient(0, 0, 0, PAIR_HEIGHT);
  sand.addColorStop(0, '#fff4e6');
  sand.addColorStop(1, '#f6dcb5');
  g.fillStyle = sand;
  g.fillRect(0, 0, PAIR_WIDTH, PAIR_HEIGHT);
  const rtl = languageInfo(getLanguage()).dir === 'rtl';
  const L = pairLayout();
  try { await doc.fonts?.ready; } catch { /* fonts are a nice extra */ }
  g.direction = rtl ? 'rtl' : 'ltr';
  g.textAlign = 'center';
  g.fillStyle = '#8a2f0c';
  g.font = `700 52px ${DISPLAY}`;
  g.fillText(t('app.name'), PAIR_WIDTH / 2, L.brandY);
  g.fillStyle = '#2a1508';
  g.font = `700 64px ${DISPLAY}`;
  g.fillText(say('pair.title'), PAIR_WIDTH / 2, L.titleY);
  // Arrived first in reading order: on the left in English, on the right in Arabic.
  const shots = [[record.arrival, say('photo.arrived')], [record.photo, say('photo.left')]];
  const boxes = rtl ? [...L.photos].reverse() : L.photos;
  for (const [i, [src, label]] of shots.entries()) {
    const b = boxes[i];
    g.save();
    g.beginPath();
    g.roundRect?.(b.x, b.y, b.w, b.h, 28) ?? g.rect(b.x, b.y, b.w, b.h);
    g.clip();
    const img = await loadImage(src);
    const c = coverCrop(img.naturalWidth, img.naturalHeight, b.w, b.h);
    g.drawImage(img, c.sx, c.sy, c.sw, c.sh, b.x, b.y, b.w, b.h);
    g.restore();
    g.fillStyle = '#2a1508';
    g.font = `600 44px ${TEXT}`;
    g.fillText(label, b.x + b.w / 2, b.labelY);
  }
  g.fillStyle = '#573415';
  g.font = `500 34px ${TEXT}`;
  g.fillText(say('pair.footer'), PAIR_WIDTH / 2, L.footerY);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no picture'))), 'image/png'));
}

function pairSheet(blob) {
  let file = null;
  try {
    file = new File([blob], PAIR_FILE, { type: 'image/png' });
  } catch { /* very old browsers: saving still works */ }
  const url = URL.createObjectURL(blob);
  const status = h('p', { id: 'pair-status', class: 'hint', role: 'status' });
  const share = canShareFile(navigator, file) && button({
    id: 'pair-share', label: say('pair.share'), iconName: 'share',
    onClick: async () => {
      const outcome = await sharePicture(navigator, file, { title: say('pair.title') });
      status.textContent = outcome === 'shared' ? say('pair.shared') : outcome === 'cancelled' ? '' : say('pair.shareFailed');
    },
  });
  const save = h('a', { id: 'pair-save', class: ['btn', share ? 'btn-soft' : 'btn-primary'], download: PAIR_FILE, href: url },
    icon('save'), h('span', { class: 'btn-label' }, say('pair.save')));
  return openSheet({
    title: say('pair.title'),
    render: () => [
      h('img', { id: 'pair-preview', class: 'leave-pair-preview', width: String(PAIR_WIDTH), height: String(PAIR_HEIGHT), src: url, alt: say('pair.alt') }),
      share, save, status,
    ],
  }).finally(() => URL.revokeObjectURL(url));
}

// On the Result tab: both photos side by side (or the one there is).
export function photoPair(ctx, record) {
  if (!record.arrival && !record.photo) return null;
  const figure = (src, label, id) => h('figure', { class: 'leave-pair-shot', id },
    src ? h('img', { class: 'leave-photo-img', src, alt: label })
      : h('div', { class: 'leave-pair-empty' }, icon('picture'), h('span', {}, say('pair.none'))),
    h('figcaption', {}, label));
  const both = record.arrival && record.photo;
  const make = both && button({
    id: 'pair-make', kind: 'soft', iconName: 'picture', label: say('pair.make'),
    onClick: async () => {
      make.disabled = true;
      try {
        await pairSheet(await makePairPicture(record));
      } catch (err) {
        console.error('Before and after: could not draw the picture', err);
        ctx.toast(say('pair.failed'));
      } finally {
        make.disabled = false;
      }
    },
  });
  return h('div', { class: 'leave-pair stack', id: 'leave-pair' },
    h('h3', {}, say('pair.heading')),
    h('div', { class: 'leave-pair-row' },
      figure(record.arrival, say('photo.arrived'), 'leave-pair-arrived'),
      figure(record.photo, say('photo.left'), 'leave-pair-left')),
    make);
}
