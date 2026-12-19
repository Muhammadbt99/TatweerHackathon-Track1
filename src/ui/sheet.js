// A sheet: a panel that slides up over the screen for one short job.
// It is the browser's own <dialog>, which keeps the keyboard inside it.
// The X, Escape, a tap outside and the phone's Back button all close it.

import { t } from '../strings.js';
import { h, fill } from './dom.js';
import { icon } from './icons.js';
import { button } from './components.js';

// A quick double tap must not open a sheet and close it again, or close one
// and press what is under it.
const JUST_OPENED_MS = 500;
const JUST_CLOSED_MS = 350;
function ignoreTapsBriefly() {
  const block = (event) => { if (event.isTrusted) { event.preventDefault(); event.stopPropagation(); } };
  window.addEventListener('click', block, true);
  setTimeout(() => window.removeEventListener('click', block, true), JUST_CLOSED_MS);
}

// openSheet({ title, render }) shows a sheet and gives a promise. The
// promise ends with whatever was passed to close(), or null if the person
// closed the sheet. render(close, show) returns what goes in the sheet;
// show(title, nodes) swaps it for a second page.
export function openSheet({ title, render, className = '' }) {
  return new Promise((resolve) => {
    let answer = null;
    let finished = false;
    const openedAt = Date.now();
    const body = h('div', { class: 'sheet-body' });
    const heading = h('h2', { id: 'sheet-title', tabindex: '-1' });
    const dialog = h('dialog', { class: ['sheet', className], 'aria-labelledby': 'sheet-title' },
      h('div', { class: 'sheet-head' }, heading,
        h('button', { type: 'button', class: 'round-button', 'aria-label': t('common.close'), on: { click: () => close() } }, icon('close'))),
      body);

    function show(newTitle, nodes) {
      heading.textContent = newTitle;
      fill(body, nodes);
      dialog.scrollTop = 0;
      heading.focus();
    }

    // Opening a sheet adds a step to the phone's history, so Back closes the
    // sheet instead of leaving the app. Closing takes that step away again.
    function close(value = null) {
      answer = value;
      history.back();
      setTimeout(end, 500); // just in case the browser never says "popstate"
    }
    function end() {
      if (finished) return;
      finished = true;
      window.removeEventListener('popstate', end);
      dialog.close();
      dialog.remove();
      ignoreTapsBriefly();
      resolve(answer);
    }

    window.addEventListener('popstate', end);
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); }); // Escape
    dialog.addEventListener('close', () => { if (!finished) close(); });
    dialog.addEventListener('click', (event) => { // a tap outside the sheet
      if (Date.now() - openedAt < JUST_OPENED_MS) return;
      const box = dialog.getBoundingClientRect();
      const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
      if (event.target === dialog && !inside) close();
    });
    history.pushState({ sheet: true }, '');
    document.body.append(dialog);
    dialog.showModal();
    show(title, render(close, show));
  });
}

// "Are you sure?" Ends with true or false.
export async function askSure({ title, text, yes, danger = false }) {
  const answer = await openSheet({
    title,
    render: (close) => [
      h('p', {}, text),
      h('div', { class: 'stack' },
        button({ label: yes, kind: danger ? 'danger' : 'primary', id: 'sure-yes', onClick: () => close(true) }),
        button({ label: t('common.cancel'), kind: 'quiet', onClick: () => close(false) })),
    ],
  });
  return answer === true;
}
