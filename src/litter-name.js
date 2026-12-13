// The optional name a family gives its "Other" rubbish ("tent pegs"). On
// its own, so trip.js and litter.js can both use it without importing each
// other.

import { t } from './strings.js';

// What the family called its "Other" rubbish (optional, short), or null.
export const OTHER_NAME_LENGTH = 40;
export function otherName(end) {
  const name = typeof end?.litter?.otherName === 'string' ? end.litter.otherName.replace(/\s+/g, ' ').trim().slice(0, OTHER_NAME_LENGTH) : '';
  return name || null;
}
// "Other" or "Other (tent pegs)".
export const kindLabel = (kind, name) => (kind === 'other' && name ? t('litter.otherNamed', { name }) : t(`litter.${kind}`));
