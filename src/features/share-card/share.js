// Getting the picture off the phone: the share menu, or the clipboard.
// (Saving is a plain <a download> link, made in index.js.)
//
// Phones differ a lot here, and people can say "no", so:
// - each function first checks the phone can do it;
// - each one catches every refusal and returns a word instead of throwing:
//     'shared' / 'copied'   it worked
//     'cancelled'           the person closed the share menu (say nothing)
//     'unsupported'         this phone can't do it
//     'failed'              the phone said no
// The navigator and ClipboardItem are passed in, so tests can use fakes.

// True if the phone's share menu can take a picture file.
export function canShareFile(nav, file) {
  try {
    return Boolean(file && typeof nav?.share === 'function' && typeof nav?.canShare === 'function'
      && nav.canShare({ files: [file] }));
  } catch {
    return false;
  }
}

// Opens the phone's share menu with the picture (WhatsApp, Instagram...).
// Call it straight from a tap, with no waiting before it: browsers only
// allow sharing right after the person taps.
export async function sharePicture(nav, file, { title } = {}) {
  if (!canShareFile(nav, file)) return 'unsupported';
  try {
    await nav.share({ files: [file], title });
    return 'shared';
  } catch (err) {
    return err?.name === 'AbortError' ? 'cancelled' : 'failed';
  }
}

// True if the phone lets a web page copy a picture to the clipboard.
// That needs a secure page (https or localhost) and ClipboardItem.
export function canCopyPicture(nav, ClipboardItemType, secure) {
  try {
    if (!secure || typeof ClipboardItemType !== 'function' || typeof nav?.clipboard?.write !== 'function') return false;
    // Newer browsers can say up front whether they take PNG pictures.
    return typeof ClipboardItemType.supports === 'function' ? ClipboardItemType.supports('image/png') : true;
  } catch {
    return false;
  }
}

// Copies the picture (a PNG blob), so it can be pasted into a chat.
export async function copyPicture(nav, ClipboardItemType, blob, secure) {
  if (!blob || !canCopyPicture(nav, ClipboardItemType, secure)) return 'unsupported';
  try {
    await nav.clipboard.write([new ClipboardItemType({ 'image/png': blob })]);
    return 'copied';
  } catch {
    return 'failed';
  }
}
