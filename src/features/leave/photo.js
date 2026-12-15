// Makes a small copy of a photo on the phone, for the "leave it clean"
// record: at most 720 pixels on its longest side, as a JPEG. Drawing it
// again on a canvas drops everything stored inside the original file,
// including any location, so only the picture itself is kept.

export const MAX_SIDE = 720;
export const QUALITY = 0.6;

// The size to draw at: the same shape, longest side at most MAX_SIDE.
export function fitSize(width, height, max = MAX_SIDE) {
  if (!(width > 0 && height > 0)) return null;
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

// A File from <input type="file"> -> a "data:image/jpeg;base64,..." address.
export async function shrinkPhoto(file, doc = document) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const size = fitSize(img.naturalWidth, img.naturalHeight);
    if (!size) throw new Error('not a picture');
    const canvas = doc.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    canvas.getContext('2d').drawImage(img, 0, 0, size.width, size.height);
    return canvas.toDataURL('image/jpeg', QUALITY);
  } finally {
    URL.revokeObjectURL(url);
  }
}
