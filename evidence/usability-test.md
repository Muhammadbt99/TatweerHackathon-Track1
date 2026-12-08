# Test A: usability test (can people use Refill Camp?)

**Status: planned. No results yet.** Results go in [usability-results.csv](usability-results.csv).

**What this test shows.** It shows whether real people can use Refill Camp without help:

- plan water;
- record a last trip;
- tap the counters;
- finish the After screen;
- understand their result.

This is our test for Milestone 3, "Your working core, tested with at least 2 real people" (Tue 15 Dec 2026, 23:59 UAE).

**What it does not show.** The trips in this test are pretend, so it says **nothing** about our bottle claim. Two other tests cover that:

- the family camping trips (test C, [README.md](README.md)) test the claim;
- the [gathering test](gathering-test.md) (test B) gives separate real bottle counts.

Pretend trips never go into `results.csv`.

---

## 1. The plan

| | |
|---|---|
| **Who** | 5–10 people: classmates, teachers and family members. Try to include some people who camp in the desert, and a mix of ages. Each person says where they usually camp (question 3 in section 5). |
| **When (planned)** | Fri 11 – Mon 14 Dec 2026, after our exams. Test **at least 2 people by Sun 13 Dec**, so Milestone 3 is safe even if some sessions are cancelled. Extra people are welcome until Fri 18 Dec. |
| **Where** | Somewhere quiet: at home or at a relative's majlis. In person only. |
| **How long** | About 15 minutes per person |
| **Team** | One **observer** reads the tasks, keeps time and writes notes. If possible, a second team member hands over the phone and resets it between people. |
| **What you need** | A team **test phone** with Refill Camp opened from its home-screen icon, a stopwatch (a second phone is fine), one printed observer sheet per person (section 4) and a pen |

### Use the normal app, never example mode

- Use the normal app link, **not** `?demo=1`. Example mode never saves, so tasks 2–5 would not work.
- Before the first person, open **Sources**, scroll to "About this app" and write down the **version**. Check the answer key in section 3 on the test phone. If the team has changed the maths since this sheet was written, write the new right answers on your sheet.

### Pretend trips stay pretend

- **Before handing over the phone,** the observer ticks the two Welcome boxes (this is a pretend trip) and opens **Plan your water**.
- If the person presses **"Send results to the team"**, cancel the share. Pretend trips are never added to `results.csv`.
- **After each person:** open **Sources**, press **"Delete all my data"**, and start again from Welcome for the next person.
- If a person prefers to use their own phone, that is fine. Delete the data with them at the end.

### Rules for the observer

- Read the task out loud (or show the task card), start the stopwatch, then **stay quiet**.
- Don't point, explain or help. If they ask, say: "What would you try?"
- Ask them to think out loud: "Please say what you are looking for."
- If they are stuck for 1 minute, or they ask for help, help them and mark the task **help**. Keep the timer running.
- Stop the timer when the "Done means" line in section 3 is true, or when the person says they are finished.
- Write down what confused them, in their own words if you can.
- **Never write a name.** Each person is only a code: `U-01`, `U-02` and so on.
- Count everyone. If someone struggles or stops early, their row stays in the results.

---

## 2. Consent (before you start)

- **No names and no faces.** We write no names and take no photos or videos of people. A screenshot of the app is fine if it shows nothing personal.
- **Adults (18 and over):** read the script below. A spoken "yes" is enough. Tick "consent" on the sheet.
- **Anyone under 18:** a **parent or guardian must say OK first**, in person or by a message to the team. Tick "parent OK" on the sheet. Don't upload the message anywhere.
- **Anyone can stop at any time,** without giving a reason. If they ask, we delete their row.

**Script (read it out):**

> We are TechNebula, a school team from GEMS Westminster School Sharjah, in the Tatweer Hackathon. We want to see if our app, Refill Camp, is easy to use. We are testing the app, not you. It takes about 15 minutes. We write down whether each task worked, how long it took and what was confusing. We don't write your name, and we don't take photos of you. We may quote something you say, without your name. You can stop at any time. Is that OK?

**النص بالعربية** (مسودة، تحتاج إلى مراجعة من متحدث يتقن العربية / draft, needs a fluent check):

<div dir="rtl" lang="ar">

> نحن فريق TechNebula، فريق مدرسي من GEMS Westminster School Sharjah، ونشارك في هاكاثون تطوير. نريد أن نعرف هل تطبيقنا Refill Camp سهل الاستخدام. نحن نختبر التطبيق، ولا نختبركم أنتم. يستغرق الأمر نحو 15 دقيقة. نكتب هل نجحت كل مهمة، وكم استغرقت من الوقت، وما الذي كان مربكًا. لا نكتب أسماءكم، ولا نلتقط لكم صورًا. قد ننقل جملة قلتموها دون ذكر الاسم. يمكنكم التوقف في أي وقت. هل توافقون؟

</div>

---

## 3. The five tasks

First, read the pretend story: **"Imagine your family is going on a desert camping trip. You will use Refill Camp for it."**

If the app asks something that is not in the story, the person can answer however they like.

| # | Task (read it out) | Screen | Done means |
|---|---|---|---|
| 1 | "Plan water for 5 people for 2 days on a hot day." | Plan your water | The plan shows 5 people, 2 days and "Hot day, over 30 °C", and the person tells you how many big jugs to bring. **Answer key (version 1.2.0, both boxes left ticked):** 6 jugs (104.5 L), instead of 90 small 500 ml bottles. |
| 2 | "On your last camping trip you were 4 people, for 2 days. You threw away 40 small water bottles, and you counted them. Record your last trip." | Before you go | People 4, days 2, bottles 40 and "I counted them" are saved. |
| 3 | "On the trip, someone opens 3 small bottles, and you fill cups from the big jug 5 times. Tap the counters. Then tap one bottle too many by mistake, and fix it." | On the trip | The counters show **3** bottles opened and **5** jug fills. |
| 4 | "The trip is over. 5 people came for 2 days. You counted 12 empty water bottles in the rubbish and used 4 big jugs. You did not refill anywhere. Finish the After screen." | After the trip | The person reaches the Results screen with those numbers. They can answer the feedback questions however they like. |
| 5 | "Read your result. Tell me in your own words what it means." | Results | In any words, the person says the family threw away fewer bottles per person per day than last time (the app says 76% fewer) **and** that the 50% goal was met. |

**Task cards in Arabic** (draft, needs a fluent check). Read these if the person prefers Arabic. The app's words are in English for now.

<div dir="rtl" lang="ar">

القصة: «تخيّلوا أن عائلتكم ذاهبة في رحلة تخييم في الصحراء، وستستخدمون Refill Camp لها.»

1. «خطّطوا للماء لـ 5 أشخاص لمدة يومين في يوم حار.»
2. «في رحلة التخييم السابقة كنتم 4 أشخاص لمدة يومين، ورميتم 40 عبوة ماء صغيرة، وقد عددتموها. سجّلوا رحلتكم السابقة.»
3. «أثناء الرحلة، فتح أحدكم 3 عبوات صغيرة، وملأتم أكوابًا من الجالون الكبير 5 مرات. اضغطوا على العدّادين. ثم اضغطوا عبوة زائدة بالخطأ، وصحّحوا ذلك.»
4. «انتهت الرحلة. جاء 5 أشخاص لمدة يومين. عددتم 12 عبوة ماء فارغة في القمامة، واستخدمتم 4 جالونات كبيرة، ولم تعيدوا التعبئة في أي مكان. أكملوا شاشة «بعد الرحلة».»
5. «اقرؤوا نتيجتكم، وأخبروني بكلماتكم ماذا تعني.»

</div>

---

## 4. Observer sheet (print one per person)

| | |
|---|---|
| Person code | U-____ |
| Date | ____ - ____ - 2026 |
| Observer (initials only) | |
| App version (from the Sources screen) | |
| Phone | ☐ Android &nbsp; ☐ iPhone |
| Language the person used | ☐ English &nbsp; ☐ Arabic |
| Age group | ☐ Under 18 &nbsp; ☐ 18 or over |
| Consent | ☐ Spoken yes (18 or over) &nbsp; ☐ Parent OK (under 18) |
| Relation to the team | ☐ Team member's family &nbsp; ☐ Friend &nbsp; ☐ Classmate &nbsp; ☐ Teacher &nbsp; ☐ Other |

| Task | Result: done / help / not done | Time (seconds) | What confused them (their words if you can) |
|---|---|---|---|
| 1. Plan water (5 people, 2 days, hot) | | | |
| 2. Record the last trip | | | |
| 3. Tap the counters and fix a mistake | | | |
| 4. Finish the After screen | | | |
| 5. Explain the result | | | |

- **done** = they did it alone;
- **help** = they did it only after we helped;
- **not done** = they did not finish it.

**One quote** (their exact words, no names): ______________________________________________

---

## 5. Five questions after the test

Ask these at the end and write the answers on the sheet.

1. **How easy was it, from 1 (very hard) to 5 (very easy)?**
2. **Would your family use it on a camping trip?** ☐ Yes &nbsp; ☐ Maybe &nbsp; ☐ No
3. **Where do you usually camp?** ☐ Liwa / Tal Moreeb &nbsp; ☐ Elsewhere in Al Dhafra &nbsp; ☐ Another emirate &nbsp; ☐ We don't usually camp
4. **On a desert trip, how does your family usually carry drinking water?** ☐ Mostly small bottles &nbsp; ☐ Mostly big jugs &nbsp; ☐ Both &nbsp; ☐ Not sure
5. **What one thing would you change in the app?**

**الأسئلة بالعربية** (مسودة، تحتاج إلى مراجعة من متحدث يتقن العربية / draft, needs a fluent check):

<div dir="rtl" lang="ar">

1. **ما مدى سهولة الاستخدام، من 1 (صعب جدًا) إلى 5 (سهل جدًا)؟**
2. **هل ستستخدمه عائلتكم في رحلة تخييم؟** ☐ نعم &nbsp; ☐ ربما &nbsp; ☐ لا
3. **أين تخيّمون عادةً؟** ☐ ليوا / تل مرعب &nbsp; ☐ مكان آخر في منطقة الظفرة &nbsp; ☐ إمارة أخرى &nbsp; ☐ لا نخيّم عادةً
4. **في رحلات الصحراء، كيف تحمل عائلتكم ماء الشرب عادةً؟** ☐ غالبًا عبوات صغيرة &nbsp; ☐ غالبًا جالونات كبيرة &nbsp; ☐ الاثنان &nbsp; ☐ لست متأكدًا
5. **ما الشيء الواحد الذي تغيّرونه في التطبيق؟**

</div>

---

## 6. Recording the results in `usability-results.csv`

Add **one row per person** to [usability-results.csv](usability-results.csv) on the same day. The file starts with its header row only.

| Column | What to write |
|---|---|
| `tester_id` | `U-01`, `U-02` and so on. Never a name. |
| `date` | `YYYY-MM-DD`, for example `2026-12-12` |
| `app_version` | From the Sources screen, for example `1.3.0` |
| `phone` | `android` or `iphone` |
| `language` | `en` or `ar` |
| `age_group` | `under-18` or `18-plus` |
| `consent` | `spoken-yes` (18 or over) or `parent-ok` (under 18). If neither, don't test the person. |
| `relation_to_team` | `team-family`, `friend`, `classmate`, `teacher` or `other` |
| `usually_camp` | `liwa-tal-moreeb`, `al-dhafra-other`, `other-emirate` or `dont-camp` |
| `task1_result` … `task5_result` | `done`, `help` or `not-done` |
| `task1_seconds` … `task5_seconds` | Whole seconds, for example `95` |
| `ease_1_to_5` | `1` to `5` |
| `family_would_use` | `yes`, `maybe` or `no` |
| `carries_water` | `small-bottles`, `big-jugs`, `both` or `not-sure` |
| `change_one_thing` | Their answer to question 5 (text) |
| `confusions` | What confused them, task by task, for example `T1: could not find hot day; T4: missed the jugs box` |
| `quote` | Their exact words, with no names |

**Text and commas.** A comma inside text breaks a CSV file. You can do it either of these ways:

- **Easiest:** type the rows in Google Sheets or Excel, then download as CSV. It adds the quote marks for you.
- **By hand:** put any text that has a comma inside double quotes, like `"too many boxes, I got lost"`. Inside that text, write `'` instead of `"`.

**Never** write names, phone numbers or anything that identifies a person.

### How we report it

We write the results in the README ([section 11](../README.md#11-evidence-and-validation)) and below:

- for each task, **how many people did it alone** ("4 of 6 did task 3 alone"), with the middle (median) time;
- the middle (median) ease score, and how many said their family would use it;
- where people usually camp (for example "3 of 6 usually camp in Liwa / Tal Moreeb");
- the confusions that came up more than once, and **what we changed in the app because of them**, with the date.

**Our target (draft, team to approve; a team choice, not a fact):** a task is "easy enough" if at least 4 out of 5 people (80%) do it alone. Any task below that is a problem we fix, and we say which one. We report every person we tested, including people who struggled.

### Results

**To be filled after the sessions (planned 11–14 Dec 2026).**

| Task | Did it alone | Needed help | Not done | Median time (s) |
|---|---|---|---|---|
| 1. Plan water | | | | |
| 2. Record the last trip | | | | |
| 3. Tap the counters | | | | |
| 4. Finish the After screen | | | | |
| 5. Explain the result | | | | |

- People tested: To be filled after the sessions
- Median ease (1–5): To be filled after the sessions
- Family would use it (yes / maybe / no): To be filled after the sessions
- Where they usually camp: To be filled after the sessions
- What we changed because of this test: To be filled after the sessions
