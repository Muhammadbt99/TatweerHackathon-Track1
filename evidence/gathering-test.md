# Test B: refill gathering test (real bottle counts at a gathering)

**Status: planned. No results yet.** Results go in [gathering-results.csv](gathering-results.csv).

**What this test shows.** It compares two real gatherings of the same kind:

- one where drinking water comes from big refill jugs planned with Refill Camp;
- one without jugs.

At both we count the single-use plastic water bottles thrown away. This gives us **real bottle numbers**, counted by the team, in one day, without waiting for a camping trip.

**What it does not show.** It does **not** test our family claim. Only the family camping trips (test C, [README.md](README.md)) do that. It also tests the whole jug set-up (jugs, cups and a sign), not the app alone. The app's part is planning how much water and how many jugs to bring.

---

## 1. The draft claim for this test

**Draft, team to approve.** Once the team approves it, write the date here and in the tester log, **before the first gathering**: [DATE APPROVED]

> "At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."

**Words explained**

- **Per person** = water bottles thrown away ÷ the number of people at the gathering.
- **Baseline gathering** = the gathering without jugs. It is the starting number we compare against.
- **Jug gathering** = the gathering with big jugs, cups and a sign.
- **A pair** = one baseline gathering and one jug gathering that are similar enough (section 4).

**Pass or fail (draft, team to approve: every rule and number in this file is a team choice until the team approves it)**

- **For one pair,** the claim **held** if the jug gathering's water bottles per person are **at most half** of the baseline gathering's.
- If the baseline gathering threw away **0** water bottles, there was nothing to cut. That pair is **"could not be tested"**. It is never a pass.
- **Overall verdict:**
  - **supported:** at least 2 complete pairs, and **every** complete pair held;
  - **failed:** **any** complete pair did not hold. We report it, and what we think happened;
  - **with only 1 complete pair:** we write "held in our only pair (early evidence)" or "did not hold in our only pair". We never call 1 pair "supported";
  - **could not be tested:** anything else, for example no complete fair pair, or every baseline gathering had 0 water bottles.

**What we count** (the same rule as the family test)

- **Only water bottles count toward the claim.** Empty single-use plastic water bottles of any size count as **1 each**: 200 ml, 330 ml, 500 ml and 1.5 L. A 1.5 L bottle counts as 1.
- **Other drinks are counted separately** in `other_drinks`, as extra information. They **never** change the claim. This means empty juice, soda, laban and other drink bottles and cans.
- **Don't count** unopened bottles, glass, or the big refillable jugs.

---

## 2. Which gatherings work

Any gathering that happens twice in a similar way, or two similar gatherings at the same time.

| Kind of gathering | Notes |
|---|---|
| A family or friends' **desert outing** | The closest match to our users. Best choice. |
| A **majlis** evening | Easy to repeat a week later with the same people |
| A **sports practice** | The same team, the same place, every week |
| A **school event** | Only if one is possible. Exams run 8–10 Dec, Thu 10 Dec is the last day of term, and the winter break runs Mon 14 Dec – Sun 3 Jan. So there is no normal school day for a big school test before 15 Dec, and probably no school event before the Final on 19 Dec. A school pair after the break can still be added as extra evidence. |

**Size (team choice; draft, team to approve):** 10 people or more at each gathering, so that a few bottles don't decide the result.

**When (planned):**

- baseline gatherings: Fri 11 – Mon 14 Dec 2026;
- jug gatherings: Sat 12 – Fri 18 Dec 2026;
- or both on the same day (option 2 below).

Rows must be in the file by Fri 18 Dec, night, to be in the Final on Sat 19 Dec.

---

## 3. The protocol, step by step

### Before: choose the pair

- **Option 1 (one group, twice):** the same group meets twice, for example two practices a week apart. The first time is normal (baseline). The second time has jugs.
- **Option 2 (two groups, same time):** two similar groups meet on the same day. One gets jugs, the other doesn't.
- Get the host's permission for **both** gatherings first (section 6).
- Give each gathering a code: `G-01`, `G-02` and so on. Write each one's partner in `comparison_test_id`.
- Agree who counts. **The same team member counts at both gatherings,** in the same way.

### At both gatherings: the same rubbish set-up

- Put out one clearly marked bag: **"Empty bottles here / العبوات الفارغة هنا"**.
- Don't talk to the guests about bottles, beyond what the host agreed to.

### At the baseline gathering

- The host serves drinks **as they normally do**. Change nothing else.

### At the jug gathering: jugs, cups and a sign

1. **Plan with Refill Camp.** On **Plan your water**:
   - enter the number of people expected;
   - enter **1 day** (the shortest the app allows) and the weather;
   - untick "We'll cook with this water" and "Washing hands, dishes and wudu" if the jugs are only for drinking.

   Note the jugs the plan says. The plan is for a whole day, so for a short gathering the host may bring fewer. Write down how many were brought, and why, in `notes_without_names`.
2. **Set up the jugs** on a table in the shade, with a tap or a pump.
3. **Cups.** Washable cups are best, or people can use their own bottle or flask. If you must use throwaway cups, use paper ones and count how many were used (write it in the notes). Swapping plastic bottles for plastic cups is not a win.
4. **Put up the sign** next to the jugs (text below).
5. **Don't ban or hide bottles.** If guests bring their own water bottles, that is fine. They are counted like any other.

**The sign** (print it big; the Arabic is a draft and needs a fluent check):

> **Drinking water here.**
> Fill your cup from the big jug.
> Fewer plastic bottles in our desert.

<div dir="rtl" lang="ar">

> **ماء الشرب هنا.**
> املأ كوبك من الجالون الكبير.
> عبوات بلاستيكية أقل في صحرائنا.

</div>

### At the end of both gatherings: count

1. **Before any rubbish leaves,** collect the "Empty bottles here" bag and the general rubbish bags. Then walk around the area for 5 minutes and pick up any bottles.
2. **Sort and count:**
   - **water bottles** (any size, 1 each) go in `water_bottles_thrown`;
   - **other drinks** (juice, soda, laban, other bottles and cans) go in `other_drinks`;
   - an opened bottle that was left behind counts, even if it is half full;
   - a bottle someone took home is not counted. If you saw people take bottles home, write it in the notes.
3. **Count the people.** Count heads at the busiest moment, with no names. Write the number in `people`, and how you counted in the notes.
4. **Write down the hours,** from the start to the end of the gathering.
5. **Photos (optional, but they help):**
   - lay the counted water bottles out in rows of 10 on the ground and take one photo; do the same for the other drinks;
   - **no faces, no people, no car number plates,** and nothing with a name on it;
   - remove location data before uploading (the simplest way is to upload a screenshot of the photo);
   - name the files by code, for example `G-01-water.jpg` and `G-01-other.jpg`, and put them in `evidence/photos/`.
6. **Add the row** to [gathering-results.csv](gathering-results.csv) on the same day (section 7).

---

## 4. What makes the comparison fair

These are **team choices** (draft, team to approve). They are fixed before the first gathering:

- **The same kind** of gathering: an outing with an outing, a majlis with a majlis.
- **A similar number of people.** The difference is no more than a third of the bigger one. For example, 15 and 20 is fine, but 10 and 25 is not.
- **A similar length:** within about 1 hour of each other.
- **Similar weather and similar food.** Salty food or a hot day means more drinking.
- **The same rubbish bag, the same counting method and the same counter** at both gatherings.
- **The only change** is the jugs, the cups and the sign.

A pair that breaks one of these rules stays in the results file. We mark it "not a fair pair" in the notes, and it does **not** count toward the verdict. We say so in the results.

## 5. What weakens it (we report these honestly)

- **Different guests,** or a different mood on the day.
- **People take bottles home,** or throw them in other bins, so they are never counted.
- **Guests bring their own bottles.** This is real life, so we count them anyway.
- **The host knows about the test** and may serve fewer bottles even at the baseline gathering.
- **The jugs are new and exciting** the first time. That might not last.
- **Throwaway cups** replace some plastic bottles with other rubbish. We record the cups.
- **Small numbers.** With 1 or 2 pairs, the result shows whether the idea can work, not how well it works everywhere.
- **The team counts its own test.** Photos of the counted bottles help others check our work.
- **A gathering is not a camping trip.** This test supports the jug idea, but it does not prove the family claim.

---

## 6. Permission message (for a host or the school)

Send this before the gathering. The Arabic is a draft and needs a fluent check. Fill in the brackets.

**English**

> Assalamu alaikum. We are Muhammad and Abdullah from TechNebula, a school team at GEMS Westminster School Sharjah in the Tatweer Hackathon. We are testing whether big refillable water jugs mean fewer plastic water bottles thrown away. At your [gathering] on [date], may we:
> 1. put out a bag for empty bottles, and count the empty bottles at the end;
> 2. [jug gathering only] set up big water jugs, cups and a small sign;
> 3. take photos of the counted bottles only, never of people?
>
> We write no names, take no photos of people, and publish only the numbers. You can say no or stop at any time. Our supervisor is [SUPERVISOR] ([SUPERVISOR CONTACT]). Thank you!

**العربية** (مسودة، تحتاج إلى مراجعة من متحدث يتقن العربية)

<div dir="rtl" lang="ar">

> السلام عليكم. نحن محمد وعبدالله من فريق TechNebula، فريق مدرسي من GEMS Westminster School Sharjah، ونشارك في هاكاثون تطوير. نختبر هل يقلّ عدد عبوات الماء البلاستيكية التي تُرمى عندما يُقدَّم الماء في جالونات كبيرة قابلة لإعادة التعبئة. في [المناسبة] يوم [التاريخ]، هل تسمحون لنا بما يلي:
> 1. وضع كيس للعبوات الفارغة، وعدّ العبوات الفارغة في النهاية؛
> 2. [في مناسبة الجالونات فقط] وضع جالونات ماء كبيرة وأكواب ولافتة صغيرة؛
> 3. تصوير العبوات بعد عدّها فقط، وعدم تصوير الأشخاص أبدًا؟
>
> لا نكتب أي أسماء، ولا نصوّر الأشخاص، وننشر الأرقام فقط. يمكنكم الرفض أو التوقف في أي وقت. المشرف علينا: [SUPERVISOR] ([SUPERVISOR CONTACT]). شكرًا لكم!

</div>

---

## 7. Recording the results in `gathering-results.csv`

Add **one row per gathering**. The file starts with its header row only.

| Column | What to write |
|---|---|
| `test_id` | `G-01`, `G-02` and so on |
| `date` | `YYYY-MM-DD` |
| `type` | `baseline` (no jugs) or `jugs` |
| `place_type` | The kind of gathering: `desert-outing`, `majlis`, `sports-practice`, `school-event` or `other` |
| `people` | Head count at the busiest moment |
| `hours` | From the start to the end, for example `3` or `2.5` |
| `jugs` | Big jugs put out (`0` at a baseline gathering) |
| `water_bottles_thrown` | Empty single-use plastic water bottles counted at the end (**the main measure**) |
| `other_drinks` | Empty juice, soda, laban and other drink bottles and cans (extra information only) |
| `comparison_test_id` | The `test_id` of the other gathering in the pair |
| `notes_without_names` | Weather, cups used, jugs planned vs brought, how people were counted, anything unusual, "not a fair pair" if so. **No names.** Put the text in double quotes if it has a comma. |

**Working out a pair** (copy the method in the family test). Use the unrounded numbers and round only at the end:

- **per person** = `water_bottles_thrown` ÷ `people`, written to 2 decimals;
- **change %** = (jug per person − baseline per person) ÷ baseline per person × 100, then **drop the decimals, rounding toward zero**: −66.7 becomes −66, and −49.9 becomes −49, never −50. A negative number means fewer bottles;
- **held** = `yes` if jug per person ≤ 0.5 × baseline per person, otherwise `no`. Leave it blank if the baseline had 0 water bottles.

### Results

**To be filled after the gatherings (planned 11–18 Dec 2026).**

| Pair | Kind of gathering | Baseline: people, water bottles, per person | Jug gathering: people, water bottles, per person | Change % | Held? | Other drinks (baseline / jugs) | Fair pair? |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
| | | | | | | | |

- Complete pairs: To be filled after the gatherings
- Pairs where the claim held: To be filled after the gatherings
- Verdict (supported / failed / early evidence from 1 pair / could not be tested): To be filled after the gatherings
- What we think happened (our interpretation, labelled as such): To be filled after the gatherings
