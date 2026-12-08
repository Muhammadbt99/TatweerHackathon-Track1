// Arabic words for the core app. EMPTY FOR NOW.
//
// How to add Arabic:
// 1. Copy a line from src/lang/en.js, keep the key and the {placeholders},
//    and translate only the text, e.g.
//      'plan.title': 'خطط لمياهك',
// 2. Any key you have not done yet shows the English text, so you can
//    translate a bit at a time.
// 3. As soon as this list has at least one word, the language switch
//    appears in the menu. Test it any time with ?lang=ar in the address.
//
// The page already turns right-to-left for Arabic (see LANGUAGES in
// src/strings.js), and the CSS uses "start/end" instead of "left/right",
// so the layout flips by itself.

export default {
  // --- Screens helper: words for the new questions and the redesigned
  // Last trip, On the trip, After and Sources screens.
  // DRAFT FOR REVIEW by a fluent speaker (Modern Standard Arabic, UAE usage,
  // digits 0-9). "Claim" = our testable claim (at least 50% fewer bottles).
  'common.optional': 'اختياري',
  'common.extraInfo': 'معلومة إضافية، لا تُحسب ضمن ادعاء الخفض بنسبة 50%: فالتطبيق يستبدل عبوات الماء بجالونات الماء.',
  'before.tripTitle': 'رحلتكم السابقة',
  'before.bottlesTitle': 'عبوات الماء',
  'before.campRegion': 'أين تخيّمون عادةً؟',
  'before.otherTitle': 'مشروبات أخرى',
  'before.otherDrinks': 'عبوات وعلب العصير أو المشروبات الغازية التي رميتموها في المرة السابقة',
  'region.liwa': 'ليوا / تل مرعب',
  'region.dhafra': 'مكان آخر في منطقة الظفرة',
  'region.other-emirate': 'إمارة أخرى',
  'region.none': 'لا نخيّم عادةً',
  'trip.addOne': 'أضف واحدة',
  'trip.undo': 'تراجع',
  'trip.bottleUnit': 'فُتحت حتى الآن',
  'trip.jugUnit': 'تعبئة حتى الآن',
  'trip.today': 'اليوم: {n}',
  'after.lede': 'قائمة قصيرة، ومعظمها مُعبّأ مسبقًا من خطتكم.',
  'after.step.count': 'عُدّوا عبوات الماء الفارغة',
  'after.step.who': 'تأكدوا من عدد الحاضرين ومدة الرحلة',
  'after.step.jugs': 'الجالونات الكبيرة',
  'after.step.feedback': 'أخبرونا برأيكم',
  'after.stepDone': '(تم)',
  'after.otherDrinks': 'عبوات وعلب العصير أو المشروبات الغازية في القمامة',
  'share.campRegion': 'أين تخيّمون عادةً؟ {answer}',
  'share.otherDrinks': 'عبوات وعلب العصير أو المشروبات الغازية (معلومة إضافية، خارج الادعاء): الرحلة السابقة {before}، هذه الرحلة {now}',
  'sources.group.water': 'كمية الماء',
  'sources.group.sizes': 'حجم الجالون والعبوة',
  'sources.group.prices': 'الأسعار',
  'sources.group.claim': 'ادعاؤنا',
  'sources.group.other': 'أرقام أخرى',
  'sources.group.features': 'أرقام من الميزات الإضافية',
};
