// DRAFT FOR REVIEW: the trip history's Arabic words, written by the team and
// not yet checked by a fluent speaker. Please review before release.
//
// Notes for the reviewer:
// - "Trip" is رحلة and "goal" is الهدف, as in docs/arabic-glossary.md.
//   The small bottle stays عبوة and "per person per day" لكل شخص في اليوم.
// - Keys ending in .one/.two/.few/.many/.other are plural forms (1, 2,
//   3-10, 11-99, 100+). Same keys as strings.en.js.

export default {
  // --- the screen ---
  'history.menu': 'رحلاتكم',
  'history.title': 'رحلاتكم',
  'history.finished.one': 'رحلة منتهية',
  'history.finished.two': 'رحلتان منتهيتان',
  'history.finished.few': 'رحلات منتهية',
  'history.finished.many': 'رحلة منتهية',
  'history.finished.other': 'رحلة منتهية',
  'history.empty': 'لا توجد رحلات بعد. خططوا لرحلة وعدّوا عبواتكم، وستظهر هنا.',
  'history.plan': 'خططوا لرحلة',
  'history.noneFinished': 'رحلتكم لم تنتهِ بعد. ستظهر نتيجتها هنا عندما تنتهي.',
  'history.one': 'رحلتكم الأولى هنا. عودوا بعد رحلتكم القادمة لتروا كيف يتغيّر العدد.',
  'history.example': 'بيانات مثال: هذه الرحلة غير حقيقية.',
  'history.privacy': 'تبقى رحلاتكم على هذا الهاتف. هذه الصفحة تقرؤها فقط.',

  // --- the picture ---
  'history.chartTitle': 'عبوات الماء الصغيرة لكل شخص في اليوم',
  'history.chartHint': 'الأقصر أفضل. كل شريط رحلة واحدة، والأقدم في الأعلى.',
  'history.before': 'قبل Refill Camp',
  'history.trip': 'الرحلة {n}',

  // --- each trip ---
  'history.listTitle': 'كل رحلة',
  'history.inProgress': 'جارية الآن',
  'history.unfinished': 'لم تنتهِ',
  'history.notRecorded': 'لم يُسجَّل',
  'history.size': 'الأشخاص والأيام',
  'history.perPersonDay': 'لكل شخص في اليوم',
  'history.change': 'مقارنة بالرحلة السابقة',
  'history.fewer': 'أقل بنسبة {n}%',
  'history.more': 'أكثر بنسبة {n}%',
  'history.same': 'العدد نفسه',
  'history.goalHeld': 'حققتم الهدف: أقل بنسبة 50% على الأقل',
  'history.goalNotYet': 'لم يتحقق هدف «أقل بنسبة 50%»',
  'history.compareHint': 'نقارن كل رحلة بالرحلة السابقة التي أخبرتمونا عنها عند بدايتها.',

  // --- on the Result tab ---
  'history.widget.one': 'رحلة واحدة منتهية مع Refill Camp حتى الآن.',
  'history.widget.two': 'رحلتان منتهيتان مع Refill Camp حتى الآن.',
  'history.widget.few': '{n} رحلات منتهية مع Refill Camp حتى الآن.',
  'history.widget.many': '{n} رحلة منتهية مع Refill Camp حتى الآن.',
  'history.widget.other': '{n} رحلة منتهية مع Refill Camp حتى الآن.',
  'history.seeAll': 'شاهدوا كل رحلاتكم',
};
