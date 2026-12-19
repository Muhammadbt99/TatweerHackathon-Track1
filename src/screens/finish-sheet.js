// "Trip finished": one sheet with two short pages. First the family counts
// its rubbish by tapping, then it says who came and what it thought.

import { play } from '../ui/sound.js';
import { t, formatNumber } from '../strings.js';
import { LIMITS } from '../constants.js';
import { tripLitter, otherName, OTHER_NAME_LENGTH } from '../litter.js';
import { h, fill } from '../ui/dom.js';
import { button, stepper, choices, textField } from '../ui/components.js';
import { readWholeNumber, setFieldError, setMessage, radioValue, focusFirstError, clearErrorsWhenFixed } from '../ui/forms.js';
import { createTally } from '../ui/tally.js';
import { openSheet } from '../ui/sheet.js';
import { hasContact } from '../contact.js';

// The tiles tapped and answers given so far, saved as they change, so closing the sheet by
// mistake loses nothing. Kept with the trip code, so a new trip never starts
// with an old trip's taps. Removed once the trip is finished.
export const FINISH_DRAFT = 'finishDraft';

// Where the tiles start: this trip's unfinished taps, else the counts it was
// finished with (when changing them later), else the small bottles tapped on
// the Camp tab (the app already knows them), else empty.
export function startingCounts(trip, draft) {
  if (draft && draft.code === trip?.code && draft.counts && typeof draft.counts === 'object') return draft.counts;
  const counts = tripLitter(trip?.end);
  const opened = campBottles(trip);
  if (!trip?.end && opened !== null) counts.waterBottles = opened;
  return counts;
}

// Small bottles tapped at camp, or null if none were tapped.
export function campBottles(trip) {
  const n = trip?.counters?.bottlesOpened;
  return Number.isInteger(n) && n > 0 ? n : null;
}

const NOT_COUNTED = { waterBottles: null, juiceSoda: null, bags: null, foodPacks: null, charcoalWood: null, other: null };

// Page 1. `next` gets the six counts (null = not counted), and the name of
// the "Other" rubbish if they gave one.
function countPage(values, next, onChange, oldName, fromCamp = null) {
  const tally = createTally({ values, onChange: (counts) => onChange(withName(counts)) });
  const foot = h('div', { class: 'sheet-foot' });

  // "What was the Other?" is optional: a small button, and the box only
  // shows once it is tapped (or when a name was given before).
  const nameInput = h('input', { type: 'text', id: 'f-other-name', maxlength: OTHER_NAME_LENGTH, dir: 'auto', autocomplete: 'off', value: oldName ?? '', placeholder: t('finish.otherNameExample') });
  const nameField = h('div', { class: 'field', id: 'f-other-field', hidden: !oldName },
    h('label', { for: 'f-other-name', class: 'field-label' }, t('finish.otherName')), nameInput,
    h('p', { id: 'f-other-name-error', class: 'field-error', role: 'alert', hidden: true }));
  const nameButton = button({
    id: 'f-other-add', label: t('finish.otherNameAdd'), kind: 'quiet', iconName: 'plus',
    onClick: () => { nameField.hidden = false; nameButton.hidden = true; nameInput.focus({ preventScroll: true }); nameField.scrollIntoView({ block: 'center' }); },
  });
  nameInput.addEventListener('input', () => {
    setFieldError(nameInput, null);
    onChange(withName(tally.values()));
  });
  nameButton.hidden = Boolean(oldName);
  const withName = (counts) => ({ ...counts, otherName: nameInput.value.replace(/\s+/g, ' ').trim().slice(0, OTHER_NAME_LENGTH) || null });

  // "No water bottles" must be a real answer, never a skipped tile: a
  // skipped tile saved as 0 would wrongly say "100% fewer".
  function done() {
    // The name is sent with the trip, so no phone number or email in it.
    if (hasContact(nameInput.value)) {
      setFieldError(nameInput, t('finish.commentContact'));
      play('oops');
      nameInput.focus({ preventScroll: true });
      nameField.scrollIntoView({ block: 'center' }); // the message too, above the bar
      return;
    }
    const counts = tally.values();
    if (counts.waterBottles > 0) {
      next(withName(counts));
      return;
    }
    fill(foot,
      h('p', { class: 'ask', role: 'alert' }, t('finish.zeroTitle')),
      h('div', { class: 'pair' },
        button({ id: 'f-zero-no', label: t('finish.zeroNo'), kind: 'soft', onClick: buttons }),
        button({ id: 'f-zero-yes', label: t('finish.zeroYes'), onClick: () => next(withName({ ...counts, waterBottles: 0 })) })));
  }
  function buttons() {
    fill(foot,
      button({ id: 'f-next', label: t('finish.next'), iconEnd: 'arrow', onClick: done }),
      button({ id: 'f-skip', label: t('finish.notCounted'), kind: 'quiet', onClick: () => next({ ...NOT_COUNTED }) }));
  }
  buttons();
  const campNote = fromCamp === null ? null : h('p', { class: 'hint', id: 'f-from-camp' }, t('finish.fromCamp', { n: formatNumber(fromCamp, 0) }));
  return [h('p', { class: 'sheet-lede' }, t('finish.countHint')), campNote, tally.root, nameButton, nameField, foot];
}

// Page 2. `finish` gets the other answers. Who came and for how many days
// are not asked again: they come from the plan (or the trip's earlier
// finish, when the counts are changed later). `back` goes to page 1; the
// answers typed so far are kept in `kept` for when they come back.
function aboutPage(trip, finish, back, kept, saveKept) {
  const end = { ...trip.end, ...kept };
  const jugs = stepper({ id: 'a-jugs', label: t('finish.jugsUsed'), value: end?.jugsUsed ?? trip.planResult?.jugs, ...LIMITS.jugs, iconName: 'jug' });
  const yes = { value: 'yes', label: t('common.yes') };
  const no = { value: 'no', label: t('common.no') };
  const form = h('form', { id: 'form-about', class: 'stack', novalidate: true },
    jugs.root,
    choices({ name: 'refilled', legend: t('finish.refilled'), options: [yes, no], value: typeof end.refilledDuringTrip === 'boolean' ? (end.refilledDuringTrip ? 'yes' : 'no') : null }),
    choices({ name: 'again', legend: t('finish.useAgain'), options: [yes, { value: 'maybe', label: t('common.maybe') }, no], value: end?.useAgain }),
    textField({ id: 'a-comment', label: t('finish.comment'), hint: t('finish.commentHint'), value: end?.other ?? '' }),
    h('p', { id: 'a-comment-error', class: 'field-error', role: 'alert', hidden: true }),
    button({ id: 'a-save', label: t('finish.see'), type: 'submit', iconEnd: 'arrow' }),
    button({ id: 'a-back', label: t('common.back'), kind: 'quiet', iconName: 'back', onClick: () => { keep(); back(); } }));
  const comment = form.querySelector('#a-comment');
  clearErrorsWhenFixed(form);
  const keepAndSave = () => { keep(); saveKept(); };
  form.addEventListener('input', keepAndSave);
  form.addEventListener('change', keepAndSave);

  // What is typed so far, so Back and then Next shows it again.
  function keep() {
    const j = readWholeNumber(jugs.input, LIMITS.jugs);
    const refilled = radioValue(form, 'refilled');
    Object.assign(kept, {
      jugsUsed: j.error ? undefined : j.value,
      refilledDuringTrip: refilled ? refilled === 'yes' : undefined,
      useAgain: radioValue(form, 'again') ?? undefined,
      other: comment.value,
    });
    for (const key of Object.keys(kept)) if (kept[key] === undefined) delete kept[key];
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const j = readWholeNumber(jugs.input, LIMITS.jugs);
    const refilled = radioValue(form, 'refilled');
    const again = radioValue(form, 'again');
    setFieldError(jugs.input, j.error ?? null);
    setMessage('refilled-error', refilled ? null : t('err.choose'));
    setMessage('again-error', again ? null : t('err.choose'));
    // The comment is sent with the trip, so it must not carry a phone
    // number or email (names can't be spotted; the hint asks for none).
    const contact = hasContact(comment.value);
    setFieldError(comment, contact ? t('finish.commentContact') : null);
    if (j.error || !refilled || !again || contact) {
      if (contact) play('oops');
      focusFirstError(form);
      return;
    }
    finish({
      actualPeople: end?.actualPeople ?? trip.plan?.people ?? null,
      actualDays: end?.actualDays ?? trip.plan?.days ?? null,
      jugsUsed: j.value,
      refilledDuringTrip: refilled === 'yes',
      useAgain: again,
      other: comment.value.trim().slice(0, 500),
    });
  });
  return form;
}

// Saved page 2 answers, without anything that is not a right answer.
export function readKept(saved) {
  const kept = {};
  const { jugsUsed, refilledDuringTrip, useAgain, other } = saved && typeof saved === 'object' ? saved : {};
  if (Number.isInteger(jugsUsed) && jugsUsed >= LIMITS.jugs.min && jugsUsed <= LIMITS.jugs.max) kept.jugsUsed = jugsUsed;
  if (typeof refilledDuringTrip === 'boolean') kept.refilledDuringTrip = refilledDuringTrip;
  if (['yes', 'maybe', 'no'].includes(useAgain)) kept.useAgain = useAgain;
  if (typeof other === 'string') kept.other = other.slice(0, 500);
  return kept;
}

// Opens the sheet, saves the finished trip, and goes to the Result tab.
export async function finishTrip(ctx) {
  const trip = ctx.state.trip;
  const draft = ctx.keys.get(FINISH_DRAFT);
  // Say so when the small bottles were filled in from the Camp tab.
  const fromCamp = !trip.end && draft?.code !== trip.code ? campBottles(trip) : null;
  // Page 2 answers, kept when they go back to page 1 or the app reloads.
  const kept = readKept(draft?.code === trip.code ? draft.kept : null);
  let latest = startingCounts(trip, draft);
  const saveDraft = () => ctx.keys.set(FINISH_DRAFT, { code: trip.code, counts: latest, kept });
  const end = await openSheet({
    title: t('finish.countTitle'),
    className: 'is-tall',
    render: function page1(close, show) {
      return countPage(latest, (counts) => {
        latest = counts;
        show(t('finish.aboutTitle'), aboutPage(trip, (answers) => close({
          refillPlace: trip.end?.refillPlace ?? '', // asked in version 1; kept if it is there
          annoying: trip.end?.annoying ?? '',
          ...answers,
          bottlesInRubbish: counts.waterBottles,
          otherDrinksInRubbish: counts.juiceSoda,
          litter: { bags: counts.bags, foodPacks: counts.foodPacks, charcoalWood: counts.charcoalWood, other: counts.other, otherName: counts.otherName ?? null },
          finishedAt: trip.end?.finishedAt ?? new Date().toISOString(),
        }), () => show(t('finish.countTitle'), page1(close, show)), kept, saveDraft));
      }, (counts) => { latest = counts; saveDraft(); }, latest.otherName ?? otherName(trip.end), fromCamp);
    },
  });
  if (!end) return;
  ctx.keys.remove(FINISH_DRAFT);
  trip.end = end;
  ctx.save();
  play('success');
  ctx.go('result');
}
