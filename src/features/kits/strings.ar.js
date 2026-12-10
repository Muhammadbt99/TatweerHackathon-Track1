// DRAFT FOR REVIEW: the kit library's Arabic words, written by the team and
// not yet checked by a fluent speaker. Please review before release.
//
// Notes for the reviewer:
// - "Kit" is عُدّة (plural عُدد). The jug stays جالون and the small bottle
//   عبوة, as in docs/arabic-glossary.md. "Deposit" is تأمين.
// - "QR code" is رمز الاستجابة السريعة (the app's Arabic words may not
//   contain Latin letters, so not "رمز QR").
// - Kit codes (K-01) and family codes come in through {code} and {family},
//   so they stay exactly as typed.
// - Keys ending in .one/.two/.few/.many/.other are plural forms (1, 2,
//   3-10, 11-99, 100+). Same keys as strings.en.js.

export default {
  // --- the screen ---
  'kits.menu': 'إعارة العُدد',
  'kits.title': 'إعارة العُدد',
  'kits.none': 'لم نُعِر أي عُدّة بعد. أعيروا واحدة، وستعدّ هذه الصفحة كم منها يعود.',
  'kits.noneBack.one': 'عُدّة واحدة معارة الآن. لم تنتهِ أي إعارة بعد.',
  'kits.noneBack.two': 'عُدّتان معارتان الآن. لم تنتهِ أي إعارة بعد.',
  'kits.noneBack.few': '{n} عُدد معارة الآن. لم تنتهِ أي إعارة بعد.',
  'kits.noneBack.many': 'العُدد المعارة الآن: {n}. لم تنتهِ أي إعارة بعد.',
  'kits.noneBack.other': 'العُدد المعارة الآن: {n}. لم تنتهِ أي إعارة بعد.',
  'kits.ofLends.one': 'من إعارة واحدة منتهية',
  'kits.ofLends.two': 'من إعارتين منتهيتين',
  'kits.ofLends.few': 'من {n} إعارات منتهية',
  'kits.ofLends.many': 'من {n} إعارة منتهية',
  'kits.ofLends.other': 'من {n} إعارة منتهية',
  'kits.cameBack': 'عادت فيها العُدّة',
  'kits.example': 'بيانات مثال: هذه العُدد والإعارات غير حقيقية.',
  'kits.factOut': 'معارة الآن',
  'kits.factHeld': 'تأمينات نحتفظ بها',
  'kits.factBroken': 'عادت معطّلة',
  'kits.factLost': 'مفقودة',
  'kits.meaning': '«عادت» تعني أن العُدّة رجعت إلينا، سليمة أو معطّلة. العُدّة التي ما زالت معارة لا تُحسب حتى تنتهي إعارتها.',
  'kits.listTitle': 'العُدد',
  'kits.empty': 'لا توجد عُدد بعد. أضيفوا أول عُدّة، ثم ألصقوا ملصق رمزها عليها.',
  'kits.add': 'إضافة عُدّة',
  'kits.added': 'تمت إضافة العُدّة {code}.',
  'kits.print': 'طباعة كل الملصقات',
  'kits.copy': 'نسخ كجدول',
  'kits.copied': 'تم نسخ الجدول. الصقوه في جدول بيانات.',
  'kits.privacy': 'نحفظ رموز العُدد ورموز العائلات والتواريخ فقط، على هذا الهاتف.',

  // --- a kit's status ---
  'kits.status.home': 'متاحة لدينا',
  'kits.status.out': 'معارة منذ {date}',
  'kits.status.broken': 'معطّلة',
  'kits.status.lost': 'مفقودة',

  // --- one kit (the sheet) ---
  'kits.kitTitle': 'العُدّة {code}',
  'kits.family': 'رمز العائلة',
  'kits.familyHint': 'رمز رحلة العائلة (مثل RC-4F7K) أو تسمية مثل «عائلة 3». لا تكتبوا اسمًا أو رقم هاتف أبدًا.',
  'kits.deposit': 'أخذنا التأمين ({aed})',
  'kits.lend': 'إعارة هذه العُدّة',
  'kits.lent': 'تمت إعارة العُدّة {code} إلى {family}.',
  'kits.err.empty': 'اكتبوا رمز العائلة.',
  'kits.err.long': 'اجعلوه قصيرًا: {n} حرفًا على الأكثر.',
  'kits.err.phone': 'يبدو هذا رقم هاتف. استخدموا رمز الرحلة بدلًا منه.',
  'kits.err.chars': 'استخدموا الحروف والأرقام والمسافات والشرطات فقط.',
  'kits.outTo': 'معارة إلى {family} منذ {date}.',
  'kits.depositHeld': 'التأمين المأخوذ: {aed}.',
  'kits.noDeposit': 'لم نأخذ تأمينًا.',
  'kits.howEnded': 'كيف انتهت الإعارة؟',
  'kits.outcome.returned': 'عادت سليمة',
  'kits.outcome.broken': 'عادت معطّلة',
  'kits.outcome.lost': 'مفقودة',
  'kits.ended.returned': 'عادت سليمة',
  'kits.ended.broken': 'عادت معطّلة',
  'kits.ended.lost': 'مفقودة',
  'kits.depositBack': 'أعدنا التأمين ({aed})',
  'kits.saveEnd': 'حفظ',
  'kits.endSaved': 'العُدّة {code}: {outcome}.',
  'kits.endedOn': 'منذ {date}: {outcome}.',
  'kits.fix': 'أُصلحت أو وُجدت: متاحة لدينا من جديد',
  'kits.fixed': 'العُدّة {code} متاحة لدينا من جديد.',
  'kits.history': 'إعارات هذه العُدّة',
  'kits.historyLine': '{family}: من {from} إلى {to}، {outcome}',
  'kits.historyOut': '{family}: منذ {from}، ما زالت معارة',
  'kits.remove': 'حذف هذه العُدّة',
  'kits.removeSure': 'هل تحذفون العُدّة {code}؟ لم تُعَر أبدًا.',
  'kits.removed': 'تم حذف العُدّة {code}.',
  'kits.unknown': 'العُدّة {code} ليست في قائمة هذا الهاتف. افتحوا إعارة العُدد على الهاتف الذي يحفظ القائمة.',

  // --- the QR sticker ---
  'kits.showQr': 'عرض ملصق الرمز',
  'kits.stickerTitle': 'ملصق العُدّة {code}',
  'kits.qrLabel': 'رمز الاستجابة السريعة للعُدّة {code}',
  'kits.qrHint': 'امسحوه بكاميرا الهاتف لفتح هذه العُدّة في Refill Camp. تُفتح العُدّة على الهاتف الذي يحفظ قائمة العُدد.',
  'kits.printOne': 'طباعة هذا الملصق',
  'kits.stickerLine': 'عُدّة Refill Camp. يُرجى إعادتها.',
};
