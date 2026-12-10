# Arabic glossary: the words Refill Camp uses

> **Draft: a fluent Arabic speaker must review this list and `src/lang/ar.js` before the Arabic app is shown to families.** The words were chosen by a helper, not by a native speaker.

This list keeps every Arabic word in the app the same, whoever writes it: the core screens (`src/lang/ar.js`), each feature (`src/features/<id>/strings.ar.js`) and the printed sheets in `evidence/`. If you change a word here, change it everywhere.

## How we write

- **Modern Standard Arabic, short and warm.** We write for Emirati families, not for a report.
- **We speak to the whole family** in the plural: اضغطوا، أخبرونا، رحلتكم. The printed tester sheet and consent form do the same.
- **Buttons** are short. Where the tester sheet or consent form already gives the Arabic for a button or a box, the app uses exactly those words, so families find what the sheet tells them to press (see the "From the sheets" column).
- **Digits are 0-9** (Western), as in most UAE apps: `70.4 لتر`, not `٧٠٫٤ لتر`. The app still accepts ٣ typed on an Arabic keyboard.
- **The unit comes after the number, in Arabic:** `70.4 لتر`, `23.10 درهم`, `500 مل`. In `ar.js`, a no-break space (the code `\u00A0`, U+00A0) joins the number and its unit, so they never end up on two lines.
- **Counts in sentences.** Arabic nouns change with the number (1, 2, 3-10, 11+). So we write either "label: number" (`عبوات العادة السابقة: 36`) or the number with the noun used like a unit, as on shop labels (`48 عبوة صغيرة`). For people and days, the app picks the right form itself (شخص واحد، شخصان، 3 أشخاص، 11 شخصًا).
- **Percent:** `50%`, with the sign after the digits.
- **The app's name stays "Refill Camp"** in English letters, like on the consent form. Trip codes such as `RC-4F7K` stay exactly as they are, because people copy them.
- **Quotes** use «» (Arabic quotation marks). Quotes from English sources (WHO) are our own translation; the Sources screen shows each document's real English title and links to it.
- **Question mark:** the Arabic one, ؟

## The words

| English | Arabic | From the sheets | Notes |
|---|---|---|---|
| big refillable jug (18.9 L) | جالون كبير قابل لإعادة التعبئة | yes | Plural: جالونات. Short form: الجالون. |
| gallon (the unit) | غالون | | Only in "5 gallon": `جالون سعة 5 غالونات`. Spelled with غ so it is not confused with the jug (جالون). |
| small plastic water bottle | عبوة ماء بلاستيكية صغيرة | yes | Plural: عبوات. Short form: عبوة صغيرة. Always عبوة for the throw-away bottle. |
| cup or bottle (filled from a jug) | كوب أو قارورة | yes | قارورة is a refillable bottle, never the throw-away one. |
| single-use | تُستخدم مرة واحدة | | |
| refill (fill a jug again) | إعادة التعبئة / أعدتم تعبئة | yes | |
| jug refill (the price) | تعبئة جالون | | Plural: تعبئات. |
| trip | رحلة | yes | This trip: هذه الرحلة. |
| last trip (the baseline) | الرحلة السابقة / رحلتكم السابقة | yes | In the app we never say "baseline"; in technical documents: خط الأساس. |
| old habit | العادة السابقة / عادتكم السابقة | | The bottles the last trip's habit would have made on this trip. |
| trip code | رمز الرحلة | yes | |
| water plan | خطة الماء | yes | Step name: الخطة. |
| claim (our testable claim) | الفرضية / فرضيتنا | | Claim held: تحققت الفرضية. Did not hold: لم تتحقق الفرضية. |
| goal (the 50% line) | الهدف | | |
| spill reserve | احتياطي الانسكاب (والهدر) | | |
| per person per day | لكل شخص في اليوم | | |
| litre / ml | لتر / مل | | After a number, always لتر (not لترات). |
| AED | درهم | yes | After a number, always درهم. |
| bottles avoided | العبوات التي تجنّبتموها | | |
| counter / on-trip counter | عدّاد / عدّاد الرحلة | yes | |
| fill from a jug (one tap on the jug counter) | تعبئة | | Plural: تعبئات. The same word as a jug refill. |
| Add one / Undo (counter buttons) | أضف واحدة / تراجع | | Feminine واحدة, because both things counted (عبوة، تعبئة) are feminine. |
| guess (rough guess) | تخمين (تخمين تقريبي) | yes | Never تقدير for the family's guess. |
| rubbish / rubbish count | القمامة / عدّ القمامة | yes | The family's own rubbish. |
| count them | عدّوها | yes | |
| consent | الموافقة | yes | |
| parent or guardian | وليّ الأمر | yes | |
| school test | تجربة مدرسية | yes | "Test" is always تجربة. |
| example data / example mode | بيانات مثال / وضع المثال | | For `?demo=1`. |
| How sure are you? | ما مدى تأكدكم؟ | yes | |
| I counted them / good guess / rough guess | عددناها / تخمين جيد / تخمين تقريبي | yes | |
| weather / normal winter day / hot day | الطقس / يوم شتوي عادي / يوم حار | yes | Over 30 °C: أكثر من 30 درجة مئوية. |
| cooking / washing / wudu | الطبخ / الغسل / الوضوء | | |
| juice, laban, soft drinks | العصير، اللبن، المشروبات الغازية | yes | |
| Send results to the team | إرسال النتائج إلى الفريق | yes | |
| Copy as a spreadsheet row | نسخ كسطر في جدول | yes | |
| Start this trip | ابدأ هذه الرحلة | yes | |
| Delete all my data | احذف كل بياناتي | yes | |
| Sources | المصادر | yes | |
| team choice | اختيار الفريق | | |
| Language / English / Arabic | اللغة / English / العربية | | Each language's name is written in its own language. |

## Names

| English | Arabic |
|---|---|
| WHO | منظمة الصحة العالمية |
| WHO Technical Note 9 | المذكرة الفنية 9 لمنظمة الصحة العالمية |
| Carrefour UAE | كارفور الإمارات |
| Amazon.ae | أمازون الإمارات |
| WhatsApp | واتساب |
| Tatweer Hackathon | هاكاثون تطوير |
| Track 1: Environment | المسار الأول: البيئة |
| Al Dhafra, Liwa, Tal Moreeb | الظفرة، ليوا، تل مرعب |
| GitHub | GitHub (kept in English) |

## Words in the features

Each feature keeps its Arabic in `src/features/<id>/strings.ar.js`, using the same words as the core app. A test (`tests/arabic.test.js`) fails if a word that is *not* ours comes back: زجاجة for a bottle, عبوة كبيرة for a jug, ادعاء for the claim, سلة النفايات for the rubbish, or English "quotes".

| English | Arabic | Where |
|---|---|---|
| other drinks (juice, soda) | مشروبات أخرى (عصير، مشروبات غازية) | Count rubbish |
| Where do you usually camp? | أين تخيّمون عادةً؟ | Last trip |
| elsewhere in Al Dhafra | مكان آخر في منطقة الظفرة | Last trip, Count rubbish |
| °C after a number | °م (joined to the number by a no-break space) | Plan |
| share card (picture) | صورة للمشاركة | Share card |
| tabs: Plan / Camp / Result | الخطة / المخيم / النتيجة | Bottom of every screen |
| Tap each time | اضغطوا كل مرة | Camp |
| Filled from a jug / Opened a small bottle | تعبئة من الجالون / فتح عبوة صغيرة | Camp |
| Trip finished | انتهت الرحلة | Camp |
| I don't remember | لا نتذكر | Last trip |
| We didn't count | لم نعدّها | Count rubbish |
| Count rubbish at a spot | عدّ القمامة في مكان عام | Menu |
| bags / food packs / charcoal and wood / other | أكياس / أغلفة طعام / فحم وحطب / غير ذلك | Count rubbish |
| Example data (the strip at the top) | بيانات مثال | `?demo=1` |
| Check a water order / group trip | التحقق من طلب الماء / رحلة جماعية | Check an order |
| Enough water / Too little / More than needed | الماء كافٍ / الماء غير كافٍ / أكثر من الحاجة | Check an order |
| refill point / refill map (next) | نقطة تعبئة / خريطة نقاط التعبئة | Not built yet |

Names that stay in Latin letters inside Arabic text: Refill Camp, TechNebula, trip codes like RC-4F7K and spot counts like LC-4F7K.

## Questions for the fluent reviewer

1. **Counter labels.** فُتحت عبوة ماء بلاستيكية صغيرة and مُلئ كوب أو قارورة من جالون كبير follow the tester sheet. Would فتحنا عبوة... and ملأنا كوبًا... sound more natural?
2. **"Claim".** Is الفرضية right for families, or is الهدف (the goal) friendlier?
3. **Counts written as units.** Is `48 عبوة صغيرة` (singular after any number, as on shop labels) fine in an app, or should we use the label form everywhere?
4. **Jug.** Is جالون the word Emirati families use for the 5-gallon water jug? (Other options: قارورة ماء كبيرة، غالون.)
5. **Tatweer.** The consent form writes "هاكاثون Tatweer"; the app writes هاكاثون تطوير. Which one does the team want?
6. **Headings font.** Titles use Reem Kufi. Are they easy to read on a phone in the sun?
7. **Printed sheets.** `evidence/tester-sheet.md` and `evidence/consent.md` now quote the app's Arabic labels in their Arabic parts. Please check those too.
8. **Version 2 words.** The app is now three tabs: الخطة، المخيم، النتيجة. Please check the new short words: «اضغطوا كل مرة» (Tap each time), «فتح عبوة صغيرة» (Opened a small bottle), «لم نعدّها» (We didn't count) and the six kinds of rubbish below.
