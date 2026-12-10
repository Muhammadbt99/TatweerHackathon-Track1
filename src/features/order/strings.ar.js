// DRAFT FOR REVIEW: the order check's Arabic words, written by the team and
// not yet checked by a fluent speaker. Please review before release.
//
// Notes for the reviewer:
// - Modern Standard Arabic, Western digits (0-9), words from
//   docs/arabic-glossary.md (جالون for the big jug, عبوة for the small bottle).
// - A no-break space (\u00A0) joins each number to its unit (لتر، مل).
// - Keys ending in .one/.two/.few/.many/.other are plural forms (1, 2, 3-10,
//   11-99, 100+). The .one and .two forms leave out {n} on purpose.
// - Same keys as strings.en.js. A missing key shows the English words.

export default {
  // --- the screen ---
  'order.title': 'التحقق من طلب الماء',
  'order.lede': 'للمتاجر والرحلات الجماعية: هل يكفي الماء للرحلة؟',
  'order.savesNothing': 'لا يُحفظ ولا يُرسَل أي شيء من هذه الشاشة.',
  'order.mode': 'لمن الطلب؟',
  'order.modeShop': 'عائلة (حتى 30 شخصًا)',
  'order.modeGroup': 'رحلة جماعية (حتى 200 شخص)',
  'order.groupHint': 'أكثر من 30 شخصًا؟ اختاروا «رحلة جماعية».',
  'order.buyingTitle': 'ماذا يشترون؟',
  'order.jugs': 'جالونات كبيرة ({n}\u00A0لتر)',
  'order.smallBottles': 'عبوات صغيرة ({n}\u00A0مل)',
  'order.mediumBottles': 'عبوات {n}\u00A0لتر (إن وُجدت)',
  'order.adjustHint': 'أزيلوا العلامة عمّا لا تحتاجه الرحلة.',

  // --- the answer ---
  'order.fixNumbers': 'تحقّقوا من الأرقام في الأسفل.',
  'order.short': 'الماء غير كافٍ',
  'order.shortBy': 'ينقص نحو {n}\u00A0لتر.',
  'order.addJugs.one': 'أضيفوا جالونًا كبيرًا واحدًا.',
  'order.addJugs.two': 'أضيفوا جالونين كبيرين.',
  'order.addJugs.few': 'أضيفوا {n} جالونات كبيرة.',
  'order.addJugs.many': 'أضيفوا {n} جالونًا كبيرًا.',
  'order.addJugs.other': 'أضيفوا {n} جالون كبير.',
  'order.enough': 'الماء كافٍ',
  'order.spare': 'يزيد نحو {n}\u00A0لتر.',
  'order.spareJugs': 'يزيد نحو {n}\u00A0لتر، ولا بأس بذلك: الخطة تقرّب إلى جالونات كاملة.',
  'order.extra': 'أكثر من الحاجة',
  'order.extraBy': 'يزيد نحو {n}\u00A0لتر.',
  'order.spareSmall.one': 'أي عبوة صغيرة واحدة قد تعود إلى البيت أو تُرمى.',
  'order.spareSmall.two': 'أي عبوتان صغيرتان قد تعودان إلى البيت أو تُرميان.',
  'order.spareSmall.few': 'أي {n} عبوات صغيرة قد تعود إلى البيت أو تُرمى.',
  'order.spareSmall.many': 'أي {n} عبوة صغيرة قد تعود إلى البيت أو تُرمى.',
  'order.spareSmall.other': 'أي {n} عبوة صغيرة قد تعود إلى البيت أو تُرمى.',
  'order.extraKeep': 'الماء غير المفتوح يمكن حفظه للرحلة القادمة.',
  'order.compare': 'يشترون {bought}\u00A0لتر. تحتاج الرحلة إلى {needed}\u00A0لتر على الأقل.',
  'order.includes': 'يشمل مجموع الرحلة: {list}.',
  'order.partDrinking': 'الشرب والطعام',
  'order.partCooking': 'الطبخ',
  'order.partWashing': 'الغسل والوضوء',
  'order.partReserve': 'احتياطي الانسكاب {pct}%',
  'order.swap.one': 'الماء نفسه في جالونات كبيرة بدل العبوات الصغيرة: عبوة صغيرة واحدة أقل.',
  'order.swap.two': 'الماء نفسه في جالونات كبيرة بدل العبوات الصغيرة: عبوتان صغيرتان أقل.',
  'order.swap.few': 'الماء نفسه في جالونات كبيرة بدل العبوات الصغيرة: {n} عبوات صغيرة أقل.',
  'order.swap.many': 'الماء نفسه في جالونات كبيرة بدل العبوات الصغيرة: {n} عبوة صغيرة أقل.',
  'order.swap.other': 'الماء نفسه في جالونات كبيرة بدل العبوات الصغيرة: {n} عبوة صغيرة أقل.',
  'order.swapJugs': 'ماء الشرب فقط. عدد الجالونات الكبيرة التي تتسع له: {n}.',
  'order.noSmall': 'لا توجد عبوات صغيرة في هذا الطلب.',
  'order.rule': '«كافٍ» يعني مجموع الرحلة على الأقل ({needed}\u00A0لتر)، وليس أكثر مما تتسع له الجالونات الكبيرة في الخطة ({cap}\u00A0لتر). الخطة تقرّب إلى جالونات كاملة، لذلك شراء جالونات الخطة كافٍ دائمًا.',
  'order.rounding': 'نقرّب النقص إلى الأعلى والزيادة إلى الأدنى، لأقرب 0.1\u00A0لتر. ونقرّب الجالونات المطلوب إضافتها إلى الأعلى.',

  // --- the printed group plan ---
  'order.print': 'طباعة خطة المجموعة',
  'order.printTitle': 'خطة الماء لرحلتنا الجماعية',
  'order.printTrip': '{people}، {days}. الطقس: {weather}.',
  'order.printJugs.one': 'أحضروا جالونًا كبيرًا واحدًا على الأقل',
  'order.printJugs.two': 'أحضروا جالونين كبيرين على الأقل',
  'order.printJugs.few': 'أحضروا {n} جالونات كبيرة على الأقل',
  'order.printJugs.many': 'أحضروا {n} جالونًا كبيرًا على الأقل',
  'order.printJugs.other': 'أحضروا {n} جالون كبير على الأقل',
  'order.printLitres': '{n}\u00A0لتر من الماء في المجموع',
  'order.printBuying': 'طلبنا: جالونات كبيرة: {jugs}، عبوات صغيرة ({smallSize}\u00A0مل): {small}، عبوات {mediumSize}\u00A0لتر: {medium}.',
  'order.printAnswer': 'نتيجة التحقق: {headline}. {lines}',
  'order.sources': 'المصادر: {list}. تاريخ التحقق: {date}.',
  'order.sourcesJoin': '؛ ',
  'order.madeWith': 'أُعدّت باستخدام Refill Camp.',
};
