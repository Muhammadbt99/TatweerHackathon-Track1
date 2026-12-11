// One word for each idea, everywhere (docs/arabic-glossary.md). These are
// words a helper once used instead of the chosen one. Used by
// arabic.test.js (the app) and demo.test.js (the demo page's captions).
export const NOT_OUR_WORDS = [
  [/زجاج(ة|ات)/, 'a small bottle is عبوة (not زجاجة)'],
  [/عبوات? كبيرة/, 'the big jug is جالون (not عبوة كبيرة)'],
  [/ادّ?عاء/, 'our claim is الفرضية (not ادعاء)'],
  [/سلة النفايات|نفاياتكم/, 'the family\'s rubbish is القمامة'],
  [/(^|\s)اعدّوا/, 'count is عُدّوا (اعدّوا means "get ready")'],
  [/"/, 'quotes in Arabic are « »'],
];

// A number and its unit must not end up on two lines ("6.4" at the end of
// one line, "لتر" on the next): a no-break space ( ) joins them.
export const LOOSE_UNIT = /(\d|\})[ \t](لتر|لترات|درهم|مل|درجة|كم|°م)(?=[\s.,،)]|$)/;
