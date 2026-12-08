// DRAFT FOR REVIEW: the share card's Arabic words, written by the team and
// not yet checked by a fluent speaker. Please review before release.
//
// Notes for the reviewer:
// - Modern Standard Arabic, with Western digits (0-9), like most UAE apps.
// - "Refill Camp" and "TechNebula" stay in Latin letters on purpose: they
//   are names. Change this if the team picks an Arabic name.
// - Keys ending in .one/.two/.few/.many/.other are plural forms. Arabic
//   uses all five (1, 2, 3-10, 11-99, 100+). The .one and .two forms may
//   leave out {n}, because Arabic says "one day" and "two days" in words.
// - Same keys as strings.en.js. A missing key shows the English words.

export default {
  // --- the box on the Results screen ---
  'share-card.title': 'شاركوا نتيجتكم في صورة',
  'share-card.intro': 'اصنعوا صورة لنتيجتكم لحالة واتساب أو منشور على إنستغرام. لا تحتوي الصورة على أي أسماء.',
  'share-card.showCode': 'إظهار رمز رحلتنا',
  'share-card.showCodeHint': 'اتركوا هذا الخيار دون علامة إلا إذا أردتم أن يرى الآخرون رمز رحلتكم.',
  'share-card.make': 'إنشاء صورة للمشاركة',
  'share-card.making': 'جارٍ رسم الصورة...',
  'share-card.ready': 'صورتكم جاهزة. يمكنكم مشاركتها أو حفظها أو نسخها.',
  'share-card.share': 'مشاركة الصورة',
  'share-card.save': 'حفظ الصورة',
  'share-card.copy': 'نسخ الصورة',
  'share-card.shared': 'تمت المشاركة. شكرًا لأنكم تنشرون الفكرة!',
  'share-card.copied': 'تم نسخ الصورة. الصقوها في محادثة أو منشور.',
  'share-card.shareFailed': 'لم يسمح هذا الهاتف بمشاركة الصورة. استخدموا «حفظ الصورة» بدلًا من ذلك.',
  'share-card.copyFailed': 'لم يسمح هذا الهاتف بنسخ الصورة. استخدموا «حفظ الصورة» بدلًا من ذلك.',
  'share-card.drawFailed': 'عذرًا، تعذّر على هذا الهاتف رسم الصورة.',
  'share-card.previewAlt': 'صورتكم. مكتوب فيها: {text}',
  'share-card.demoNote': 'وضع المثال: تظهر على الصورة كلمة «مثال» بخط كبير، لأنها ليست رحلة حقيقية.',
  'share-card.shareTitle': 'نتيجتنا مع Refill Camp',

  // --- the words drawn ON the picture ---
  'share-card.brand': 'Refill Camp',
  'share-card.eyebrow': 'رحلة تخييمنا في الصحراء',
  'share-card.pct': '{n}%',
  'share-card.fewerWords': 'زجاجات مياه بلاستيكية أقل',
  'share-card.vsLast': 'لكل شخص في اليوم، مقارنةً برحلة تخييمنا السابقة',
  'share-card.goalReached': 'حققنا الهدف: أقل بنسبة {pct}% على الأقل',
  'share-card.kept.one': 'زجاجة واحدة أبعدناها عن الصحراء',
  'share-card.kept.two': 'زجاجتان أبعدناهما عن الصحراء',
  'share-card.kept.few': '{n} زجاجات أبعدناها عن الصحراء',
  'share-card.kept.many': '{n} زجاجة أبعدناها عن الصحراء',
  'share-card.kept.other': '{n} زجاجة أبعدناها عن الصحراء',
  'share-card.keptWords.one': 'زجاجة أبعدناها عن الصحراء',
  'share-card.keptWords.two': 'زجاجتان أبعدناهما عن الصحراء',
  'share-card.keptWords.few': 'زجاجات أبعدناها عن الصحراء',
  'share-card.keptWords.many': 'زجاجة أبعدناها عن الصحراء',
  'share-card.keptWords.other': 'زجاجة أبعدناها عن الصحراء',
  'share-card.fewerDetail': 'زجاجات مياه بلاستيكية أقل بنسبة {n}% لكل شخص في اليوم، مقارنةً برحلة تخييمنا السابقة.',
  'share-card.nextGoal': 'في رحلتنا القادمة، هدفنا أقل بنسبة {pct}%.',
  'share-card.bottlesWords.zero': 'زجاجة مياه بلاستيكية في هذه الرحلة',
  'share-card.bottlesWords.one': 'زجاجة مياه بلاستيكية في هذه الرحلة',
  'share-card.bottlesWords.two': 'زجاجتا مياه بلاستيكيتان في هذه الرحلة',
  'share-card.bottlesWords.few': 'زجاجات مياه بلاستيكية في هذه الرحلة',
  'share-card.bottlesWords.many': 'زجاجة مياه بلاستيكية في هذه الرحلة',
  'share-card.bottlesWords.other': 'زجاجة مياه بلاستيكية في هذه الرحلة',
  'share-card.same': 'العدد نفسه تقريبًا لكل شخص في اليوم كما في رحلة تخييمنا السابقة.',
  'share-card.more': 'أي أكثر بنسبة {n}% لكل شخص في اليوم من رحلة تخييمنا السابقة.',
  'share-card.moreKind': 'كان العدّ خطوتنا الأولى. في الرحلة القادمة: تعبئة أكثر وزجاجات أقل.',
  'share-card.perPersonDay': 'أي {n} لكل شخص في اليوم.',
  'share-card.thisTrip': 'خططنا لمياهنا بعبوات كبيرة قابلة لإعادة التعبئة، وعددنا زجاجاتنا.',
  'share-card.zeroAgain': 'وصفر أيضًا في رحلة تخييمنا السابقة!',
  'share-card.zeroBeforeMore': 'لم تكن في رحلة تخييمنا السابقة أي زجاجة، لذلك هدفنا في الرحلة القادمة صفر من جديد.',
  'share-card.people.one': 'شخص واحد',
  'share-card.people.two': 'شخصان',
  'share-card.people.few': '{n} أشخاص',
  'share-card.people.many': '{n} شخصًا',
  'share-card.people.other': '{n} شخص',
  'share-card.days.one': 'يوم واحد',
  'share-card.days.two': 'يومان',
  'share-card.days.few': '{n} أيام',
  'share-card.days.many': '{n} يومًا',
  'share-card.days.other': '{n} يوم',
  'share-card.size': 'الرحلة: {people}، {days}',
  'share-card.code': 'رمز الرحلة: {code}',
  'share-card.footer': 'Refill Camp، مشروع لفريق TechNebula في هاكاثون تطوير',
  'share-card.watermark': 'مثال',
};
