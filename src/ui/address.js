// The app's public address, for links and QR codes that other phones open.
//
// A QR code made on a laptop running the app at localhost would hold
// "http://localhost:8090/...", which no other phone can open. So on a local
// address we use the public one (GitHub Pages) instead. Anywhere else (the
// public site, or another host the team moves to) the page's own address
// is right.

export const PUBLIC_URL = 'https://muhammadbt99.github.io/TatweerHackathon-Track1/';

const LOCAL = /^(localhost|127(\.\d+){3}|\[::1\]|.+\.localhost|.+\.test)$/i;

// The address to put in a link or QR code: the page's own, or the public
// one when the page is only on this computer. Query and hash are kept, so
// callers can change them.
export function shareAddress(href) {
  const url = new URL(href);
  if (url.protocol === 'file:' || LOCAL.test(url.hostname)) return PUBLIC_URL;
  return url.href;
}

// A link that opens one screen of the app, e.g. screenLink(href, 'avalanche').
export function screenLink(href, screenId) {
  const url = new URL(shareAddress(href));
  url.search = '';
  url.hash = screenId;
  return url.href;
}
