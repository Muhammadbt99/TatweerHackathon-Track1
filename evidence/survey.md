# Survey: what do camping families leave, see and drink?

**Status: planned. No results yet.** Results go in [survey-results.csv](survey-results.csv).

We will try to ask about **10 families who camp**, 11 to 14 Dec 2026. Five questions, about one minute. One adult answers for each family.

**What it can't show.** It is **not a count of rubbish**. It can't prove that bottles are the main rubbish at camps. It is a small group of people we could reach, answering from memory.

## How to ask

1. **Adults only, and no names.** Never save the person's name or phone number with the answers.
2. **Send Part 1. Wait for the reply. Then send Part 2.** Part 2 talks about water and jugs, so seeing it early could change the Part 1 answers. In person, read Part 1 out first.
3. **Don't explain our project first,** and don't say which answers we hope for. If they ask, tell them after Part 2.
4. If they answer "D. We don't usually camp" to question 1, say thank you and stop.
5. Ask whoever camps, not only people who like our idea.

---

## English: copy and paste into WhatsApp

**Part 1**

> Hi! We are two students from GEMS Westminster School Sharjah, doing a one-minute school survey about camping. For adults (18+) only. No names, and you can skip any question. We only publish the totals. Please reply like this: 1A 2BC 3E. Two more questions after that. Thank you!
>
> *1. Where do you usually camp?*
> A. Liwa / Tal Moreeb
> B. Elsewhere in Al Dhafra
> C. Another emirate
> D. We don't usually camp
>
> *2. What rubbish do you SEE most often, left at camping places? (up to 3)*
> A. Bags
> B. Charcoal and wood
> C. Food packs
> D. Juice and soda bottles or cans
> E. Water bottles
> F. Something else
> G. I see little or no rubbish
>
> *3. What does YOUR group throw away most on a trip? (up to 3)*
> A. Bags
> B. Charcoal and wood
> C. Food packs
> D. Juice and soda bottles or cans
> E. Water bottles
> F. Something else
> G. I don't know

**Part 2** (only after they answer Part 1)

> Thank you! Last two:
>
> *4. What do you mostly drink water from at camp?*
> A. Small bottles
> B. Big bottles (1.5 L or more)
> C. Big refillable jugs
> D. A mix
> E. Something else
>
> *5. If you could borrow a free kit for your next trip (two big refillable water jugs, a pump and cups), would you?*
> A. Yes
> B. Maybe
> C. No
> D. We already use jugs

---

## العربية: للنسخ واللصق في واتساب

**مسودة: تحتاج إلى مراجعة من متحدث يتقن العربية.** The letters match the English ones: أ=A, ب=B, ج=C, د=D, هـ=E, و=F, ز=G.

<div dir="rtl" lang="ar">

**الجزء 1**

> السلام عليكم! نحن طالبان من GEMS Westminster School Sharjah، ونجري استبيانًا مدرسيًا عن التخييم يستغرق دقيقة واحدة. للبالغين فقط (18 سنة فأكثر). بدون أسماء، ويمكنكم ترك أي سؤال. ننشر المجاميع فقط. يُرجى الرد بهذا الشكل: 1أ، 2ب ج، 3هـ. ثم سؤالان أخيران. شكرًا لكم!
>
> *1. أين تخيّمون عادةً؟*
> أ. ليوا / تل مرعب
> ب. مكان آخر في منطقة الظفرة
> ج. إمارة أخرى
> د. لا نخيّم عادةً
>
> *2. ما أكثر القمامة التي ترونها متروكة في أماكن التخييم؟ (حتى 3 إجابات)*
> أ. أكياس
> ب. فحم وحطب
> ج. أغلفة طعام
> د. عبوات أو علب عصير ومشروبات غازية
> هـ. عبوات ماء
> و. شيء آخر
> ز. لا أرى قمامة، أو أرى القليل
>
> *3. ما أكثر ما ترميه مجموعتكم في الرحلة؟ (حتى 3 إجابات)*
> أ. أكياس
> ب. فحم وحطب
> ج. أغلفة طعام
> د. عبوات أو علب عصير ومشروبات غازية
> هـ. عبوات ماء
> و. شيء آخر
> ز. لا أعرف

**الجزء 2** (بعد أن يجيبوا عن الجزء 1 فقط)

> شكرًا لكم! آخر سؤالين:
>
> *4. من أين تشربون الماء غالبًا في المخيم؟*
> أ. عبوات صغيرة
> ب. عبوات كبيرة (1.5 لتر أو أكثر)
> ج. جالونات كبيرة قابلة لإعادة التعبئة
> د. خليط منها
> هـ. شيء آخر
>
> *5. لو أمكنكم استعارة مجموعة مجانية في رحلتكم القادمة (جالونا ماء كبيران قابلان لإعادة التعبئة، ومضخة وأكواب)، فهل تستعيرونها؟*
> أ. نعم
> ب. ربما
> ج. لا
> د. نستخدم الجالونات أصلًا

</div>

---

## Writing down the answers

One row per family in [survey-results.csv](survey-results.csv), the same day. Use the letters A to G. If someone picks more than one, write them like `B;C`. Leave a skipped question blank.

| Column | What to write |
|---|---|
| `survey_id` | `S-01`, `S-02` and so on. Never a name. |
| `date` | `YYYY-MM-DD` |
| `language` | `en` or `ar` |
| `asked_how` | `whatsapp` or `in-person` |
| `q1_usually_camp` | `A` to `D` |
| `q2_rubbish_seen` | Up to 3 letters, `A` to `G` |
| `q3_rubbish_own` | Up to 3 letters, `A` to `G` |
| `q4_drink_from` | `A` to `E` |
| `q5_would_borrow` | `A` to `D` |
| `notes_without_names` | What "something else" was, or anything useful. No names. Use double quotes if it has a comma. |

**Reporting.** We count only families who camp (not D in question 1). We say "4 of 10 families", not just a percentage. We also say how many we asked who did not answer. If few families name water bottles in questions 2 and 3, we say that plainly, because it weakens our idea.

## Results

**To be filled after the survey.**

| Question | A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|---|
| 1. Usually camp | | | | | – | – | – |
| 2. Rubbish they see | | | | | | | |
| 3. Rubbish they throw away | | | | | | | |
| 4. Drink from | | | | | | – | – |
| 5. Would borrow | | | | | – | – | – |

- Families asked, families who answered, families who camp:
- What we learned, and what we still don't know:
