// OUR REAL RESULTS: the bottles reported from our two real gatherings, shown under
// the Bottle Avalanche as "At our gathering: 120 bottles → 8 bottles".
//
// While this is null, nothing is shown. To show your results, replace null
// with an object like this one (whole numbers only):
//
//   export const REAL_RESULTS = {
//     label: { en: 'At our gathering', ar: 'في تجمّعنا' }, // or leave label out
//     bottlesBefore: 120, // small bottles before Refill Camp
//     bottlesAfter: 8,    // small bottles with the big jugs
//   };
//
// Then run "npm test". If a number is missing or not a whole number, the
// line is left out (the tests check this), so a typo can never show
// "undefined bottles" to the judges.

// Two gatherings of about 12 people each (docs/testing.md): one without the
// app, one with the app and the big jugs.
export const REAL_RESULTS = {
  label: { en: 'Two gatherings of about 12 people, without and with Refill Camp', ar: 'تجمّعان في كل منهما نحو 12 شخصًا، بدون Refill\u00A0Camp ومعه' },
  bottlesBefore: 19,
  bottlesAfter: 4,
};
