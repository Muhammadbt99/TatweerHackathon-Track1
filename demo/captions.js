// The words of the self-running demo (demo/index.html), in English and
// Arabic. No page in this file, so the tests can check it.
//
// Every scene in scenes.js has:
//   scene.<id>.title   the big line
//   scene.<id>.text    one or two plain sentences; {names} are numbers read
//                      from the app's screen (see `read` in scenes.js)
//   scene.<id>.plain   (only when text has {names}) the same idea with no
//                      numbers, shown if a number can't be read
//
// Arabic follows docs/arabic-glossary.md: we speak to the family in the
// plural, numbers are 0-9, and a no-break space (\u00A0) joins a number
// and its unit.

export const CAPTIONS = {
  en: {
    'ui.pageTitle': 'Refill Camp: how it works',
    'ui.heading': 'How it works, step by step',
    'ui.step': 'Step {n} of {total}',
    'ui.paused': 'Paused',
    'ui.back': 'Back',
    'ui.next': 'Next',
    'ui.pause': 'Pause',
    'ui.play': 'Play',
    'ui.progress': 'Steps of the demo',
    'ui.try': 'Try it on your phone',
    'ui.qrLabel': 'QR code that opens Refill Camp',
    'ui.example': 'The app here shows example data. Nothing is saved or sent.',
    'ui.frameTitle': 'Refill Camp, playing by itself with example data',

    'scene.plan.title': 'Plan the water',
    'scene.plan.text': 'The example family is {people} people for {days} days. The app says: bring {jugs} big jugs, {litres} litres in all. Their drinking water alone would fill {bottles} small plastic bottles.',
    'scene.plan.plain': 'Pick the people and days, and the app says how many big jugs to bring, and how many small plastic bottles that water would fill.',

    'scene.weather.title': 'Weather and wind',
    'scene.weather.text': 'With signal, the Plan tab gets the forecast for {places} places in Al Dhafra. It picks Normal or Hot, and warns before a day with strong wind. Example mode stays offline, so no forecast shows here.',
    'scene.weather.plain': 'With signal, the Plan tab gets the forecast for Al Dhafra. It picks Normal or Hot, and warns before a day with strong wind. Example mode stays offline, so no forecast shows here.',

    'scene.camp.title': 'Count at camp',
    'scene.camp.text': 'Kids tap the jug each time they fill a cup from it, and the bottle each time a small bottle is opened. Jug fills so far: {fills}. Small bottles: {opened}. A bar shows the goal from their last trip.',
    'scene.camp.plain': 'Kids tap the jug each time they fill a cup from it, and the bottle each time a small bottle is opened. Every tap is saved, even with no signal.',

    'scene.report.title': 'Report a rubbish spot',
    'scene.report.text': 'Saw rubbish left at a camp spot? Pick the area, the kind and how much. The app writes a short message, and the family sends it themselves. No photo, no location.',

    'scene.result.title': 'See the result',
    'scene.result.text': '{pct} fewer small water bottles than the family\'s last trip, counted per person per day. The goal is at least 50% fewer.',
    'scene.result.plain': 'The app compares this trip with the family\'s last trip, per person per day. The goal is at least 50% fewer small water bottles.',

    'scene.plastic.title': 'Plastic saved',
    'scene.plastic.text': 'That is {fewer} fewer small bottles than the old habit. The Result tab also shows it as grams of plastic the family did not throw away.',
    'scene.plastic.plain': 'The Result tab shows the bottles the family did not use as grams of plastic they did not throw away.',

    'scene.station.title': 'Refill station counter',
    'scene.station.text': 'At our stall we tap once for each big jug poured out. Jugs so far: {jugs}. That is {litres} litres, the same water as {bottles} small bottles.',
    'scene.station.plain': 'At our stall we tap once for each big jug poured out. The screen shows the litres, and the same water as small bottles.',

    'scene.avalanche.title': 'Bottle Avalanche',
    'scene.avalanche.text': 'How many small plastic bottles would a family drink on one trip? Pick the people and days, and watch them pile up.',

    'scene.nature.title': 'What we protect',
    'scene.nature.text': 'Camels, Arabian oryx, sea turtles and dugongs live in Al Dhafra. The app shows how plastic left behind harms them, with a source for every fact.',
    'scene.board.title': 'Team results',
    'scene.board.text': 'Every test result in one place: only numbers, no names. The rows here are made-up examples. Real results are added after each test.',

    'scene.try.title': 'Try it on your phone',
    'scene.try.text': 'Scan the code to open Refill Camp. It works offline, in English and Arabic, and a family\'s numbers stay on their own phone.',
  },

  ar: {
    'ui.pageTitle': 'Refill Camp: كيف يعمل',
    'ui.heading': 'كيف يعمل، خطوة بخطوة',
    'ui.step': 'الخطوة {n} من {total}',
    'ui.paused': 'متوقف مؤقتًا',
    'ui.back': 'السابق',
    'ui.next': 'التالي',
    'ui.pause': 'إيقاف مؤقت',
    'ui.play': 'تشغيل',
    'ui.progress': 'خطوات العرض',
    'ui.try': 'جرّبوه على هواتفكم',
    'ui.qrLabel': 'رمز QR يفتح Refill Camp',
    'ui.example': 'التطبيق هنا يعرض بيانات مثال. لا يُحفظ شيء ولا يُرسَل.',
    'ui.frameTitle': 'Refill Camp يعمل وحده ببيانات مثال',

    'scene.plan.title': 'خطّطوا للماء',
    'scene.plan.text': 'عائلة المثال: الأشخاص {people}، الأيام {days}. يقول التطبيق: أحضروا {jugs} جالون كبير، فيها {litres}\u00A0لتر. ماء الشرب وحده كان سيملأ {bottles} عبوة بلاستيكية صغيرة.',
    'scene.plan.plain': 'اختاروا عدد الأشخاص والأيام، فيخبركم التطبيق كم جالونًا كبيرًا تحضرون، وكم عبوة بلاستيكية صغيرة كان سيملأ هذا الماء.',

    'scene.weather.title': 'الطقس والرياح',
    'scene.weather.text': 'عند توفر الشبكة، تجلب شاشة الخطة توقعات الطقس للأماكن الـ{places} في منطقة الظفرة. تختار «عادي» أو «حار»، وتنبّهكم قبل يوم فيه رياح قوية. وضع المثال لا يتصل بالإنترنت، لذلك لا تظهر توقعات هنا.',
    'scene.weather.plain': 'عند توفر الشبكة، تجلب شاشة الخطة توقعات الطقس في منطقة الظفرة. تختار «عادي» أو «حار»، وتنبّهكم قبل يوم فيه رياح قوية. وضع المثال لا يتصل بالإنترنت، لذلك لا تظهر توقعات هنا.',

    'scene.camp.title': 'عدّوا في المخيم',
    'scene.camp.text': 'يضغط الأطفال على الجالون كل مرة يملؤون منه كوبًا، وعلى العبوة كل مرة تُفتح عبوة صغيرة. التعبئات حتى الآن: {fills}. العبوات الصغيرة: {opened}. وشريطٌ يُظهر الهدف من رحلتهم السابقة.',
    'scene.camp.plain': 'يضغط الأطفال على الجالون كل مرة يملؤون منه كوبًا، وعلى العبوة كل مرة تُفتح عبوة صغيرة. تُحفظ كل ضغطة، حتى بلا شبكة.',

    'scene.report.title': 'الإبلاغ عن مكان فيه قمامة',
    'scene.report.text': 'رأيتم قمامة متروكة في مكان تخييم؟ اختاروا المنطقة ونوع القمامة وكميتها. يكتب التطبيق رسالة قصيرة، وترسلونها بأنفسكم. بلا صورة وبلا موقع.',

    'scene.result.title': 'النتيجة',
    'scene.result.text': 'عبوات ماء صغيرة أقل بنسبة {pct} من رحلة العائلة السابقة، لكل شخص في اليوم. الهدف: 50% أقل على الأقل.',
    'scene.result.plain': 'يقارن التطبيق هذه الرحلة برحلة العائلة السابقة، لكل شخص في اليوم. الهدف: عبوات ماء صغيرة أقل بنسبة 50% على الأقل.',

    'scene.plastic.title': 'بلاستيك أقل',
    'scene.plastic.text': 'أي {fewer} عبوة صغيرة أقل من العادة السابقة. وتعرضها شاشة النتيجة أيضًا بالغرامات: وزن البلاستيك الذي لم ترمه العائلة.',
    'scene.plastic.plain': 'تعرض شاشة النتيجة العبوات التي تجنّبتها العائلة بالغرامات: وزن البلاستيك الذي لم ترمه.',

    'scene.station.title': 'عدّاد محطة التعبئة',
    'scene.station.text': 'في ركننا نضغط مرة لكل جالون كبير نفرّغه. الجالونات حتى الآن: {jugs}. أي {litres}\u00A0لتر، وهو ماء {bottles} عبوة صغيرة.',
    'scene.station.plain': 'في ركننا نضغط مرة لكل جالون كبير نفرّغه. تعرض الشاشة اللترات، والماء نفسه بعدد العبوات الصغيرة.',

    'scene.avalanche.title': 'سيل العبوات',
    'scene.avalanche.text': 'كم عبوة ماء بلاستيكية صغيرة ستشرب عائلة في رحلة واحدة؟ اختاروا عدد الأشخاص والأيام، وشاهدوها تتكدّس.',

    'scene.nature.title': 'ما نحميه',
    'scene.nature.text': 'تعيش في منطقة الظفرة الإبل والمها العربي والسلاحف البحرية والأطوم. يعرض التطبيق كيف يؤذيها البلاستيك المتروك، مع مصدر لكل معلومة.',
    'scene.board.title': 'نتائج الفريق',
    'scene.board.text': 'كل نتائج تجاربنا في مكان واحد: أرقام فقط، بلا أسماء. السطور هنا أمثلة مختلَقة للتوضيح، وتُضاف النتائج الحقيقية بعد كل تجربة.',

    'scene.try.title': 'جرّبوه على هواتفكم',
    'scene.try.text': 'امسحوا الرمز لفتح Refill Camp. يعمل بلا إنترنت، بالعربية والإنجليزية، وتبقى أرقام العائلة على هاتفها.',
  },
};

export const DEMO_LANGUAGES = {
  en: { dir: 'ltr', name: 'English' },
  ar: { dir: 'rtl', name: 'العربية' },
};

// The {names} in a text, sorted, like ['jugs', 'litres'].
export const holes = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

// The words for `key`, with {names} filled from `vars`. Returns null if a
// {name} has no value, so the caller can show the plain words instead.
export function say(lang, key, vars = {}) {
  const text = CAPTIONS[lang]?.[key] ?? CAPTIONS.en[key];
  if (text === undefined) return null;
  let missing = false;
  const out = text.replace(/\{(\w+)\}/g, (_, name) => {
    const value = vars[name];
    if (value === undefined || value === null || value === '') {
      missing = true;
      return '';
    }
    return String(value);
  });
  return missing ? null : out;
}

// A scene's sentence: with the numbers read from the app when every one
// was found, else the plain words.
export function sceneText(lang, id, vars = {}) {
  return say(lang, `scene.${id}.text`, vars) ?? say(lang, `scene.${id}.plain`) ?? '';
}
