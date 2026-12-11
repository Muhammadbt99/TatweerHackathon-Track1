// The trip history's English words. Every key starts with "history.".
// strings.ar.js has the same keys. Keys ending in .one/.other are plural
// forms (see plural() in src/strings.js). The row labels reuse the Result
// tab's own words (result.compareTitle, result.bottleUnit, result.people...).

export default {
  // --- the screen ---
  'history.menu': 'Your trips',
  'history.title': 'Your trips',
  'history.finished.one': 'finished trip',
  'history.finished.other': 'finished trips',
  'history.empty': 'No trips yet. Plan a trip and count your bottles, and it will show here.',
  'history.plan': 'Plan a trip',
  'history.noneFinished': 'Your trip is not finished yet. Its result will show here when it is.',
  'history.one': 'Your first trip is here. Come back after your next trip to see a trend.',
  'history.example': 'Example data: this trip is made up.',
  'history.privacy': 'Your trips stay on this phone. This page only reads them.',

  // --- the picture ---
  'history.chartTitle': 'Small water bottles per person per day',
  'history.chartHint': 'Shorter is better. Each bar is one trip, oldest at the top.',
  'history.before': 'Before Refill Camp',
  'history.trip': 'Trip {n}',

  // --- each trip ---
  'history.listTitle': 'Each trip',
  'history.inProgress': 'In progress',
  'history.unfinished': 'Not finished',
  'history.notRecorded': 'not recorded',
  'history.size': 'People and days',
  'history.perPersonDay': 'Per person per day',
  'history.change': 'Compared with the last trip',
  'history.fewer': '{n}% fewer',
  'history.more': '{n}% more',
  'history.same': 'the same',
  'history.goalHeld': 'Goal reached: at least 50% fewer',
  'history.goalNotYet': 'Goal of 50% fewer not reached',
  'history.compareHint': 'Each trip is compared with the last trip you told us about when it started.',

  // --- on the Result tab ---
  'history.widget.one': '{n} finished trip with Refill Camp so far.',
  'history.widget.other': '{n} finished trips with Refill Camp so far.',
  'history.seeAll': 'See all your trips',
};
