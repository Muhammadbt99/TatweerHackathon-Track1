// DRAFT FOR REVIEW: the camp challenge's Arabic words, written as a first
// draft in Modern Standard Arabic. A fluent speaker must check them before
// the final submission. Same keys and {placeholders} as strings.en.js, with
// Western digits (0-9).
//
// Words chosen (change them everywhere together if the reviewer prefers others):
//   badge = شارة (شارات)   big jug = جالون (جالونات)   small bottle = عبوة (عبوات)
// Plural forms: Arabic has "one", "two", "few" (3-10) and "many" (11-99);
// plural() in src/strings.js picks the right one.

export default {
  // The "My badges" screen
  'challenge.title': 'شاراتي',
  'challenge.intro': 'اربحوا الشارات بوضع خطة الماء، والعدّ أثناء الرحلة، ثم إكمالها. يمكن للأطفال أن يكونوا عدّادي العائلة!',
  'challenge.rule': 'الشارات مكافأة على العدّ، واستخدام الجالونات الكبيرة، وإكمال الرحلة. ولا تعتمد أبدًا على عدد العبوات التي استخدمتموها، لذا عُدّوا كل عبوة بصدق.',
  'challenge.demoNote': 'شارات للعرض فقط. في وضع المثال لا يُحفظ أي شيء.',
  'challenge.thisTrip': 'هذه الرحلة ({code}): {n} من {total} شارات',
  'challenge.allTrips': 'كل رحلاتكم معًا: {n} من {total} شارات',
  'challenge.noTrip': 'ابدؤوا رحلة لتبدؤوا بجمع الشارات.',
  'challenge.planLink': 'ضعوا خطة الماء',
  'challenge.gridTitle': 'كل الشارات',
  'challenge.earned': 'حصلتم عليها',
  'challenge.earnedOn.one': 'حصلتم عليها في رحلة واحدة',
  'challenge.earnedOn.two': 'حصلتم عليها في رحلتين',
  'challenge.earnedOn.few': 'حصلتم عليها في {n} رحلات',
  'challenge.earnedOn.many': 'حصلتم عليها في {n} رحلة',
  'challenge.earnedOn.other': 'حصلتم عليها في {n} رحلة',
  'challenge.locked': 'ليس بعد',
  'challenge.howLabel': 'كيف تحصلون عليها:',
  'challenge.camelFact': 'لماذا الجِمال؟ لأن النفايات البلاستيكية تؤذيها. منذ 2008، فحص مختبر بيطري في دبي أكثر من 30,000 جمل من المنطقة. وعند فحص 300 منها بعد نفوقها، وجد في معدتها كتلًا كبيرة من النفايات، معظمها أكياس بلاستيكية وحبال (إريكسن وزملاؤه، 2021).',
  'challenge.camelSource': 'المصدر: انظروا شاشة المصادر',

  // The box on the "On the trip" screen
  'challenge.tripTitle': 'تحدي المخيم',
  'challenge.progress': '{n} من {total} شارات',
  'challenge.next': 'الشارة التالية: {name}',
  'challenge.allDone': 'حصلتم على كل الشارات في هذه الرحلة. أحسنتم!',
  'challenge.newOne': 'شارة جديدة: {name}!',
  'challenge.newMany': 'شارات جديدة: {names}!',
  'challenge.seeAll': 'شاهدوا كل شاراتي',
  'challenge.progressFills': 'التعبئات حتى الآن: {have} من {need}',
  'challenge.progressDays': 'الأيام التي عددتم فيها: {have} من {need}',
  'challenge.progressSteps': 'الخطوات المكتملة: {have} من {need}',

  // The box on the Results screen
  'challenge.resultsTitle': 'شارات هذه الرحلة',
  'challenge.newTag': 'جديدة',
  'challenge.thanks': 'شكرًا لكم على العدّ. الأرقام الصادقة، كبيرة كانت أو صغيرة، هي ما يجعل التجربة مفيدة.',

  // The ten badges
  'challenge.badge.planner.name': 'المخطِّط',
  'challenge.badge.planner.what': 'وضعتم خطة الماء بالجالونات الكبيرة.',
  'challenge.badge.planner.how': 'ضعوا خطة الماء في شاشة الخطة.',
  'challenge.badge.honest.name': 'العدّ الصادق',
  'challenge.badge.honest.what': 'أجبتم عن أسئلة رحلتكم السابقة، وذكرتم مدى تأكدكم.',
  'challenge.badge.honest.how': 'أجيبوا عن أسئلة رحلتكم السابقة. التخمين التقريبي مقبول، ما دمتم تقولون إنه تخمين.',
  'challenge.badge.jug-crew.name': 'فريق الجالون',
  'challenge.badge.jug-crew.what': 'بدأتم رحلتكم بجالونات ماء كبيرة.',
  'challenge.badge.jug-crew.how': 'عند بدء رحلتكم، افتحوا شاشة «أثناء الرحلة».',
  'challenge.badge.first-pour.name': 'أول تعبئة',
  'challenge.badge.first-pour.what': 'عددتم أول تعبئة من جالون كبير.',
  'challenge.badge.first-pour.how': 'املؤوا كوبًا أو قارورة من جالون كبير، ثم اضغطوا + على عدّاد الجالون.',
  'challenge.badge.day-counter.name': 'عدّاد اليوم',
  'challenge.badge.day-counter.what': 'عددتم في يوم من أيام رحلتكم.',
  'challenge.badge.day-counter.how': 'اضغطوا + على أحد العدّادات أثناء رحلتكم. كل عبوة ماء صغيرة وكل تعبئة من الجالون تُحسب.',
  'challenge.badge.refill-regular.name': 'المعبّئ الدائم',
  'challenge.badge.refill-regular.what': 'عددتم {n} تعبئات من الجالونات الكبيرة.',
  'challenge.badge.refill-regular.how': 'عُدّوا {n} تعبئات من الجالونات الكبيرة.',
  'challenge.badge.every-day.name': 'عدّاد كل يوم',
  'challenge.badge.every-day.what': 'عددتم في كل يوم من أيام رحلتكم.',
  'challenge.badge.every-day.how': 'اضغطوا + على أحد العدّادات في كل يوم من أيام رحلتكم، من أول يوم إلى آخر يوم.',
  'challenge.badge.bin-check.name': 'فحص القمامة',
  'challenge.badge.bin-check.what': 'عددتم عبوات الماء الفارغة في قمامتكم في النهاية.',
  'challenge.badge.bin-check.how': 'في النهاية، عُدّوا عبوات الماء الصغيرة الفارغة في قمامتكم واكتبوا العدد في شاشة «بعد الرحلة». أي عدد يمنحكم هذه الشارة، حتى لو كان كبيرًا.',
  'challenge.badge.trip-complete.name': 'رحلة مكتملة',
  'challenge.badge.trip-complete.what': 'أجبتم عن أسئلة ما بعد الرحلة.',
  'challenge.badge.trip-complete.how': 'أجيبوا عن الأسئلة في شاشة «بعد الرحلة».',
  'challenge.badge.camel-friend.name': 'صديق الجِمال',
  'challenge.badge.camel-friend.what': 'أكملتم كل خطوات رحلة كاملة.',
  'challenge.badge.camel-friend.how': 'أكملوا كل خطوات رحلة واحدة: الخطة، وأسئلة الرحلة السابقة، والعدّ أثناء الرحلة، وفحص القمامة، وأسئلة ما بعد الرحلة.',

  // Rows on the Sources screen
  'challenge.srcCamelLabel': 'جِمال وُجدت في معدتها كتل من النفايات (شارة صديق الجِمال)',
  'challenge.srcCamelValue': '{v} جمل، من بين أكثر من 30,000 جمل فُحصت منذ 2008',
  'challenge.srcCamelNote': 'فحصها المختبر المركزي للأبحاث البيطرية في دبي بعد نفوقها (وبعضها هياكل عظمية وُجدت في الصحراء). كانت الكتل في معظمها أكياسًا بلاستيكية وحبالًا. ولا يذكر البحث العبوات، لذلك لا نقول أبدًا إن العبوات هي السبب.',
  'challenge.srcFillsLabel': 'عدد التعبئات لشارة المعبّئ الدائم',
  'challenge.srcFillsValue': '{v} تعبئات من جالون كبير',
  'challenge.srcFillsNote': 'اختيارنا نحن، حتى يمكن الحصول على الشارة في رحلة قصيرة. وليس رقمًا صحيًا.',
};
