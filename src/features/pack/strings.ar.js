// DRAFT FOR REVIEW: the packing list's Arabic words, written by the team and
// not yet checked by a fluent speaker. Please review before release.
//
// Notes for the reviewer:
// - Words from docs/arabic-glossary.md: جالون for the big jug, عبوة for the
//   small bottle, القمامة for the family's rubbish, احتياطي الانسكاب.
// - "Packing list" is قائمة الأغراض. "Steel cups" is أكواب معدنية.
// - A no-break space ( ) joins each number to its unit (لتر).
// - Counts use the "label: number" form, so no plural forms are needed.
// - Trip codes (RC-4F7K) come in through {code} and stay as typed.
// - Same keys as strings.en.js.

export default {
  // --- the screen ---
  'pack.menu': 'قائمة الأغراض',
  'pack.title': 'قائمة الأغراض',
  'pack.back': 'رجوع',
  'pack.lede': 'ضعوا علامة على كل شيء عندما يصبح في السيارة. الأرقام من خطة الماء.',
  'pack.count': 'جاهز {packed} من {total}',
  'pack.print': 'طباعة القائمة',

  // --- the things to pack ---
  'pack.item.jugs': 'جالونات كبيرة مملوءة (سعة كل منها {litres} لتر): {n}',
  'pack.hint.jugs': '{total} لتر من الماء في المجموع، من خطتكم.',
  'pack.item.pump': 'مضخة الجالون',
  'pack.hint.pump': 'حتى لا يضطر أحد إلى إمالة جالون ثقيل.',
  'pack.item.cups': 'أكواب معدنية: {n}',
  'pack.hint.cups': 'كوب لكل شخص في الرحلة.',
  'pack.item.handle': 'مقبض حمل الجالون',
  'pack.item.bags': 'أكياس للقمامة، لتعيدوا كل القمامة معكم إلى البيت',
  'pack.item.bagsN': 'أكياس القمامة: {n}',
  'pack.hint.bags': 'كيس لكل يوم، وكيس احتياطي.',
  'pack.item.shade': 'غطاء أو ظل للجالونات، بعيدًا عن الشمس وعن السيارات المتوقفة.',
  'pack.reminder': 'العبوات الصغيرة ليست ممنوعة. الخطة حدّ أدنى مع {pct}% احتياطي الانسكاب: أحضروا المزيد إن احتجتم.',

  // --- bag in, bag out ---
  'pack.promise.title': 'وعدنا: كل كيس يعود معنا إلى البيت',
  'pack.promise.button': 'نعد بذلك',
  'pack.promise.done': 'تم الوعد. كل كيس يعود إلى البيت.',
  'pack.src.bags.label': 'أكياس القمامة للتعبئة',
  'pack.src.bags.value': 'كيس لكل يوم، مع {v} احتياطي',
  'pack.src.bags.note': 'قاعدة من الفريق. لم نجد رقمًا منشورًا.',

  // --- no trip yet ---
  'pack.emptyTitle': 'لا توجد رحلة بعد',
  'pack.empty': 'أعدّوا خطة الماء أولًا. قائمة الأغراض تستخدم أرقامها.',
  'pack.emptyButton': 'الذهاب إلى الخطة',

  // --- the Camp tab and the Plan tab ---
  'pack.campLink': 'قائمة الأغراض: جاهز {packed} من {total}',
  'pack.planLink': 'فتح قائمة الأغراض لهذه الرحلة',

  // --- the printed list ---
  'pack.printTitle': 'قائمة الأغراض للرحلة {code}',
  'pack.madeWith': 'أُعدّت باستخدام Refill Camp.',

  // --- أشياؤكم ---
  'pack.own.label': 'أضيفوا أشياءكم',
  'pack.own.placeholder': 'مثلًا: سجادة صلاة',
  'pack.own.add': 'إضافة',
  'pack.own.hint': 'تبقى أشياؤكم على هذا الهاتف لكل رحلة.',
  'pack.own.added': 'أُضيف: {item}',
  'pack.own.removed': 'حُذف: {item}',
  'pack.own.remove': 'حذف {item}',
  'pack.own.empty': 'اكتبوا شيئًا لإضافته أولًا.',
  'pack.own.twice': 'هذا موجود في القائمة.',
  'pack.own.full': 'القائمة ممتلئة ({n} من أشيائكم). احذفوا واحدًا لإضافة غيره.',
};
