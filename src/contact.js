// Phone numbers and email addresses in free text. The app never keeps or
// sends them: a note or comment that has one is cleaned, or the person is
// asked to take it out.

// 7 or more digits, maybe with spaces or dashes, in 0-9 or Arabic digits.
const DIGIT = '[0-9٠-٩۰-۹]';
export const PHONE = new RegExp(`\\+?${DIGIT}(?:[ \\-]?${DIGIT}){6,}`, 'g');
export const EMAIL = /\S+@\S+/g;

// True when the text has a phone number or an email address. Spaces are
// joined first, so a number split over two lines is still found.
export function hasContact(text) {
  const one = String(text ?? '').replace(/\s+/g, ' ');
  return new RegExp(PHONE.source).test(one) || new RegExp(EMAIL.source).test(one);
}
