// The order check's English words. Every key starts with "order.".
// strings.ar.js has the same keys. Keys ending in .one/.other are plural
// forms. The screen also uses some core words (plan.rowDrinking, plan.minimum...),
// so the sums read exactly like the Plan screen.

export default {
  // --- the screen ---
  'order.title': 'Check a water order',
  'order.lede': 'For shops and group trips: is it enough water for the trip?',
  'order.savesNothing': 'Nothing on this screen is saved or sent.',
  'order.mode': 'Who is it for?',
  'order.modeShop': 'A family (up to 30)',
  'order.modeGroup': 'Group trip (up to 200)',
  'order.groupHint': 'More than 30 people? Choose "Group trip".',
  'order.buyingTitle': 'What are they buying?',
  'order.jugs': 'Big jugs ({n} L)',
  'order.smallBottles': 'Small bottles ({n} ml)',
  'order.mediumBottles': '{n} L bottles (if any)',
  'order.adjustHint': 'Untick what the trip will not need.',

  // --- the answer ---
  'order.fixNumbers': 'Check the numbers below.',
  'order.short': 'Too little',
  'order.shortBy': 'About {n} L short.',
  'order.addJugs.one': 'Add {n} big jug.',
  'order.addJugs.other': 'Add {n} big jugs.',
  'order.enough': 'Enough water',
  'order.spare': 'About {n} L spare. That is fine: the plan rounds up to whole jugs.',
  'order.extra': 'More than needed',
  'order.extraBy': 'About {n} L extra.',
  'order.spareSmall.one': 'That\'s {n} small bottle that may come home or be thrown away.',
  'order.spareSmall.other': 'That\'s {n} small bottles that may come home or be thrown away.',
  'order.extraKeep': 'Water that is not opened can be kept for the next trip.',
  'order.compare': 'Buying {bought} L. The trip needs at least {needed} L.',
  'order.includes': 'The trip total includes {list}.',
  'order.partDrinking': 'drinking and food',
  'order.partCooking': 'cooking',
  'order.partWashing': 'washing and wudu',
  'order.partReserve': '{pct}% for spills',
  'order.swap.one': 'Same water in big jugs instead of small bottles: {n} fewer small bottle.',
  'order.swap.other': 'Same water in big jugs instead of small bottles: {n} fewer small bottles.',
  'order.swapJugs': 'Drinking water only. Big jugs that hold it: {n}.',
  'order.noSmall': 'No small bottles in this order.',
  'order.rule': 'Enough means at least the trip total ({needed} L) and no more than the planned big jugs hold ({cap} L). The plan rounds up to whole jugs, so buying the planned jugs is always enough.',
  'order.rounding': 'A shortage is rounded up and an extra is rounded down, to 0.1 L. Jugs to add are rounded up.',

  // --- the printed group plan ---
  'order.print': 'Print the group plan',
  'order.printTitle': 'Water plan for our group trip',
  'order.printTrip': '{people}, {days}. Weather: {weather}.',
  'order.printJugs.one': 'Bring at least {n} big jug',
  'order.printJugs.other': 'Bring at least {n} big jugs',
  'order.printLitres': '{n} L of water in total',
  'order.printBuying': 'Our order: big jugs: {jugs}, small bottles ({smallSize} ml): {small}, {mediumSize} L bottles: {medium}.',
  'order.printAnswer': 'Our check: {headline}. {lines}',
  'order.sources': 'Sources: {list}. Checked {date}.',
  'order.sourcesJoin': '; ',
  'order.madeWith': 'Made with Refill Camp.',
};
