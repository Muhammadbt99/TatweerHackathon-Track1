// The Bottle Avalanche's English words. Every key starts with "avalanche.".
// strings.ar.js has the same keys. Keys ending in .one/.other are plural
// forms (picked by sayCount in words.js).

export default {
  // --- the screen ---
  'avalanche.title': 'Bottle Avalanche',
  'avalanche.lede': 'How many small plastic bottles would your family drink? Watch them pile up.',
  'avalanche.show': 'Show me',
  'avalanche.again': 'Play again',
  'avalanche.intro': 'Pick the people and days, then tap "Show me".',
  'avalanche.picture': 'Small plastic water bottles pile up until they fill the picture. Then they are swept away, and the big jugs that hold the same water drop in.',
  'avalanche.nothingSaved': 'Nothing on this screen is saved.',

  // --- the numbers over the picture ---
  'avalanche.bottles.one': '{n} bottle',
  'avalanche.bottles.other': '{n} bottles',
  'avalanche.smallBottles.one': '{n} small bottle',
  'avalanche.smallBottles.other': '{n} small bottles',
  'avalanche.jugs.one': '{n} jug',
  'avalanche.jugs.other': '{n} jugs',
  'avalanche.bigJugs.one': '{n} big jug',
  'avalanche.bigJugs.other': '{n} big jugs',
  'avalanche.equals': '= {jugs}',
  'avalanche.final': '{bottles} → {jugs}, used again and again.',
  'avalanche.bottleScale': 'Each bottle in the picture stands for {n} bottles.',
  'avalanche.jugScale': 'Each jug in the picture stands for {n} jugs.',

  // --- how we worked it out ---
  'avalanche.working': '{people} × {days} × {perDay} L of drinking water a day ({cite}) = {litres} L. That fills {bottles} of {ml} ml ({bottleCite}), or {jugs} of {jugLitres} L ({jugCite}), rounded up.',
  'avalanche.drinkingOnly': 'Drinking water only, because that is the water people buy in small bottles.',

  // --- our real results (src/features/avalanche/real-results.js) ---
  'avalanche.realTitle': 'Our real results',
  'avalanche.realLabel': 'At our gathering',
  'avalanche.realChange': '{before} → {after}',

  // --- the QR code under the panel ---
  'avalanche.qrLabel': 'QR code that opens Bottle Avalanche',
  'avalanche.qrHint': 'Scan to try it on your own phone.',
};
