// THE FEATURE LIST: the only shared file a feature changes.
//
// To add your feature:
// 1. Copy the folder src/features/example/ to src/features/<your-id>/ and
//    change it (it shows every way a feature can plug in).
// 2. In THIS file, remove the "//" from your two lines below. Nothing else.
// 3. Run: npm run precache   (adds your files to the offline list in sw.js)
// 4. Run: npm test
//
// Each feature has its own slot, with a line between slots, so six people
// can do step 2 at the same time and git can merge it without a fight.
// Rules for a feature (the tests check them):
// - Its id is its folder name, and all its words start with "<id>.".
// - Its index.js must not touch the page when it is imported (only inside
//   its render/onTripFinished functions), so the Node tests can load it.
// - It only adds things; it never edits core files.

// --- 1. Share card image ---
import shareCard from './share-card/index.js';
// ---
// --- 2. Live weather plan ---
import weather from './weather/index.js';
// ---
// --- 3. Camp challenge with badges ---
import challenge from './challenge/index.js';
// ---
// --- 4. Full Arabic: built into the core in 1.3.0 (src/lang/ar.js, plus each
//        feature's strings.ar.js), so this slot is free for the next upgrade ---
// ---
// --- 5. Refill map ---
// import refillMap from './refill-map/index.js';
// ---
// --- 6. Tap-to-count photo (replaces the on-device AI counter we tested
//        and dropped; see "Tools used" in the README) ---
// import tapCount from './tap-count/index.js';
// ---

export const FEATURES = [
  shareCard,
  // ---
  weather,
  // ---
  challenge,
  // ---
  // refillMap,
  // ---
  // tapCount,
];
