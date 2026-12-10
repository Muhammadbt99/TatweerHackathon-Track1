// Copying and sending text. Nothing is ever sent by the app itself: it opens
// the phone's own share menu (or WhatsApp), and a person presses send.

import { t } from '../strings.js';
import { h } from './dom.js';
import { button } from './components.js';
import { openSheet } from './sheet.js';

// Some browsers don't allow copying. Then we show the text to copy by hand.
function showText(text) {
  return openSheet({
    title: t('result.copyManual'),
    render: (close) => {
      const box = h('textarea', { rows: 8, readOnly: true, dir: 'auto', value: text, 'aria-label': t('result.copyManual') });
      setTimeout(() => box.select(), 50);
      return [box, button({ label: t('common.ok'), onClick: () => close() })];
    },
  });
}

export async function copyText(ctx, text, message) {
  try {
    await navigator.clipboard.writeText(text);
    ctx.toast(message);
  } catch {
    await showText(text);
  }
}

// The phone's share menu first; then WhatsApp; then copying.
export async function sendText(ctx, text) {
  if (ctx.isDemo) {
    ctx.toast(t('demo.disabled'));
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({ text });
      ctx.toast(t('result.shared'));
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return; // the person closed the menu
    }
  }
  const opened = window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  if (opened) {
    opened.opener = null;
    ctx.toast(t('result.openedWhatsApp'));
  } else {
    await copyText(ctx, text, t('result.copied'));
  }
}
