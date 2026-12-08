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
  // --- Weather feature: the new consent words on the welcome screen ---
  // DRAFT FOR REVIEW. Keep this block at the end. These two keys replace any
  // older translation of them, because the English now also explains the
  // weather button (it asks Open-Meteo for a town's forecast).
  'welcome.saved': 'الأرقام التي تكتبونها فقط (عدد الأشخاص والأيام والعبوات والجالونات)، وإجاباتكم القصيرة في النهاية، ورمز رحلة عشوائي مثل RC-4F7K. تبقى كلها على هذا الهاتف. لا أسماء ولا أرقام هواتف ولا صور ولا مواقع. إذا ضغطتم زر الطقس في الخطة، يسأل التطبيق موقع Open-Meteo.com عن توقعات الطقس في المدينة التي تختارونها، ويحفظ الرد على هذا الهاتف. ولا يرسل إلا نقطة تلك المدينة على الخريطة، ولا يرسل أبدًا موقعكم أو أي شيء عنكم.',
  'welcome.understood': 'أفهم أن الأرقام والإجابات القصيرة فقط تُحفظ على هذا الهاتف، وأنه لا يُرسَل أي شيء عنّا إلا إذا ضغطتُ زر الإرسال. ولا يفعل زر الطقس سوى أن يسأل موقع Open-Meteo عن توقعات الطقس في مدينة أختارها، دون أي بيانات شخصية',
};
