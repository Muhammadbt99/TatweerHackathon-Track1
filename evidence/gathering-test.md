# Gathering test: do jugs cut the bottles?

**Status: planned. No results yet.** Results go in [gathering-results.csv](gathering-results.csv).

We compare two real gatherings of the same kind:

1. **Normal gathering, Fri 11 or Sat 12 Dec 2026.** Drinks as usual.
2. **Jug gathering, Sun 13 or Mon 14 Dec 2026.** Drinking water comes from the Refill Camp kit: big refillable jugs, a pump and reusable cups.

About the same people, for about the same time. At both, the team counts what is thrown away.

**The most important rule: at the first gathering, do not nudge anyone to use fewer bottles.** No talk about bottles, no signs, no jugs. A nudge would make the result worthless.

---

## 1. The claim and the pass rules

**Approved by the team on 10 Dec 2026, before the first gathering.** We will not change them after seeing a result. Every rule and number here is our own choice.

> "At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."

- **Per person** = water bottles thrown away ÷ people at the gathering.
- **One pair held** if the jug gathering's water bottles per person are **at most half** of the normal gathering's.
- **Nothing to cut:** if the normal gathering threw away 0 water bottles, that pair "could not be tested". It is never a pass.

**The verdict**

| What we have | What we say |
|---|---|
| **1 complete pair** | "Held in our only pair (early evidence)" or "did not hold in our only pair". We never call 1 pair "supported". |
| **2 or more complete pairs, every one held** | Supported |
| **2 or more complete pairs, any one did not hold** | Failed. We report it, and what we think happened. |
| **Anything else** (no complete fair pair, or 0 water bottles at every normal gathering) | Could not be tested |

**What counts**

- **Water bottles:** empty single-use plastic water bottles of any size, **1 each**. A 1.5 L bottle counts as 1. An opened bottle left behind counts too. Only these decide the claim.
- **Other drinks:** empty juice, soda, laban and other drink bottles and cans. Extra information only.
- **Don't count:** unopened bottles, glass, or the big jugs.

**What makes a pair fair**

- The same kind of gathering (an outing with an outing, a majlis with a majlis), with 10 people or more.
- A similar number of people: the difference is no more than a third of the bigger one (15 and 20 is fine, 10 and 25 is not).
- A similar length (within about 1 hour), similar weather and similar food.
- The same rubbish bags, the same counting method and the same counter.
- The only change is the jugs, the pump and the cups, and a small sign.

A pair that breaks a rule stays in the results, marked "not a fair pair", and does not count toward the verdict.

---

## 2. Before

- [ ] Pick the two gatherings and the host. Send the permission message (section 5) for **both**.
- [ ] Ask the host to serve drinks exactly as usual at the first one, and **not to tell guests** what we count until both are finished.
- [ ] Choose one team member to count at both.
- [ ] **Order the jugs with the app:** open **Plan**, set **People** and **1** day, choose the weather, then open **Adjust** and untick "Cooking" and "Washing and wudu" if the jugs are only for drinking. Write down the number of big jugs. You don't need to press "Start trip".
- [ ] Get the jugs filled, plus a pump and washable cups. **An adult lifts the jugs:** a full one weighs about 19 kg.

## 3. On the day

| | First gathering (normal) | Second gathering (jugs) |
|---|---|---|
| Drinks | As the host always does | The same, plus the jugs on a table in the shade, with a pump and cups |
| Sign | None | The small sign below |
| Rubbish bags | Plain bags, no label | The same plain bags, no label |
| What we say about bottles | Nothing | Nothing. Never ban or hide bottles. |

If a guest asks what we are doing, tell the truth: "We are counting rubbish for a school project. No names."

Use washable cups, or people's own bottle or flask. If throwaway cups are used, count them and write it in the notes: swapping plastic bottles for plastic cups is not a win.

**The sign** (the Arabic is a draft and needs a fluent check):

> **Drinking water here.** Fill your cup from the big jug.

<div dir="rtl" lang="ar">

> **ماء الشرب هنا.** املؤوا أكوابكم من الجالون الكبير.

</div>

## 4. At the end of both gatherings: count

**An adult helps. Wear gloves. Don't touch glass, needles or anything you don't recognise.**

1. Before any rubbish leaves, gather all the bags. Walk around for 5 minutes and pick up any bottles.
2. Count on paper:

| | Number |
|---|---|
| Small plastic **water bottles** | |
| Juice, soda and other drink bottles and cans | |
| Bags | |
| Food packs | |
| Charcoal and wood | |
| Other | |
| **People** (heads at the busiest moment, no names) | |
| **Hours,** start to end | |

3. Lay the water bottles in rows of 10 and take one photo. **No faces, no people, no car number plates.** Upload a screenshot of the photo, so it carries no location. Name it like `G-01-water.jpg`, in `evidence/photos/`.
4. If you saw people take bottles home, write it in the notes.
5. Add the row to [gathering-results.csv](gathering-results.csv) the same day.

| Column | What to write |
|---|---|
| `test_id` | `G-01` (normal), `G-02` (jugs) and so on |
| `date` | `YYYY-MM-DD` |
| `type` | `baseline` (normal gathering) or `jugs` |
| `place_type` | `desert-outing`, `majlis`, `sports-practice`, `school-event` or `other` |
| `people`, `hours` | Heads at the busiest moment; length, like `3` or `2.5` |
| `jugs` | Big jugs put out (`0` at the normal gathering) |
| `water_bottles_thrown` | **The main number** |
| `other_drinks` | Juice, soda and other drink bottles and cans |
| `comparison_test_id` | The other gathering's `test_id` |
| `notes_without_names` | The other rubbish counts, weather, jugs planned and brought, cups used, "not a fair pair" if so. No names. Put it in double quotes if it has a comma. |

**Change %** = (jug per person − normal per person) ÷ normal per person × 100. Drop the decimals toward zero: −49.9 becomes −49, never −50.

---

## 5. Permission message for the host

> Assalamu alaikum. We are Muhammad and Abdullah from TechNebula, a school team at GEMS Westminster School Sharjah in the Tatweer Hackathon. May we count the empty bottles and other rubbish, and how many people came, at the end of two gatherings: [first gathering, date] and [second gathering, date]? At the second one we will also bring big water jugs, a pump and cups.
>
> Please serve drinks exactly as you normally do, and please don't tell guests what we are counting until both are finished, because that could change the result. We write no names, take no photos of people, and publish only numbers. You can say no or stop at any time. Our supervisor is [SUPERVISOR] ([SUPERVISOR CONTACT]). Thank you!

**العربية** (مسودة، تحتاج إلى مراجعة من متحدث يتقن العربية)

<div dir="rtl" lang="ar">

> السلام عليكم. نحن محمد وعبدالله من فريق TechNebula، فريق مدرسي من GEMS Westminster School Sharjah، ونشارك في هاكاثون تطوير. هل تسمحون لنا بعدّ العبوات الفارغة وباقي القمامة، وعدد الأشخاص الذين حضروا، في نهاية مناسبتين: [المناسبة الأولى، التاريخ] و[المناسبة الثانية، التاريخ]؟ في المناسبة الثانية سنحضر أيضًا جالونات ماء كبيرة ومضخة وأكوابًا.
>
> نرجو تقديم المشروبات كما تفعلون عادةً، وعدم إخبار الضيوف بما نعدّه حتى تنتهي المناسبتان، لأن ذلك قد يغيّر النتيجة. لا نكتب أي أسماء، ولا نصوّر الأشخاص، وننشر الأرقام فقط. يمكنكم الرفض أو التوقف في أي وقت. المشرف علينا: [SUPERVISOR] ([SUPERVISOR CONTACT]). شكرًا لكم!

</div>

---

## 6. What weakens this test

- **Two gatherings can differ by luck.** One pair is early evidence, not proof.
- **The order.** The jug gathering always comes second, so something else may have changed between the two days.
- **The host knows,** and might serve fewer bottles without meaning to.
- **People take bottles home,** or put them in other bins.
- **The team counts its own test.** Photos help others check us.
- **It tests the whole kit,** not the app alone. The app's part is sizing the order and recording the result.
- **It is not a camping trip,** and probably not in Al Dhafra.

## 7. Results

**To be filled after the gatherings.**

| Pair | Kind of gathering | Normal: people, water bottles, per person | Jugs: people, water bottles, per person | Change % | Held? | Fair pair? |
|---|---|---|---|---|---|---|
| | | | | | | |

- Verdict:
- What we think happened (our opinion):
