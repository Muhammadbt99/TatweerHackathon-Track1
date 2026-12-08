// All words the user sees live here, in one object per language.
// To add Arabic later: copy the "en" block to "ar", translate the values
// (keep the keys and the {placeholders}), and set dir: 'rtl'.
// The layout already uses CSS that flips for right-to-left text.

export const STRINGS = {
  en: {
    'meta.lang': 'en',
    'meta.dir': 'ltr',
    'meta.locale': 'en-GB',

    'app.name': 'Refill Camp',
    'app.tagline': 'Big refillable jugs instead of small plastic bottles.',
    'app.error': 'Something went wrong. Please reload the page. If it keeps happening, tell the team.',

    'nav.sources': 'Sources',
    'nav.stepsLabel': 'Steps',
    'step.welcome': 'Start',
    'step.plan': 'Plan',
    'step.before': 'Last trip',
    'step.trip': 'Trip',
    'step.after': 'After',
    'step.results': 'Results',

    'demo.banner': 'Example data, not a real trip',
    'demo.disabled': 'Turned off in example mode: example data is never saved, sent or deleted.',
    'demo.annoying': 'The minus button was hard to find in the dark.',
    'demo.other': 'The kids liked pressing the jug button.',

    'common.notEntered': 'not entered',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.maybe': 'Maybe',
    'common.saveFailed': 'Could not save on this phone. Is private browsing on, or is the phone full?',
    'common.litres': '{n} L',
    'common.aed': 'AED {n}',
    'common.title': '{screen} - Refill Camp',

    'err.range': 'Type a whole number from {min} to {max}.',
    'err.choose': 'Please choose one.',
    'err.fixBoxes': 'Please fix the boxes marked in red.',

    // 1. Welcome + consent
    'welcome.title': 'Welcome to Refill Camp',
    'welcome.intro': 'This is a school hackathon test (Tatweer Hackathon, Track 1: Environment). It helps your family bring water for a desert camping trip in big refillable 18.9 L jugs instead of many small plastic bottles, count bottles during the trip, and see what changed. Empty bottles left at camps harm camels and wildlife.',
    'welcome.savedTitle': 'What is saved',
    'welcome.saved': 'Only the numbers you type (people, days, bottles and jugs), your short answers at the end, and a random trip code like RC-4F7K. They stay on this phone. No names, phone numbers, photos or locations.',
    'welcome.sameWay': 'Always open Refill Camp the same way, for example from your home screen icon. Each browser keeps its own copy, so opening it from a WhatsApp link later can show an empty app.',
    'welcome.parentOk': 'A parent or guardian agrees to this test',
    'welcome.understood': 'I understand only numbers and short answers are saved on this phone, and nothing is sent unless I press Send',
    'welcome.continue': 'Continue',
    'welcome.needBoth': 'Please tick both boxes to continue.',

    // 2. Plan your water
    'plan.title': 'Plan your water',
    'plan.intro': 'Tell us about this trip. Your plan updates as you type.',
    'plan.people': 'People going (1 to 30)',
    'plan.days': 'Days out (1 to 14)',
    'plan.weather': 'Weather',
    'plan.weatherNormal': 'Normal winter day',
    'plan.weatherHot': 'Hot day, over 30 °C',
    'plan.uses': 'What else will you use this water for?',
    'plan.cooking': 'We\'ll cook with this water',
    'plan.washing': 'Washing hands, dishes and wudu',
    'plan.perDayHint': '+{n} L per person per day',
    'plan.extra': 'Extra litres per person per day for tea, cooking, washing or wudu (optional)',
    'plan.extraHint': 'A whole number from 0 to 20. Leave 0 if you are not sure.',
    'plan.resultTitle': 'Your water plan',
    'plan.empty': 'Type how many people and how many days to see your plan.',
    'plan.totalLabel': 'Bring at least',
    'plan.jugsLabel': 'Big {jugLitres} L jugs to bring',
    'plan.jugsNote': 'Rounded up. Includes the {pct}% spill reserve.',
    'plan.minimum': 'This is a minimum. Don\'t count on refilling at the camp; bring it all with you.',
    'plan.hotNote': 'Hot day: we use {n} L per person per day for drinking, the WHO figure for "manual labour in high temperatures". WHO says people need more when it is hotter or they work harder. Drink more on hot days.',
    'plan.breakdownTitle': 'How we worked it out',
    'plan.rowDrinking': 'Drinking and food: {perDay} L per person per day ({cite})',
    'plan.rowCooking': 'Cooking: {perDay} L per person per day ({cite})',
    'plan.rowWashing': 'Washing and wudu: {perDay} L per person per day ({cite})',
    'plan.rowExtra': 'Your extra: {perDay} L per person per day',
    'plan.rowReserve': 'Spill and waste reserve: {pct}% ({cite})',
    'plan.rowTotal': 'Total for {people} people, {days} days',
    'plan.drinkingTitle': 'Drinking water only: {litres} L',
    'plan.drinkingWhy': 'Only drinking water would come in small bottles, so the comparison below uses drinking water only.',
    'plan.bottles': 'That would be {n} small {ml} ml bottles.',
    'plan.costBottles': '{n} small bottles at AED {price}: AED {total}',
    'plan.costRefills': '{n} jug refills at AED {price}: AED {total}',
    'plan.saving': 'With jug refills you save about AED {n}.',
    'plan.savingNegative': 'For a trip this short, small bottles cost AED {n} less than one jug refill. A jug still means {bottles} fewer plastic bottles in the rubbish, and the leftover water keeps for next time.',
    'plan.savingZero': 'Both cost the same.',
    'plan.newJugs': 'No empty jugs to swap yet? Buying {n} costs AED {total} once, and you keep them.',
    'plan.prices': 'Prices seen on {date} (Carrefour UAE, Amazon.ae). Prices change.',
    'plan.seeSources': 'See all sources',
    'plan.start': 'Start this trip',
    'plan.update': 'Save the new plan for trip {code}',
    'plan.startNew': 'Start a new trip',
    'plan.startNewNote': 'Trip {code} is finished. Send its results to the team first: after you start a new trip, the old one is kept on this phone but can\'t be sent from the app.',
    'plan.started': 'Trip {code} started.',
    'plan.updated': 'Plan saved for trip {code}.',

    // 3. Before you go (last trip)
    'before.title': 'Before you go: your last trip',
    'before.intro': 'Think about your last camping trip. We compare this trip with it.',
    'before.people': 'People on your last trip',
    'before.days': 'Days out on your last trip',
    'before.bottles': 'Small plastic bottles you threw away on your last trip',
    'before.bottlesHint': 'Count every empty single-use plastic water bottle of any size (200 ml, 330 ml, 500 ml or 1.5 L), but not juice, laban or soft drinks. A guess is fine; then tell us how sure you are.',
    'before.sureness': 'How sure are you?',
    'before.counted': 'I counted them',
    'before.goodGuess': 'Good guess',
    'before.roughGuess': 'Rough guess',
    'before.save': 'Save and go to the trip',
    'before.saved': 'Last trip saved.',

    // 4. On the trip
    'trip.title': 'On the trip',
    'trip.code': 'Trip code',
    'trip.planned': 'Planned: {jugs} big jugs ({litres} L)',
    'trip.intro': 'Press + every time it happens. Counts save straight away.',
    'trip.bottleLabel': 'Small plastic bottle opened',
    'trip.jugLabel': 'Filled a cup or bottle from a big jug',
    'trip.add': 'Add one: {label}',
    'trip.remove': 'Take one away: {label}',
    'trip.lastTripMissing': 'You have not filled in your last trip yet.',
    'trip.lastTripLink': 'Fill in your last trip',
    'trip.finished': 'Trip finished? Go to After the trip',

    // 5. After the trip
    'after.title': 'After the trip',
    'after.intro': 'Before you throw the rubbish away, gather all the empty small plastic water bottles from the trip (rubbish bags, car and camp) and count them. Any size counts; juice, laban and soft drinks don\'t.',
    'after.actualHint': 'We filled these in from your plan. Change them if the trip was different.',
    'after.actualPeople': 'How many people actually came?',
    'after.actualDays': 'How many days did you actually stay?',
    'after.rubbish': 'Empty small plastic bottles in your rubbish at the end (count them)',
    'after.rubbishHint': 'Could not count them? Leave this empty and we will use the on-trip counter instead.',
    'after.jugsUsed': 'Big jugs used',
    'after.refilled': 'Did you refill a jug anywhere during the trip?',
    'after.refillPlace': 'If yes, where? (place name only, no address)',
    'after.useAgain': 'Would you use Refill Camp again?',
    'after.annoying': 'What was annoying or confusing?',
    'after.other': 'Anything else?',
    'after.textHint': 'Please don\'t write names or phone numbers.',
    'after.submit': 'See my results',

    // 6. Results
    'results.title': 'Results',
    'results.unit': 'small bottles per person per day',
    'results.before': 'Last trip',
    'results.now': 'This trip',
    'results.change': 'Change',
    'results.fewer': '{n}% fewer',
    'results.more': '{n}% more',
    'results.same': 'No change',
    'results.avoided': 'Bottles avoided, compared with your old habit',
    'results.avoidedMore': '{n} more than your old habit',
    'results.saved': 'Estimated money saved',
    'results.savedNote': 'Small bottle price minus the cost of the same water from jug refills.',
    'results.none': 'None this time',
    'results.unknown': 'Not known yet',
    'results.countRubbish': 'Counted from: empty bottles in your rubbish at the end.',
    'results.countCounter': 'Counted from: the on-trip counter (no rubbish count was typed).',
    'results.countMissing': 'There is no bottle count for this trip yet.',
    'results.sentenceHeld': 'The claim held for your family: {n}% fewer small plastic bottles per person per day than your last trip. The goal was at least 50% fewer.',
    'results.sentenceFewer': 'The claim did not hold for your family this time: {n}% fewer small plastic bottles per person per day than your last trip, but the goal was at least 50% fewer.',
    'results.sentenceSame': 'The claim did not hold for your family this time: the same number of small plastic bottles per person per day as your last trip.',
    'results.sentenceMore': 'The claim did not hold for your family this time: {n}% more small plastic bottles per person per day than your last trip.',
    'results.sentenceNoNow': 'We can\'t check the claim yet: this trip\'s bottle count is missing.',
    'results.sentenceNoBefore': 'We can\'t check the claim: the last-trip numbers are missing.',
    'results.sentenceZeroBefore': 'We can\'t check the claim: your last trip had no small plastic bottles, so there was nothing to cut.',
    'results.send': 'Send results to the team',
    'results.copyRow': 'Copy as a spreadsheet row',
    'results.copyRowHint': 'Paste the row under the header row of the team\'s results sheet.',
    'results.preview': 'See exactly what will be sent',
    'results.shared': 'Shared. Thank you!',
    'results.openedWhatsApp': 'WhatsApp opened with your results. Choose the team chat and press send.',
    'results.copied': 'Copied. Paste it into a message to the team.',
    'results.rowCopied': 'Row copied.',
    'results.copyManual': 'Could not copy by itself. Select the text in the box and copy it.',
    'results.newTrip': 'Plan another trip',
    'results.newTripConfirm': 'Have you sent the results of this trip to the team? After you start a new trip, this one is kept on this phone but can\'t be sent from the app. Start a new trip?',

    // Share text (WhatsApp). Short, numbers only plus the feedback answers.
    'share.title': 'Refill Camp results, trip {code}',
    'share.thisTrip': 'This trip: {people} people, {days} days, {weather}',
    'share.planned': 'Planned: {people} people, {days} days',
    'share.version': 'App version: {v}',
    'share.weatherNormal': 'normal winter day',
    'share.weatherHot': 'hot day',
    'share.before': 'Last trip: {n} small bottles per person per day ({sureness})',
    'share.now': 'This trip: {n} small bottles per person per day (from the {source})',
    'share.sourceRubbish': 'rubbish count',
    'share.sourceCounter': 'on-trip counter',
    'share.change': 'Change: {n}%',
    'share.avoided': 'Bottles avoided: {n}',
    'share.saved': 'Estimated AED saved: {n}',
    'share.claim': 'At least 50% fewer: {answer}',
    'share.cantTell': 'can\'t tell',
    'share.jugs': 'Big jugs: planned {planned}, used {used}',
    'share.counters': 'Counters: {bottles} bottles opened, {fills} jug fills',
    'share.refilled': 'Refilled during the trip: {answer}',
    'share.useAgain': 'Would use again: {answer}',
    'share.annoying': 'Annoying or confusing: {text}',
    'share.other': 'Anything else: {text}',
    'sureness.counted': 'counted',
    'sureness.good-guess': 'good guess',
    'sureness.rough-guess': 'rough guess',

    // 7. Sources and about
    'sources.title': 'Sources and about',
    'sources.intro': 'Every number in Refill Camp, where it comes from, and when we checked it.',
    'sources.from': 'Source',
    'sources.where': 'Where',
    'sources.checked': 'Checked',
    'sources.basis.source': 'Copied from the source.',
    'sources.basis.team choice': 'Team choice, explained above.',
    'sources.open': 'Open the source',
    'about.title': 'About this app',
    'about.text': 'Made by a high-school team for the Tatweer Hackathon (Edition 2, Track 1: Environment). No accounts, no tracking, no ads. It works offline after the first visit. Your numbers stay on this phone until you press Send.',
    'about.version': 'Version {v}',
    'about.pastTrips': 'Finished trips saved on this phone: {n}',
    'delete.title': 'Delete all my data',
    'delete.text': 'Removes every trip and answer Refill Camp saved on this phone.',
    'delete.button': 'Delete all my data',
    'delete.confirm': 'Delete every trip and answer Refill Camp saved on this phone? This cannot be undone.',
    'delete.done': 'All Refill Camp data on this phone was deleted.',

    // One block per figure in src/constants.js
    'const.drinkingNormal.label': 'Drinking and food, normal day',
    'const.drinkingNormal.value': '{v} L per person per day',
    'const.drinkingNormal.cite': 'WHO Technical Note 9, Table 9.1',
    'const.drinkingNormal.note': 'WHO gives 2.5 to 3 L, depending on climate. We use the top, 3 L, because the camps are in the desert.',

    'const.drinkingHot.label': 'Drinking and food, hot day',
    'const.drinkingHot.value': '{v} L per person per day',
    'const.drinkingHot.cite': 'WHO 2003, Table 2',
    'const.drinkingHot.note': 'WHO: a minimum of 2 litres in average conditions, "rising to 4.5 litres per day under conditions typically facing the most vulnerable in tropical climates" and "higher in conditions of raised temperature and/or excessive physical activity". WHO does not tie this to a temperature, so on hot days drink more if you need it.',

    'const.cooking.label': 'Cooking',
    'const.cooking.value': '{v} L per person per day',
    'const.cooking.cite': 'WHO Technical Note 9, Table 9.1',
    'const.cooking.note': 'WHO gives 3 to 6 L for basic cooking. We use the bottom, 3 L, as a minimum.',

    'const.washing.label': 'Washing hands, dishes and wudu',
    'const.washing.value': '{v} L per person per day',
    'const.washing.cite': 'WHO Technical Note 9, Table 9.1',
    'const.washing.note': 'WHO gives 2 to 6 L for basic hygiene, and 2 to 5 L per person per day for washing and drinking at mosques (Table 9.2). We use the bottom, 2 L, as a minimum.',

    'const.reserve.label': 'Spill and waste reserve',
    'const.reserve.value': '{v}% extra',
    'const.reserve.cite': 'WHO Technical Note 9, Box 9.2',
    'const.reserve.note': 'WHO\'s sample camp calculation says "Assume 10% wastage from spills, leaks and waste". Using it for a family trip is our choice.',

    'const.jugLitres.label': 'Big jug size',
    'const.jugLitres.value': '{v} L (a "5 gallon" jug)',
    'const.jugLitres.cite': 'Amazon.ae',
    'const.jugLitres.note': 'The standard big refillable water jug.',

    'const.smallBottleLitres.label': 'Small bottle size',
    'const.smallBottleLitres.value': '{v} L (500 ml)',
    'const.smallBottleLitres.cite': 'Carrefour UAE',
    'const.smallBottleLitres.note': 'The small bottle we compare with.',

    'const.priceSmallBottle.label': 'Price of one small bottle',
    'const.priceSmallBottle.value': 'AED {v}',
    'const.priceSmallBottle.cite': 'Carrefour UAE',
    'const.priceSmallBottle.note': 'Shop price on the day we checked. Prices change.',

    'const.priceJugRefill.label': 'Price of one jug refill',
    'const.priceJugRefill.value': 'AED {v}',
    'const.priceJugRefill.cite': 'Amazon.ae',
    'const.priceJugRefill.note': 'You hand back an empty jug. Prices change.',

    'const.priceEmptyJug.label': 'Price of an empty jug',
    'const.priceEmptyJug.value': 'AED {v}',
    'const.priceEmptyJug.cite': 'Amazon.ae',
    'const.priceEmptyJug.note': 'Paid once; you keep the jug for next time.',

    'const.claimTarget.label': 'Our claim: bottles cut by at least',
    'const.claimTarget.value': '{v}%',
    'const.claimTarget.cite': 'Refill Camp team',
    'const.claimTarget.note': 'This is the goal we are testing, not a fact.',
  },
};

let language = 'en';

// Pick the language (only English for now).
export function setLanguage(lang) {
  if (STRINGS[lang]) language = lang;
}

export function getLanguage() {
  return language;
}

// The locale used to write numbers and dates (en-GB writes "8 Dec 2026").
function locale() {
  return t('meta.locale');
}

// t('plan.bottles', { n: 48, ml: 500 }) -> "That would be 48 small 500 ml bottles."
// A missing key shows the key itself, so a typo is easy to spot
// (and tests/strings.test.js checks every key the app uses).
export function t(key, vars = {}) {
  const text = STRINGS[language][key] ?? STRINGS.en[key];
  if (text === undefined) return key;
  return text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
}

// Numbers for people to read: at most `maxDecimals` decimals, no NaN.
export function formatNumber(value, maxDecimals = 1) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return t('common.notEntered');
  return new Intl.NumberFormat(locale(), { maximumFractionDigits: maxDecimals }).format(value);
}

// Money always shows 2 decimals, like a price tag: 0.99, 11.55.
export function formatMoney(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return t('common.notEntered');
  return new Intl.NumberFormat(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

// A date like "2026-12-08" shown as "8 Dec 2026".
export function formatDate(isoDay) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(isoDay));
  if (!match) return t('common.notEntered');
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}
