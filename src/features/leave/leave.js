// The rules of the "Before you drive home" check: the items, where each
// one comes from, and the saved ticks. No page code here, so it is tested.
//
// Ticks are saved with ctx.keys under "leave" as { code, ticked: [ids] }.
// Only the current trip's ticks are kept: a trip with another code starts
// with nothing ticked. Example mode keeps them in memory (ctx.keys does).

export const SAVED_KEY = 'leave';

// Where the items come from. Checked on the date given; the title is the
// page's own title, shown in English (dir="ltr") on both languages.
// lnt.org itself refused to open for us (403), so Leave No Trace is the
// US National Park Service's copy of the seven principles.
export const SOURCES = [
  {
    id: 'ead-2023',
    title: 'Environment Agency – Abu Dhabi highlights practices to avoid while camping, road-tripping',
    site: 'Al Etihad (English), 21 Dec 2023',
    url: 'https://en.aletihad.ae/amp/news/uae/4451883/environment-agency---abu-dhabi-highlights-practices-to-avoid',
    checked: '2026-12-11',
  },
  {
    id: 'ead-2022',
    title: 'Protect the desert during trips and safaris, Environment Agency Abu Dhabi urges',
    site: 'Gulf News, updated 30 Jan 2022',
    url: 'https://gulfnews.com/amp/uae/environment/protect-the-desert-during-trips-and-safaris-environment-agency-abu-dhabi-urges-1.85273798',
    checked: '2026-12-11',
  },
  {
    id: 'prosecution-2024',
    title: 'UAE: Camping in the desert? Follow these 7 rules to protect the environment',
    site: 'Gulf News, updated 4 Jan 2024 (UAE Public Prosecution advice)',
    url: 'https://gulfnews.com/living-in-uae/ask-us/uae-camping-in-the-desert-follow-these-7-rules-to-protect-the-environment-1.1704381378768',
    checked: '2026-12-11',
  },
  {
    id: 'doctors-2026',
    title: 'UAE doctors warn of nine health risks during winter camping and barbecue trips',
    site: 'Emirates 24/7, 6 Dec 2026',
    url: 'https://www.emirates247.com/health/uae-doctors-warn-of-nine-health-risks-during-winter-camping-and-barbecue-trips/8526?ot=ot.AMPPageLayout',
    checked: '2026-12-11',
  },
  {
    id: 'police-2026',
    title: 'Throwing waste from vehicles in Abu Dhabi: Dh1,000 fine, six black points as police step up surveillance',
    site: 'Gulf News, 19 Jun 2026 (Abu Dhabi Police)',
    url: 'https://gulfnews.com/uae/crime/abu-dhabi-police-warn-motorists-against-throwing-waste-from-vehicles-dh1000-fine-and-six-black-points-1.500579897',
    checked: '2026-12-15',
  },
  {
    id: 'lnt',
    title: 'Leave No Trace Seven Principles',
    site: 'U.S. National Park Service',
    url: 'https://www.nps.gov/articles/leave-no-trace-seven-principles.htm',
    checked: '2026-12-11',
  },
];

// The items, in the order a family packs up. Each has the sources it rests
// on; the words are in strings.en.js as "leave.item.<id>" and
// "leave.why.<id>". teamChoice: true means it is our own idea, not from a
// source (and says why in a comment).
export const ITEMS = [
  // Pick up all waste and carry it out (Public Prosecution rule 3, EAD 2022).
  // Plastic bags can kill animals that eat them (EAD 2023). Where the bags
  // go: never out of the car, AED 1,000 and 6 black points (police 2026).
  { id: 'rubbish', sources: ['prosecution-2024', 'ead-2022', 'ead-2023', 'police-2026'] },
  // Don't leave food scraps (EAD 2023); look for spilled food (Leave No Trace).
  // Food containers named too: people who know the area put them 1st in
  // what they see left at camps (README, section 1).
  { id: 'food', sources: ['ead-2023', 'lnt'] },
  // Put the fire out completely (Leave No Trace); deal with charcoal residue
  // safely (EAD 2023). Children were burned by coals hidden under sand
  // (doctors 2026), so we do NOT say "cover it with sand".
  { id: 'fire', sources: ['lnt', 'ead-2023', 'doctors-2026'] },
  // Nothing buried: all waste goes with you (Public Prosecution), and coals
  // under sand burned children (doctors 2026). Team choice: no page we read
  // says "don't bury" in those words; this item is our reading of the two.
  { id: 'buried', sources: ['prosecution-2024', 'doctors-2026'] },
  // Pick up all waste and carry it out (Public Prosecution rule 3). Metal and
  // broken gear named because people who know the area put "pieces of metal
  // or parts of equipment like tents" 2nd in what they see left at camps
  // (README, section 1).
  { id: 'gear', sources: ['prosecution-2024'] },
  // Drive out on existing tracks, not over plants or reptile burrows (EAD).
  { id: 'tracks', sources: ['ead-2022', 'ead-2023'] },
  // Look over the camp spot once more for rubbish and spilled food (Leave No Trace).
  // Team choice: walking it once, slowly, is our own way of doing that check.
  { id: 'walk', sources: ['lnt'] },
  // Team choice: the jugs go home to be refilled for the next trip. This is
  // the app's own idea (refill instead of small bottles), not from a source.
  { id: 'jugs', sources: [], teamChoice: true },
];

const ITEM_IDS = ITEMS.map((item) => item.id);

// The ticked item ids for this trip code. Saved data for another trip, or
// broken data, reads as nothing ticked.
export function readTicks(saved, code) {
  if (!code || !saved || typeof saved !== 'object' || saved.code !== code || !Array.isArray(saved.ticked)) return [];
  return ITEM_IDS.filter((id) => saved.ticked.includes(id));
}

// What to save after ticking (or unticking) one item.
export function withTick(saved, code, id, on) {
  const ticked = readTicks(saved, code).filter((x) => x !== id);
  if (on && ITEM_IDS.includes(id)) ticked.push(id);
  return { code, ticked: ITEM_IDS.filter((x) => ticked.includes(x)) };
}

export function loadTicks(keys, code) {
  return readTicks(keys.get(SAVED_KEY), code);
}

// Returns true if it was saved.
export function saveTick(keys, code, id, on) {
  return keys.set(SAVED_KEY, withTick(keys.get(SAVED_KEY), code, id, on));
}

export const allDone = (ticked) => ticked.length === ITEMS.length;
