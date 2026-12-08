// English or Arabic: which language to start in, turning the page
// right-to-left, and the button that swaps between the two.
//
// The words themselves live in src/lang/ (see src/strings.js).

import { setLanguage, getLanguage, languageInfo, availableLanguages, LANGUAGES } from '../strings.js';
import { h } from './dom.js';
import { icon } from './icons.js';

// The language to start in: ?lang=ar in the address wins (handy for testing
// and for sending an Arabic link), then the family's saved choice, then English.
export function startLanguage({ link = null, saved = null } = {}) {
  if (LANGUAGES[link]) return link;
  if (LANGUAGES[saved]) return saved;
  return 'en';
}

// Picks the words AND sets <html lang="ar" dir="rtl">. The dir is what turns
// the whole page right-to-left (the CSS uses start/end, so it flips by itself).
// `root` is the <html> element; the tests pass a plain object instead.
export function applyLanguage(code, root = document.documentElement) {
  setLanguage(code);
  const info = languageInfo();
  root.lang = info.lang;
  root.dir = info.dir;
  return info;
}

// The language the swap button offers: the first one that isn't in use.
// null when only one language is ready.
export function otherLanguage(current = getLanguage(), offered = availableLanguages()) {
  return offered.find((code) => code !== current) ?? null;
}

// A button that says the OTHER language's name in its own writing
// ("العربية" on the English page, "English" on the Arabic one), so people
// who can't read the current language can still find it.
export function languageToggle({ onPick, className = '' }) {
  const code = otherLanguage();
  if (!code) return null;
  const info = languageInfo(code);
  return h('button', {
    type: 'button',
    class: ['btn', 'btn-secondary', 'lang-toggle', className],
    lang: info.lang, // screen readers read the name in the right voice
    'data-lang': code,
    on: { click: () => onPick(code) },
  }, icon('globe'), h('span', { class: 'btn-label' }, info.name));
}
