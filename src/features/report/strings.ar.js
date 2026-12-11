// DRAFT FOR REVIEW: "Report a rubbish spot" in Arabic, written by the team
// and not yet checked by a fluent speaker.
//
// Notes for the reviewer:
// - Rubbish is القمامة, as in docs/arabic-glossary.md. The kinds of rubbish
//   use the core words (litter.* in src/lang/ar.js).
// - "Report" is الإبلاغ. "Camp spot" is مكان التخييم, as in the leave check.
// - The area names are the weather check's (weather.town.*), without the
//   words in brackets.
// - TAMM is written تمّ and WhatsApp واتساب, so no English letters slip in.

export default {
  // --- the menu and the card on the Camp tab ---
  'report.menu': 'الإبلاغ عن مكان فيه قمامة',
  'report.card': 'رأيتم قمامة متروكة؟ أبلغوا عنها',
  'report.count': 'رسائل كُتبت على هذا الهاتف: {n}',

  // --- the screen ---
  'report.title': 'الإبلاغ عن مكان فيه قمامة',
  'report.lede': 'رأيتم قمامة متروكة في مكان تخييم؟ اكتبوا رسالة قصيرة وأرسلوها بأنفسكم.',
  'report.noLocation': 'لا صورة ولا موقع: أنتم تختارون المنطقة. التطبيق لا يرسل أي شيء من تلقاء نفسه.',
  'report.area': 'أين كانت؟',
  'report.kinds': 'ما نوع القمامة؟ اختاروا كل ما رأيتموه.',
  'report.amount': 'كم كانت تقريبًا؟',
  'report.date': 'متى رأيتموها؟',
  'report.dateHint': 'اليوم، أو حتى قبل {n} يومًا.',
  'report.note': 'علامة مميزة قريبة (يمكنكم تركها فارغة)',
  'report.noteHint': 'مثلًا: خلف الكثيب الكبير، بعد موقف السيارات الثاني. من فضلكم لا تكتبوا أسماء أو أرقام هواتف. حتى {n} حرفًا.',
  'report.preview': 'رسالتكم',
  'report.previewEmpty': 'اختاروا المنطقة والنوع والكمية، وستظهر رسالتكم هنا.',
  'report.send': 'أرسلوا الرسالة',
  'report.sendHint': 'يفتح هاتفكم قائمة المشاركة أو واتساب. أنتم تختارون المحادثة، مجموعة العائلة أو صديقًا أو من يستطيع المساعدة، ثم تضغطون إرسال.',
  'report.copy': 'انسخوا الرسالة',
  'report.copied': 'نُسخت الرسالة. الصقوها في محادثة.',
  'report.shared': 'تمت المشاركة. شكرًا لأنكم أبلغتم عنها.',
  'report.openedWhatsApp': 'فُتح واتساب. اختاروا محادثة واضغطوا إرسال.',
  'report.saveFailed': 'الرسالة جاهزة، لكن تعذّر إضافتها إلى القائمة على هذا الهاتف.',

  // --- what is wrong in the form ---
  'report.err.area': 'من فضلكم اختاروا منطقة.',
  'report.err.kinds': 'من فضلكم اختاروا نوعًا واحدًا على الأقل.',
  'report.err.amount': 'من فضلكم اختاروا واحدًا.',
  'report.err.date': 'اختاروا يومًا من آخر {n} يومًا، وليس بعد اليوم.',

  // --- who else can help ---
  'report.whoTitle': 'إبلاغ الجهات المختصة بأنفسكم',
  'report.whoNoLink': 'Refill Camp مشروع مدرسي. لا صلة له بأي جهة حكومية، ولم تطلب أي جهة هذه الرسائل.',
  'report.whoCall': 'للإبلاغ عنها إلى الحكومة بأنفسكم، يمكنكم الاتصال بمركز اتصال حكومة أبوظبي على الرقم {phone}.',
  'report.whoForm': 'ولدى هيئة البيئة - أبوظبي أيضًا نموذج على موقعها للإبلاغ عن مخالفة بيئية:',
  'report.checked': 'راجعناه في {date}',

  // --- the list on this phone ---
  'report.past': 'رسائل كُتبت على هذا الهاتف',
  'report.pastHint': 'لا نستطيع أن نعرف هل أُرسلت الرسالة فعلًا: أنتم من يضغط إرسال.',
  'report.clear': 'امسحوا هذه القائمة',
  'report.clearSure': 'مسح قائمة الرسائل على هذا الهاتف؟ الرسائل التي أرسلتموها تبقى في محادثاتكم.',
  'report.cleared': 'مُسحت القائمة.',
  'report.privacy': 'نحفظ على هذا الهاتف المنطقة والأنواع والكمية والتاريخ فقط، ولا نحفظ العلامة المميزة أبدًا. زر «احذف كل بياناتي» يحذفها.',

  // --- the areas (the weather check's 6 places) ---
  'report.area.liwa': 'ليوا / تل مرعب',
  'report.area.madinat-zayed': 'مدينة زايد',
  'report.area.ruwais': 'الرويس',
  'report.area.mirfa': 'المرفأ',
  'report.area.sila': 'السلع',
  'report.area.al-dhafra': 'مكان آخر في منطقة الظفرة',

  // --- how much ---
  'report.amount.few': 'قطع قليلة',
  'report.amount.bag': 'نحو كيس واحد',
  'report.amount.lot': 'كثيرة، أكثر من بضعة أكياس',

  // --- the message ---
  'report.msg.title': 'قمامة متروكة في منطقة الظفرة',
  'report.msg.where': 'المكان: {area}',
  'report.msg.near': 'قرب: {note}',
  'report.msg.what': 'النوع: {kinds}',
  'report.msg.amount': 'الكمية: {amount}',
  'report.msg.when': 'رأيناها في: {date}',
  'report.msg.footer': 'رأينا هذا أثناء التخييم ونبلغ عنه. كُتبت الرسالة بتطبيق Refill Camp، وهو مشروع مدرسي.',

  // --- the Sources screen ---
  'report.src.contact.label': 'رقم الهاتف في صفحة «الإبلاغ عن مكان فيه قمامة»',
  'report.src.contact.value': '800555',
  'report.src.contact.note': 'مركز اتصال حكومة أبوظبي. تذكره هيئة البيئة - أبوظبي رقمًا لكل مكاتبها، ومنها مكتب مدينة زايد في منطقة الظفرة. لا اتفاق بيننا وبينهم.',
  'report.src.waste.label': 'مركز اتصال حكومة أبوظبي للنفايات',
  'report.src.waste.value': '800555 أو تطبيق «تمّ»',
  'report.src.waste.note': 'تطلب بلدية مدينة أبوظبي استخدامه للنفايات كبيرة الحجم. هذا يبيّن أن المركز يستقبل طلبات النفايات، لكنها ليست صفحة عن المخيمات.',
  'report.src.form.label': 'نموذج للإبلاغ عن مخالفة بيئية',
  'report.src.form.value': 'موقع هيئة البيئة - أبوظبي',
  'report.src.form.note': 'نموذج على موقع الهيئة نفسها. الصفحة فيها رابط إليه، والتطبيق لا يرسل إليه شيئًا.',
  'report.src.noNumber.label': 'إلى من تذهب الرسالة',
  'report.src.noNumber.value': 'المحادثة التي تختارونها',
  'report.src.noNumber.note': 'لم نجد رقم واتساب رسميًا للإبلاغ عن القمامة في منطقة الظفرة، لذلك لا يوجد رقم داخل التطبيق. أنتم تختارون المحادثة وتضغطون إرسال.',
  'report.src.note.label': 'أطول نص للعلامة المميزة',
  'report.src.note.value': '{v} حرفًا',
  'report.src.note.note': 'يكفي لوصف علامة مميزة. النص الأطول يُقصّ، وتُحذف منه أرقام الهواتف وعناوين البريد الإلكتروني.',
};
