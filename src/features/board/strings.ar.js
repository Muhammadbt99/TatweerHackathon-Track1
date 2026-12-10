// DRAFT FOR REVIEW: the Team results board's Arabic words, written by the
// team and not yet checked by a fluent speaker. Please review before release.
//
// Notes for the reviewer:
// - The words follow docs/arabic-glossary.md: عبوة for a small bottle,
//   جالون for the big jug, الفرضية for the claim, تجربة for a test,
//   بيانات مثال for example data, نسخ كسطر في جدول for the copy button.
// - Counts are written as "label: number" (السطور المستخدمة: 3), so no
//   plural forms are needed.
// - File names, codes and column names stay in Latin letters: they come in
//   through {placeholders}, because people type them exactly as shown.
// - Same keys as strings.en.js. A missing key shows the English words.

export default {
  'board.title': 'نتائج الفريق',
  'board.menu': 'نتائج الفريق',
  'board.lede': 'كل نتائج تجاربنا مجموعة في مكان واحد. أرقام فقط، بلا أسماء.',
  'board.none': '–',
  'board.example': 'بيانات مثال',
  'board.exampleNote': 'سطور مختلَقة لتوضيح طريقة عمل هذه الصفحة. ليست نتائج.',

  // --- nothing yet ---
  'board.empty.before': 'لا توجد نتائج بعد. تبدأ التجارب في 11 ديسمبر 2026.',
  'board.empty.after': 'لا توجد نتائج بعد. بدأت التجارب في 11 ديسمبر 2026.',
  'board.empty.will': 'ما سيظهر هنا:',
  'board.empty.trips': 'رحلات تخييم العائلات: كم رحلة حققت هدف 50%، والعبوات الصغيرة التي تجنّبتها العائلات.',
  'board.empty.gatherings': 'التجمّعان: عبوات الماء لكل شخص، في التجمّع العادي وفي تجمّع الجالونات، وهل تحققت الفرضية.',
  'board.empty.appTests': 'تجربة التطبيق: كم شخصًا أنجز كل مهمة دون مساعدة.',
  'board.empty.section': 'لا توجد سطور بعد.',

  // --- where the numbers come from ---
  'board.from': 'السطور المستخدمة: {n}',
  'board.fromPasted': 'السطور المستخدمة: {n} (الملصقة على هذا الهاتف: {pasted})',
  'board.fromOf': 'السطور المستخدمة: {n} من {total}',
  'board.fileMissing': 'الملف {file} غير موجود بعد.',

  // --- change words ---
  'board.fewer': 'أقل بنسبة {n}%',
  'board.more': 'أكثر بنسبة {n}%',
  'board.same': 'بلا تغيير',

  // --- family trips ---
  'board.trips.title': 'رحلات تخييم العائلات',
  'board.trips.goal': 'الهدف: عبوات ماء صغيرة أقل بنسبة 50% على الأقل لكل شخص في اليوم، مقارنةً برحلة العائلة السابقة.',
  'board.trips.count': 'رحلات العائلات المرسلة إلى الفريق',
  'board.trips.countNote': 'العائلات التي توقفت مبكرًا ربما لم ترسل شيئًا.',
  'board.trips.fromTaps': 'عُدّت من الضغطات في المخيم، لا من القمامة في النهاية: {n}',
  'board.trips.held': 'حققت هدف 50%',
  'board.trips.xOfN': '{x} من {n}',
  'board.trips.tooFew': 'عدد الرحلات قليل جدًا لإعطاء نسبة مئوية.',
  'board.trips.pct': '{pct}% من الرحلات (مقرّبة إلى الأدنى).',
  'board.trips.cantTell': 'تعذّر اختبارها (لا رحلة سابقة، أو 0 عبوة فيها): {n}',
  'board.trips.avoided': 'العبوات الصغيرة التي تم تجنّبها (تقدير)',
  'board.trips.avoidedHow': 'تقدير: ما كانت عادة الرحلة السابقة ستستهلكه في هذه الرحلة، ناقص ما استهلكته العائلة فعلًا.',
  'board.trips.median': 'التغيّر الأوسط لكل شخص في اليوم',
  'board.trips.medianHow': 'نصف الرحلات تغيّرت أكثر من هذا، ونصفها أقل.',
  'board.trips.comparison': 'عائلات المقارنة (بلا تطبيق) غير محسوبة أعلاه: {n}. تغيّرها الأوسط: {change}.',
  'board.trips.noChange': 'لا يوجد تغيّر لعرضه لـ: {codes}',

  // --- the bar chart ---
  'board.chart.title': 'التغيّر في كل رحلة',
  'board.chart.fewer': 'عبوات أقل',
  'board.chart.more': 'عبوات أكثر',
  'board.chart.goal': 'هدف 50%',
  'board.chart.comparison': 'مقارنة، بلا تطبيق',
  'board.chart.pasted': 'ملصق',
  'board.chart.taps': 'من الضغطات، لا من عدّ القمامة',
  'board.chart.cut': 'الأعمدة تتوقف عند 100%. الرقم هو التغيّر الحقيقي.',

  // --- the gathering test ---
  'board.gather.title': 'تجربة التجمّعات (فرضيتنا)',
  'board.gather.claim': '«في تجمّع يشرب من جالونات كبيرة قابلة لإعادة التعبئة خُطّط لها باستخدام Refill Camp، يرمي الناس عبوات ماء بلاستيكية تُستخدم مرة واحدة أقل بنسبة 50% على الأقل لكل شخص، مقارنةً بتجمّع مشابه بلا جالونات.»',
  'board.gather.rules': 'قواعد النجاح ثُبّتت في 10 ديسمبر 2026، قبل التجمّع الأول.',
  'board.gather.pair': 'الزوج {n}',
  'board.gather.col.gathering': 'التجمّع',
  'board.gather.col.people': 'الأشخاص',
  'board.gather.col.bottles': 'عبوات الماء',
  'board.gather.col.perPerson': 'لكل شخص',
  'board.gather.col.change': 'التغيّر',
  'board.gather.col.held': 'تحققت؟',
  'board.gather.normal': 'عادي ({id})',
  'board.gather.jugs': 'مع الجالونات ({id})',
  'board.gather.cantTest': 'تعذّر الاختبار: 0 عبوة ماء في التجمّع العادي',
  'board.gather.waitJugs': 'بانتظار تجمّع الجالونات الخاص به (أو أن السطرين لا يشيران إلى بعضهما في {column}).',
  'board.gather.waitNormal': 'بانتظار التجمّع العادي الخاص به (أو أن السطرين لا يشيران إلى بعضهما في {column}).',
  'board.gather.fair': 'زوج عادل: النوع نفسه من التجمّعات، و10 أشخاص أو أكثر في كل منهما، وأعداد متقاربة من الناس.',
  'board.gather.notFair': 'ليس زوجًا عادلًا، فلا يُحسب: {why}.',
  'board.gather.hours': 'تحقّقوا: مدة التجمّعين تختلف بأكثر من ساعة.',
  'board.gather.counted': 'الأزواج المحسوبة في الحكم: {n}. يُحسب الزوج عندما يكتمل التجمّعان، ويكون عادلًا، ويرمي التجمّع العادي عبوة ماء واحدة على الأقل.',
  'board.fair.kind': 'ليسا من النوع نفسه من التجمّعات',
  'board.fair.fewPeople': 'أقل من 10 أشخاص في أحدهما',
  'board.fair.peopleDiffer': 'عدد الأشخاص يختلف بأكثر من الثلث',
  'board.fair.marked': 'كتب الفريق أنه «ليس زوجًا عادلًا»',
  'board.verdict.title': 'الحكم',
  'board.verdict.none': 'لم يُحسب أي تجمّع بعد.',
  'board.verdict.notTested': 'تعذّر الاختبار حتى الآن.',
  'board.verdict.earlyHeld': 'تحققت الفرضية في زوجنا الوحيد (دليل أوّلي). زوج واحد ليس إثباتًا.',
  'board.verdict.earlyNotHeld': 'لم تتحقق الفرضية في زوجنا الوحيد.',
  'board.verdict.supported': 'مدعومة: تحققت الفرضية في كل الأزواج العادلة، وعددها {n}.',
  'board.verdict.failed': 'لم تنجح: تحققت الفرضية في {held} من {n} من الأزواج العادلة، وكان يجب أن تتحقق في كل زوج.',

  // --- the app test ---
  'board.app.title': 'تجربة التطبيق: هل يستطيع الناس استخدامه دون مساعدة؟',
  'board.app.note': 'رحلات تخيّلية، فلا تقول هذه التجربة شيئًا عن فرضيتنا.',
  'board.app.target': 'هدفنا: أن ينجز 5 من كل 6 أشخاص على الأقل كل مهمة وحدهم.',
  'board.app.task1': '1. خطة الماء',
  'board.app.task2': '2. بدء الرحلة، والرحلة السابقة',
  'board.app.task3': '3. الضغط، وتصحيح خطأ',
  'board.app.task4': '4. إنهاء الرحلة',
  'board.app.task5': '5. شرح النتيجة',
  'board.app.alone': '{x} من {n} وحدهم',
  'board.app.rest': 'بمساعدة: {help}. لم تُنجز: {notDone}.',

  // --- paste rows ---
  'board.paste.title': 'لصق سطور من العائلات',
  'board.paste.how': 'للفريق. في تطبيق العائلة: النتيجة، ثم المزيد، ثم «نسخ كسطر في جدول». الصقوا هنا سطرًا أو أكثر، مع سطر العناوين أو بدونه. تُحفظ على هذا الهاتف فقط.',
  'board.paste.label': 'السطور المراد إضافتها',
  'board.paste.add': 'إضافة السطور',
  'board.paste.clear': 'مسح السطور الملصقة',
  'board.paste.clearSure': 'هل تريدون حذف السطور الملصقة على هذا الهاتف؟ ملف الفريق لن يتغيّر.',
  'board.paste.added': 'السطور المضافة: {n}. السطور غير المضافة: {skipped} (انظروا القائمة أدناه).',
  'board.paste.nothing': 'لا شيء للإضافة: الصقوا سطرًا واحدًا على الأقل أولًا.',
  'board.paste.kept': 'السطور الملصقة على هذا الهاتف: {n}',
  'board.paste.cleared': 'تم مسح السطور الملصقة.',
  'board.paste.demo': 'وضع المثال: السطور الملصقة تبقى فقط حتى تغلقوا هذه الصفحة.',

  // --- rows not counted ---
  'board.skipped.title': 'سطور غير محسوبة: {n}',
  'board.skipped.item': '{where}، السطر {line}{code}: {why}',
  'board.where.pasted': 'ملصق على هذا الهاتف',
  'board.where.example': 'بيانات مثال',
  'board.why.unclosedQuote': 'علامة اقتباس فُتحت ولم تُغلق',
  'board.why.textAfterQuote': 'يوجد نص بعد علامة اقتباس الإغلاق',
  'board.why.badHeader': 'سطر العناوين هذا ليس أعمدة التطبيق',
  'board.why.underBadHeader': 'السطر تحت سطر عناوين ليس أعمدة التطبيق',
  'board.why.cellCount': 'فيه {cells} خلية، لكن سطور التطبيق فيها {lengths}',
  'board.why.tooManyCells': 'فيه خلايا أكثر من سطر العناوين. ضعوا النص الذي فيه فواصل بين علامتَي اقتباس',
  'board.why.noCode': 'الخلية الأولى (الرمز) فارغة',
  'board.why.oneOf': '{column} يجب أن يكون أحد هذه: {list}',
  'board.why.badNumber': '{column} ليس رقمًا',
  'board.why.notPositive': '{column} يجب أن يكون 1 أو أكثر',
  'board.why.missing': '{column} فارغ',
  'board.why.heldWithoutChange': '{column} مكتوب، لكن {other} فارغ',
  'board.why.heldDisagrees': '{column} لا يطابق {other}: الهدف يعني أن {other} يساوي -50 أو أقل',
  'board.why.duplicate': 'الرمز نفسه موجود في سطر سابق، وهو السطر المحسوب',
};
