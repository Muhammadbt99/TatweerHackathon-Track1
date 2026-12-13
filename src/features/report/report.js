// The rules of "Report a rubbish spot": the choices, the checks, the message
// and the short list kept on this phone. No page code here, so it is tested.
//
// No GPS: the family picks the area from a fixed list. The app never asks
// the phone where it is, and never sends anything by itself.

import { LITTER_KINDS } from '../../litter.js';
import { t, formatDate } from '../../strings.js';

// The areas: the same fixed places as the weather check
// (src/features/weather/forecast.js TOWNS; a test checks they match).
export const AREAS = ['liwa', 'tal-moreeb', 'hameem', 'madinat-zayed', 'ghayathi', 'mirfa', 'ruwais', 'jebel-dhanna', 'sila', 'delma', 'al-dhafra'];

// Roughly how much rubbish was there.
export const AMOUNTS = ['few', 'bag', 'lot'];

// Team choice: a landmark fits in 120 letters ("past the second car park,
// behind the big dune"). Longer text is cut, in the message itself too.
export const NOTE_MAX = 120;

// Team choice: a spot seen more than 30 days ago is too old to help.
export const MAX_DAYS_BACK = 30;

// The short list of the family's own messages ("refillcamp.reports").
// Only area, kinds, amount and date: never the note.
export const SAVED_KEY = 'reports';
export const KEEP_MAX = 50;

// The Abu Dhabi Government Contact Centre. Listed on the Environment
// Agency - Abu Dhabi's own contact page (also for its Al Dhafra office in
// Madinat Zayed); see `sources` in index.js. We have no agreement with them.
export const CONTACT_CENTRE = '800555';

// Official pages the screen links to. Titles are the pages' own, in English.
export const LINKS = [
  {
    id: 'ead-violation',
    title: 'Report a Violation (Environmental Violation)',
    site: 'Environment Agency - Abu Dhabi',
    url: 'https://www.ead.gov.ae/en/Report-a-Violation',
  },
];

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (x) => typeof x === 'string' && DAY.test(x);

// "2026-12-12" minus 30 days.
export function daysBefore(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10);
}

// Phone numbers (7 or more digits, maybe with spaces or dashes, in 0-9 or
// Arabic digits) and email addresses are taken out of the note: the hint
// already asks for none, this catches one typed by mistake.
const DIGIT = '[0-9٠-٩۰-۹]';
const PHONE = new RegExp(`\\+?${DIGIT}(?:[ \\-]?${DIGIT}){6,}`, 'g');
const EMAIL = /\S+@\S+/g;

// The note as it goes into the message: one line, no phone numbers or
// emails, at most NOTE_MAX letters. Empty text gives ''.
export function cleanNote(text) {
  // Spaces first, so a number split over two lines is still found.
  const one = String(text ?? '').replace(/\s+/g, ' ').replace(EMAIL, '…').replace(PHONE, '…').trim();
  return [...one].slice(0, NOTE_MAX).join('').trim();
}

// What is missing or wrong, as a list of field names (empty = fine).
// date: must be a real day, not after today and not too long ago.
export function reportProblems(report, today) {
  const problems = [];
  if (!AREAS.includes(report?.area)) problems.push('area');
  if (!Array.isArray(report?.kinds) || !report.kinds.some((kind) => LITTER_KINDS.includes(kind))) problems.push('kinds');
  if (!AMOUNTS.includes(report?.amount)) problems.push('amount');
  const date = report?.date;
  if (!isDay(date) || Number.isNaN(Date.parse(date)) || date > today || date < daysBefore(today, MAX_DAYS_BACK)) problems.push('date');
  return problems;
}

// Only known kinds, in the app's usual order.
const knownKinds = (kinds) => LITTER_KINDS.filter((kind) => (kinds ?? []).includes(kind));

// The message, in the app's current language. Plain lines, so it reads the
// same in WhatsApp, a text message or an email. It does not speak to any
// authority: it is a family passing on what they saw.
export function buildMessage(report) {
  const note = cleanNote(report.note);
  const lines = [
    t('report.msg.title'),
    t('report.msg.where', { area: t(`report.area.${report.area}`) }),
  ];
  if (note) lines.push(t('report.msg.near', { note }));
  lines.push(
    t('report.msg.what', { kinds: knownKinds(report.kinds).map((kind) => t(`litter.${kind}`)).join(t('common.comma')) }),
    t('report.msg.amount', { amount: t(`report.amount.${report.amount}`) }),
    t('report.msg.when', { date: formatDate(report.date) }),
    '',
    t('report.msg.footer'),
  );
  return lines.join('\n');
}

// --- the short list on this phone ------------------------------------------------

// One saved row, or null if it looks wrong. The note is never kept.
function readRow(row) {
  if (!row || typeof row !== 'object') return null;
  if (!AREAS.includes(row.area) || !AMOUNTS.includes(row.amount) || !isDay(row.date)) return null;
  const kinds = knownKinds(row.kinds);
  if (kinds.length === 0) return null;
  return { date: row.date, area: row.area, kinds, amount: row.amount };
}

// The saved list, newest first. Broken data reads as an empty list.
export function readReports(saved) {
  return Array.isArray(saved) ? saved.map(readRow).filter(Boolean) : [];
}

// The list after one more message (newest first, at most KEEP_MAX).
export function withReport(saved, report) {
  const row = readRow(report);
  if (!row) return readReports(saved);
  return [row, ...readReports(saved)].slice(0, KEEP_MAX);
}

export const loadReports = (keys) => readReports(keys.get(SAVED_KEY));

// Returns true if it was saved.
export const saveReport = (keys, report) => keys.set(SAVED_KEY, withReport(keys.get(SAVED_KEY), report));
