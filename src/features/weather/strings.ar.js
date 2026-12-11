// DRAFT FOR REVIEW: the weather feature's Arabic words, written by a helper.
// A fluent Arabic speaker must check them before the test weekend.
// Modern Standard Arabic, with Western digits (0-9) as in most UAE apps.
// Same keys and the same {placeholders} as strings.en.js.

export default {
  // The box under the plan
  'weather.title': 'الطقس في رحلتكم',
  'weather.intro': 'اختاروا المكان والموعد، ثم اضغطوا الزر. عندها فقط يسأل التطبيق موقع Open-Meteo.com عن توقعات الطقس في تلك المدينة. لا يرسل إلا نقطة المدينة الثابتة على الخريطة، ولا يرسل موقعكم ولا أسماءكم أبدًا. (مثل أي موقع إلكتروني، يرى Open-Meteo عنوان الإنترنت الذي يأتي منه الطلب.)',
  'weather.where': 'أين ستخيّمون؟',
  'weather.town.liwa': 'ليوا / تل مرعب',
  'weather.town.madinat-zayed': 'مدينة زايد',
  'weather.town.ruwais': 'الرويس',
  'weather.town.al-dhafra': 'مكان آخر في منطقة الظفرة',
  'weather.townHint.liwa': 'نستخدم نقطة مزيرعة على الخريطة، وهي أكبر بلدات ليوا. يقع تل مرعب على بعد نحو 22\u00A0كم جنوبها.',
  'weather.townHint.madinat-zayed': 'نستخدم نقطة المدينة على الخريطة.',
  'weather.townHint.ruwais': 'نستخدم نقطة المدينة على الخريطة.',
  'weather.townHint.al-dhafra': 'نستخدم نقطة منطقة الظفرة نفسها على الخريطة، قرب مدينة زايد. إن أمكن، اختاروا أقرب مدينة بدلًا منها.',
  'weather.when': 'أول يوم في الرحلة',
  'weather.whenHint': 'عدد الأيام يؤخذ من خطتكم في الأعلى.',
  'weather.check': 'اطّلعوا على التوقعات',
  'weather.checking': 'جارٍ جلب التوقعات...',
  'weather.demo': 'وضع المثال لا يطّلع على توقعات الطقس. افتحوا التطبيق دون بيانات المثال لتجربته.',

  // When we can't show a new forecast
  'weather.problem.noPlan': 'صحّحوا أرقام الخطة في الأعلى أولًا.',
  'weather.problem.noDate': 'اختاروا أول يوم في رحلتكم.',
  'weather.problem.past': 'اختاروا اليوم أو يومًا بعده.',
  'weather.problem.tooFar': 'لا تتجاوز التوقعات نحو {n} يومًا مقبلة، لذلك ما زال {date} بعيدًا. تحقّقوا مرة أخرى عندما يقترب موعد الرحلة، واختاروا الطقس في الأعلى بأنفسكم حتى ذلك الحين.',
  'weather.problem.offline': 'لا يوجد اتصال بخدمة الطقس الآن (الإشارة ضعيفة أو لا يوجد إنترنت). خطتكم ما زالت تعمل: اختاروا الطقس في الأعلى بأنفسكم.',
  'weather.problem.error': 'لم ترسل خدمة الطقس توقعات هذه المرة. خطتكم ما زالت تعمل: اختاروا الطقس في الأعلى بأنفسكم، أو حاولوا لاحقًا.',
  'weather.lastSaved': 'هذه آخر توقعات اطّلعتم عليها.',

  // The forecast
  'weather.forecastFor': 'توقعات الطقس في {town}',
  'weather.dates': 'من {from} إلى {to}',
  'weather.checkedOn': 'جُلبت في {date} الساعة {time} (بتوقيت الإمارات)',
  'weather.stripLabel': 'أعلى درجة حرارة في كل يوم',
  'weather.degrees': '{n}\u00A0°م',
  'weather.hotTag': 'حار',
  'weather.notYet': 'لا توقعات بعد',
  'weather.pickedHot': 'توقعات {town}، {dates}: تصل الحرارة إلى {temp}، لذلك اخترنا «{choice}». يمكنكم تغييره.',
  'weather.pickedNormal': 'توقعات {town}، {dates}: تصل الحرارة إلى {temp}، ولا تزيد على {line}، لذلك اخترنا «{choice}». يمكنكم تغييره.',
  'weather.keptPartial': 'توقعات {town}، {dates}: تصل الحرارة إلى {temp} في الأيام التي لها توقعات. بعض الأيام لا توقعات لها بعد، لذلك تركنا الطقس في الأعلى كما هو.',
  'weather.lastHot': 'آخر فحص للفترة {dates}: تصل الحرارة إلى {temp}، وهذا يشير إلى «{choice}». الطقس في الأعلى هو اختياركم.',
  'weather.lastNormal': 'آخر فحص للفترة {dates}: تصل الحرارة إلى {temp}، ولا تزيد على {line}، وهذا يشير إلى «{choice}». الطقس في الأعلى هو اختياركم.',
  'weather.lastPartial': 'آخر فحص للفترة {dates}: تصل الحرارة إلى {temp} في الأيام التي لها توقعات. بعض الأيام لا توقعات لها بعد.',
  'weather.partial': 'تصل التوقعات حتى {date} فقط. الأيام التالية لا توقعات لها بعد، فتحقّقوا مرة أخرى عندما يقترب موعد الرحلة.',
  'weather.credit': 'بيانات الطقس من {site} ({licence}).',
  'weather.creditNote': 'نقرّب درجات الحرارة إلى أقرب درجة كاملة.',

  // Rows on the Sources screen
  'weather.src.hotLine.label': 'حدّ اليوم الحار في فحص الطقس',
  'weather.src.hotLine.value': '{v}\u00A0°م',
  'weather.src.hotLine.note': 'إذا توقّعت الأرصاد أن تزيد حرارة أي يوم في الرحلة على 30\u00A0°م (أي 31\u00A0°م أو أكثر بعد التقريب إلى درجة كاملة)، يختار فحص الطقس «حار، أكثر من 30\u00A0°م». وهو الحدّ نفسه المستخدم في خيار الطقس الحار في الخطة.',
  'weather.src.openMeteo.label': 'توقعات الطقس',
  'weather.src.openMeteo.value': 'حتى {v} يومًا مقبلة',
  'weather.src.openMeteo.note': 'مجانية للاستخدام غير التجاري، مثل هذا المشروع المدرسي. بيانات الطقس من Open-Meteo.com بموجب ترخيص CC BY 4.0. لا يسأل التطبيق إلا عندما تضغطون «اطّلعوا على التوقعات»، ولا يرسل إلا نقطة المدينة على الخريطة، لا موقعكم.',
  'weather.src.liwa.label': 'نقطة ليوا / تل مرعب على الخريطة',
  'weather.src.liwa.value': '23.13° شمالًا، 53.80° شرقًا',
  'weather.src.liwa.note': 'مزيرعة، أكبر بلدات واحة ليوا. يقع تل مرعب على بعد نحو 22\u00A0كم جنوبها، لذلك قد يختلف طقسه قليلًا.',
  'weather.src.madinat-zayed.label': 'نقطة مدينة زايد على الخريطة',
  'weather.src.madinat-zayed.value': '23.65° شمالًا، 53.65° شرقًا',
  'weather.src.madinat-zayed.note': 'مدينة زايد، المدينة الرئيسية في منطقة الظفرة.',
  'weather.src.ruwais.label': 'نقطة الرويس على الخريطة',
  'weather.src.ruwais.value': '24.11° شمالًا، 52.73° شرقًا',
  'weather.src.ruwais.note': 'مدينة الرويس. يتفق مصدران للخرائط على هذه النقطة.',
  'weather.src.al-dhafra.label': 'نقطة «مكان آخر في منطقة الظفرة» على الخريطة',
  'weather.src.al-dhafra.value': '23.65° شمالًا، 53.70° شرقًا',
  'weather.src.al-dhafra.note': 'نقطة منطقة الظفرة نفسها على الخريطة، قرب مدينة زايد.',
};
