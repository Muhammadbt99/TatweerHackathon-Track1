// DRAFT FOR REVIEW: the Bottle Avalanche's Arabic words, written by the
// team and not yet checked by a fluent speaker. Please review before the
// demo.
//
// Notes for the reviewer:
// - Same rules as the rest of the app (docs/arabic-glossary.md): عبوة for
//   the small bottle, جالون for the big jug, 0-9 digits, « » quotes, and a
//   no-break space ( ) between a number and its unit.
// - "Bottle Avalanche" is سيل العبوات (a flood of bottles). Is there a
//   better word?
// - Keys ending in .one/.two/.few/.many/.other are plural forms (1, 2,
//   3-10, 11-99, 100+). The .one and .two forms leave out {n}.
// - The arrow points left (←) in Arabic, because Arabic reads right to left.
// - "used again and again" is written as لإعادة التعبئة مرة بعد مرة (for
//   refilling again and again), so it fits after one, two or many jugs.

export default {
  // --- the screen ---
  'avalanche.title': 'سيل العبوات',
  'avalanche.lede': 'كم عبوة ماء بلاستيكية صغيرة ستشرب عائلتكم؟ شاهدوها تتكدّس.',
  'avalanche.show': 'هيا نرى',
  'avalanche.again': 'شاهدوا مرة أخرى',
  'avalanche.intro': 'اختاروا عدد الأشخاص والأيام، ثم اضغطوا «هيا نرى».',
  'avalanche.picture': 'عبوات ماء بلاستيكية صغيرة تتكدّس حتى تملأ الصورة، ثم تُزاح جانبًا وتنزل مكانها الجالونات الكبيرة التي تتسع للماء نفسه.',
  'avalanche.nothingSaved': 'لا يُحفظ أي شيء من هذه الشاشة.',

  // --- the numbers over the picture ---
  'avalanche.bottles.one': 'عبوة واحدة',
  'avalanche.bottles.two': 'عبوتان',
  'avalanche.bottles.few': '{n} عبوات',
  'avalanche.bottles.many': '{n} عبوة',
  'avalanche.bottles.other': '{n} عبوة',
  'avalanche.smallBottles.one': 'عبوة صغيرة واحدة',
  'avalanche.smallBottles.two': 'عبوتان صغيرتان',
  'avalanche.smallBottles.few': '{n} عبوات صغيرة',
  'avalanche.smallBottles.many': '{n} عبوة صغيرة',
  'avalanche.smallBottles.other': '{n} عبوة صغيرة',
  'avalanche.jugs.one': 'جالون واحد',
  'avalanche.jugs.two': 'جالونان',
  'avalanche.jugs.few': '{n} جالونات',
  'avalanche.jugs.many': '{n} جالونًا',
  'avalanche.jugs.other': '{n} جالون',
  'avalanche.bigJugs.one': 'جالون كبير واحد',
  'avalanche.bigJugs.two': 'جالونان كبيران',
  'avalanche.bigJugs.few': '{n} جالونات كبيرة',
  'avalanche.bigJugs.many': '{n} جالونًا كبيرًا',
  'avalanche.bigJugs.other': '{n} جالون كبير',
  'avalanche.equals': '= {jugs}',
  'avalanche.final': '{bottles} ← {jugs}، لإعادة التعبئة مرة بعد مرة.',
  'avalanche.bottleScale': 'كل عبوة في الصورة تمثّل {n} من العبوات.',
  'avalanche.jugScale': 'كل جالون في الصورة يمثّل {n} من الجالونات.',

  // --- how we worked it out ---
  'avalanche.working': '{people} × {days} × {perDay} لتر من ماء الشرب في اليوم ({cite}) = {litres} لتر. وهذا يملأ {bottles} سعة {ml} مل ({bottleCite})، أو {jugs} سعة {jugLitres} لتر ({jugCite})، مع التقريب إلى الأعلى.',
  'avalanche.drinkingOnly': 'ماء الشرب فقط، لأنه الماء الذي يشتريه الناس في عبوات صغيرة.',

  // --- our real results (src/features/avalanche/real-results.js) ---
  'avalanche.realTitle': 'نتائجنا الحقيقية',
  'avalanche.realLabel': 'في تجمّعنا',
  'avalanche.realChange': '{before} ← {after}',

  // --- رمز الاستجابة السريعة تحت اللوحة ---
  'avalanche.qrLabel': 'رمز يفتح سيل العبوات',
  'avalanche.qrHint': 'امسح الرمز لتجربته على هاتفك.',
};
