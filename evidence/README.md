# Test protocol: does Refill Camp cut plastic bottles?

This folder holds our real-world tests: the step-by-step plans, the consent form, the tester sheet, the results and the feedback.

**Results status: To be filled after the tests (planned 11–18 Dec 2026).**

**We run three tests.** Each one shows something different:

| Test | What it shows | Plan | Results file |
|---|---|---|---|
| **A. Usability** | 5–10 people (classmates, teachers and family members) plan a pretend family desert trip in the app. It shows whether people can use the app, and it is our test for Milestone 3. It does **not** test the bottle claim. | [usability-test.md](usability-test.md) | [usability-results.csv](usability-results.csv) |
| **B. Refill gathering** | A real gathering with big jugs and cups planned with Refill Camp, compared with a similar gathering without jugs. It gives real bottle counts for its own draft claim, not for the family claim. | [gathering-test.md](gathering-test.md) | [gathering-results.csv](gathering-results.csv) |
| **C. Family camping trips** | Families use the app on a real desert trip. This is the **only** test of our family claim. It depends on families' own trip plans, so we treat it as a bonus: if fewer than 2 families finish, the family claim is reported as "could not be tested". It is described in this file. | This file | `results.csv` |

| File | What it is |
|---|---|
| `README.md` (this file) | The three tests, and the family-trip protocol (test C) step by step, with its results |
| [usability-test.md](usability-test.md) | Test A: plan, consent script, observer sheet and questions |
| [usability-results.csv](usability-results.csv) | Test A results: one row per person (header row only until the test) |
| [gathering-test.md](gathering-test.md) | Test B: protocol, draft claim and permission message (English and Arabic) |
| [gathering-results.csv](gathering-results.csv) | Test B results: one row per gathering (header row only until the test) |
| [consent.md](consent.md) | Consent form for parents or guardians (English and Arabic). Print it. Signed copies are **never** uploaded. |
| [tester-sheet.md](tester-sheet.md) | Instructions for families (English and Arabic). Sheet A is for app families, Sheet B is a paper form for the comparison family. |
| `results-template.csv` | The spreadsheet header only. Do not edit it; a test checks it. |
| `results.csv` | Our real results: a copy of the template with one row per family |
| [feedback.md](feedback.md) | Families' own words, copied exactly |
| `photos/` | Photos of jugs and counted bottles, with no faces |

---

## 1. What we are testing

> "A family camping with Refill Camp throws away at least 50% fewer single-use plastic bottles per person per day than on their last trip."

**Words explained**

- **Per person per day** = bottles ÷ (people × days). This makes big and small families, and long and short trips, comparable.
- **Baseline** = the starting number we compare against: the family's bottles per person per day on their **last** camping trip.
- **App family** = a family that uses Refill Camp on this trip.
- **Comparison family** = a family that camps normally, *without* the app. If their bottles drop just as much, the app is probably not the reason. (Scientists call this a "control".)
- **Falsifiable** = a test could show the claim is wrong. This protocol is written so that it can.

---

## 2. Rules we fixed before the test

These are **team protocol choices**. We wrote them down on [DATE RULES WRITTEN], before the trips. The GitHub history of this file shows the date. We will not change them after seeing any results.

1. **What counts as a bottle.** We count empty single-use plastic **water** bottles of any size smaller than a big jug: 200 ml, 330 ml, 500 ml and 1.5 L all count as **1 bottle each**. We do **not** count juice, laban or soft-drink bottles, cans, glass, or the big refillable jugs. The same rule applies to the last trip and to this trip. This means our claim's "single-use plastic bottles" is measured as small plastic **water** bottles. **Other drinks** (juice, soda and laban bottles and cans) are recorded separately as extra information: in the app's optional other-drinks count, or on the "Other drinks" line of the tester sheet. They never change `claim_held`.
2. **The main measure** is the number of empty small plastic water bottles counted in the rubbish at the end of the trip (`bottles_in_rubbish`). If a family could not count them, we use the app's "Small plastic WATER bottle opened" counter instead and mark the row `count_source = counter`.
3. **The baseline is entered before the family leaves**, on the "Before you go" screen (or on Sheet B for the comparison family). It is never changed afterwards. If a family forgets and fills it in after the trip, we keep the row but write "baseline entered after the trip" in the tester log.
4. **Pass or fail for one family.** The claim **held** for a family if this trip's bottles per person per day is **at most half** of the last trip's (`claim_held = yes`).
5. **A blank is not a pass.** If the baseline is 0 or missing, `claim_held` is blank. That means "could not be tested", and we report it that way.
6. **The overall verdict.** We report "X of N app families met the claim", where N is **every app family that started**, including those that did not finish. The verdict is one of three:
   - **Supported:** at least 2 finished app families have `claim_held = yes`, **and** no finished app family has `claim_held = no`.
   - **Failed:** **any** finished app family has `claim_held = no`.
   - **Could not be tested:** anything else. For example, fewer than 2 finished families had a baseline we could use.

   Finished families with a blank `claim_held` are listed as "could not be tested". They never count as a pass.

   **In short:** the claim is supported only if at least 2 finished app families meet it and no finished family fails it. Any failure is reported honestly.
7. **The comparison check.** If the comparison family's bottles per person per day also fall by 50% or more, we say clearly that the drop may not be caused by the app.

---

## 3. Who we test with

- **At least 2 app families.** Aim for 3–4, so that at least 2 finish.
- **Ideally 1 comparison family** that camps normally without the app.
- **Who can take part:** UAE families who camp in the desert and are already planning a trip between Fri 11 and Fri 18 Dec 2026 (the weekend after our exams, then the winter break), or later during the festival. They must have camped before, and must have used small plastic water bottles on their last trip. A family that already uses only jugs cannot show a drop, so they cannot test this claim.
- **Where they usually camp.** Our target place is Al Dhafra's desert camps, but our team is from a school in Sharjah. So every family tells us where they usually camp: Liwa / Tal Moreeb, elsewhere in Al Dhafra, another emirate, or "we don't usually camp". We write the answer in the tester log and report it next to every result.
- **Consent first.** A parent or guardian reads and signs [consent.md](consent.md) before anything else. Signed forms stay on paper with [SUPERVISOR]. **Never photograph or upload a signed form.**
- **No names in this repo.** Each family is known only by its trip code. App families get a random code from the app (like `RC-4F7K`). Comparison families get a team code: `CMP-1`, `CMP-2` and so on, so they are never mixed up with app codes.
- **Be open about who the testers are.** If a tester is a team member's own family, write that in the tester log. Judges should know.

### Tester log (no names)

| trip_code | group | relation to team (team member's family / family friend / other) | usually camps (Liwa / Tal Moreeb, elsewhere in Al Dhafra, another emirate, don't usually camp) | other drinks this trip (optional, extra information only) | consent form received | started | finished | notes |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |
| | | | | | | | | |
| | | | | | | | | |
| | | | | | | | | |

---

## 4. Before the trip (before leaving)

**App family** (the team helps, using [tester-sheet.md](tester-sheet.md), Sheet A):

1. Hand over the tester sheet and collect the signed consent form.
2. Add Refill Camp to the phone's home screen **first**, then open it from the icon. From now on, only ever open it from that icon. The tester sheet says: "Always open Refill Camp the same way, for example from your home screen icon."
3. **Welcome:** tick both boxes.
4. **Plan your water:** enter people, days and weather, then press "Start this trip". Write the trip code on the paper tester sheet.
5. **Before you go (last trip):** enter the last trip's people, days and small plastic water bottles thrown away (using the counting rule in section 2), and "How sure are you?". Do this **before leaving**, and don't change it later.
6. Get the jugs the plan says, by buying, refilling or using a jug from home. **Bring all the water you need.** The plan is a minimum. Never carry less water to save bottles.
7. The team writes the trip code in the tester log.

**Comparison family** (paper Sheet B in [tester-sheet.md](tester-sheet.md)):

1. Collect the signed consent form.
2. Fill in **Part 1** of Sheet B (last trip: people, days, bottles, how sure) **before leaving**.
3. Ask them to camp exactly as they normally would. Don't show them the app or talk about how many bottles they "should" use.
4. Ask them to keep every empty small plastic water bottle in one bag.
5. The team gives them a code (`CMP-1`) and writes it in the tester log.

---

## 5. During the trip

**App family:**

- Tap "Add one" on "Small plastic WATER bottle opened" every time someone opens a small water bottle.
- Tap "Filled a cup or bottle from a big jug" every time someone fills from a jug.
- Keep every empty small plastic water bottle in one bag. Don't throw any away early.
- Optional: one photo of the jugs at the camp, with **no faces** (see section 8).

**Comparison family:** camp normally, and keep empty small plastic water bottles in one bag.

**Team:** be reachable at [TEAM CONTACT] for questions, but don't call families to remind them to use fewer bottles. That would change the result.

---

## 6. After the trip

**App family:**

1. Gather **all** the empty small plastic water bottles from the trip in one place: the rubbish bags, the car and around the camp. Count them.
2. **After the trip** screen: check "How many people actually came?" and "How many days did you actually stay?" (the app fills them in from the plan; change them if the trip was different, because the results divide by these). Enter the bottle count in "Empty small plastic WATER bottles in your rubbish at the end (count them)", plus "Big jugs used", "Did you refill a jug anywhere during the trip?" and the 3 feedback questions.
3. **Results** screen: press **"Send results to the team"** and send it to [TEAM CONTACT]. If possible, also press "Copy as a spreadsheet row" and paste it into the same chat.
4. Optional: one photo of the counted bottles laid out on the ground, with **no faces**.

**Comparison family:** count the bottles the same way, fill in **Part 2** of Sheet B, and send the numbers (or a photo of the filled-in sheet, with no names on it) to [TEAM CONTACT].

**Team, within 24 hours of each trip:**

1. Add one row to `evidence/results.csv` (see section 7).
2. Copy the feedback text, word for word, into [feedback.md](feedback.md).
3. Check the photos (no faces, no location data) and add them to `evidence/photos/`.
4. Update the tester log: finished yes/no, where the family usually camps, their other-drinks count (if they gave one), plus any notes. The results spreadsheet has no columns for these two answers, so the tester log is where they are kept.

---

## 7. The results file

- `evidence/results-template.csv` contains the header line only. It belongs to the app code, and a unit test checks that it matches the app's `CSV_HEADER`. **Do not edit it.**
- Make a copy called `evidence/results.csv`, and add one row per family under the header.
- For app families, paste the row from "Copy as a spreadsheet row". If the family only sent the share text, type the numbers in by hand and write "typed from share text" in the tester log.
- For comparison families, the team fills in the row by hand.

### What each column means

| # | Column | Meaning | App family | Comparison family |
|---|---|---|---|---|
| 1 | `trip_code` | Random trip code | From the app (`RC-XXXX`) | Team code (`CMP-1`) |
| 2 | `group` | `app` or `comparison` | `app` | `comparison` |
| 3 | `test_date` | The day the family finished the trip, as `YYYY-MM-DD` (phone's own time zone) | From the app | By hand: last day of the trip, `YYYY-MM-DD` |
| 4 | `people` | People going on this trip, from the **plan** | From the app | Sheet B, Part 2 |
| 5 | `days` | Days out on this trip, from the **plan** | From the app | Sheet B, Part 2 |
| 6 | `actual_people` | People who **actually** came on this trip ("How many people actually came?" on the After screen). The results use this number. | From the app | Same as `people` |
| 7 | `actual_days` | Days the family **actually** stayed ("How many days did you actually stay?"). The results use this number. | From the app | Same as `days` |
| 8 | `weather` | `normal` (normal winter day) or `hot` (hot day, over 30 °C) | From the app | Sheet B, Part 2: write `normal` or `hot` |
| 9 | `planned_litres` | Total litres the plan said to bring, including the 10% reserve | From the app | Leave blank |
| 10 | `planned_jugs` | 18.9 L jugs the plan said to bring | From the app | Leave blank |
| 11 | `baseline_people` | People on the last trip | From the app | Sheet B, Part 1 |
| 12 | `baseline_days` | Days on the last trip | From the app | Sheet B, Part 1 |
| 13 | `baseline_bottles` | Small plastic water bottles thrown away on the last trip | From the app | Sheet B, Part 1 |
| 14 | `baseline_sureness` | `counted`, `good-guess` or `rough-guess` | From the app | Sheet B, Part 1 |
| 15 | `bottles_opened_counter` | Taps on "Small plastic WATER bottle opened" | From the app | Leave blank |
| 16 | `jug_fills_counter` | Taps on "Filled a cup or bottle from a big jug" | From the app | Leave blank |
| 17 | `bottles_in_rubbish` | Empty small plastic water bottles counted at the end (**the main measure**) | From the app | Sheet B, Part 2 |
| 18 | `jugs_used` | Big jugs used | From the app | Sheet B, Part 2 (0 if none) |
| 19 | `refilled_during_trip` | Was a jug refilled during the trip? `yes` or `no` | From the app | Sheet B, Part 2: write `yes` or `no` |
| 20 | `count_source` | Which count was used: `rubbish` or `counter` | From the app | `rubbish` |
| 21 | `before_per_person_day` | Last trip's bottles per person per day, rounded to 2 decimals | From the app | By hand (formula below) |
| 22 | `now_per_person_day` | This trip's bottles per person per day, rounded to 2 decimals | From the app | By hand (formula below) |
| 23 | `change_pct` | Change from before to now, in whole percent. **Negative means fewer bottles** (for example, `-66`). | From the app | By hand (formula below) |
| 24 | `bottles_avoided` | Bottles avoided compared with the old habit, as a whole number. It can be negative if the family used more bottles than before. | From the app | By hand (formula below) |
| 25 | `claim_held` | Did this trip reach "at least 50% fewer"? `yes`, `no`, or blank (= could not be tested) | From the app | By hand. For a comparison family it shows whether the same drop happened **without** the app. |
| 26 | `use_again` | "Would you use Refill Camp again?": `yes`, `maybe` or `no` | From the app | Leave blank |
| 27 | `app_version` | The Refill Camp version that made the row, for example `1.1.0` (also at the end of the share text) | From the app | Leave blank |
| 28 | `camp_region` | "Where do you usually camp?": `liwa` (Liwa / Tal Moreeb), `dhafra` (elsewhere in Al Dhafra), `other-emirate` or `none` (we don't usually camp). Extra info, not part of the claim. | From the app | Leave blank (not on Sheet B) |
| 29 | `baseline_other_drinks` | Juice or soda bottles and cans thrown away on the last trip. **Extra info, not part of the 50% claim**: the app swaps water bottles for water jugs. Blank = not answered. | From the app | Leave blank |
| 30 | `other_drinks_in_rubbish` | Juice or soda bottles and cans in the rubbish at the end of this trip. **Extra info, not part of the 50% claim.** Blank = not answered. | From the app | Leave blank |

Columns 28 to 30 were added after the first version of the app. They come last, so rows pasted from an older version keep every other column in place; those rows simply end after `app_version`. The results (`claim_held` and the rest) never use these 3 columns.

Free-text answers are **not** in the spreadsheet, so a comma in someone's sentence can't break it. They go in [feedback.md](feedback.md).

### Formulas for rows filled in by hand

These copy `tripResults` and `toCsvRow` in `src/trip.js`, so hand rows match app rows. Work with the **unrounded** numbers, and round only when you write the answer down.

- `before_per_person_day` = `baseline_bottles` ÷ (`baseline_people` × `baseline_days`). Write it rounded to 2 decimals.
- `now_per_person_day` = `bottles_in_rubbish` ÷ (`actual_people` × `actual_days`). Write it rounded to 2 decimals. If `actual_people` or `actual_days` is blank (a row typed from an older app version), use `people` or `days` instead, as the app does.
- `change_pct` = (now − before) ÷ before × 100. Then **drop the decimals, rounding toward zero**: −66.7 becomes −66, and −49.9 becomes −49, never −50. Leave it blank if `baseline_bottles` is 0 or missing.
- `bottles_avoided` = before × `actual_people` × `actual_days` − `bottles_in_rubbish`, rounded to the nearest whole number. It can be negative.
- `claim_held` = `yes` if now ≤ 0.5 × before, otherwise `no`. Leave it blank if `baseline_bottles` is 0 or missing.

Here "before" and "now" mean the unrounded bottles per person per day. If `src/trip.js` changes, update these lines to match it.

---

## 8. Photos

Photos are optional, but they make the numbers easier to believe.

- **What to photograph:** the jugs at the camp, and the counted empty bottles laid out at the end. A screenshot of the app's Results screen is also useful.
- **Never:** faces, people, car number plates, or anything with a family's name on it. If a face is in the picture, don't use it. Take another one.
- **Remove location data before uploading.** Phone photos can contain the GPS position. The simplest fix is to upload a screenshot of the photo instead of the photo itself. On Windows you can also right-click the photo, then Properties → Details → "Remove Properties and Personal Information".
- **File names:** use the trip code, for example `RC-4F7K-jugs.jpg` and `RC-4F7K-bottles.jpg`. Put them in `evidence/photos/`.

---

## 9. Dates

| Date | What happens |
|---|---|
All test dates are **planned windows**. Our school calendar: Term 1 exams run Tue 8 – Thu 10 Dec, Thu 10 Dec is the last day of term, and the winter break runs Mon 14 Dec – Sun 3 Jan.

| Date | What happens |
|---|---|
| Tue 8 – Thu 10 Dec 2026 | Exams. Recruit families and people for the usability test; hand out consent forms and tester sheets. |
| Thu 10 Dec | Check-in 2: our plan and first piece of work ([docs/checkin-2.md](../docs/checkin-2.md)) |
| Fri 11 – Mon 14 Dec | **Test A (usability):** at least 2 people by Sun 13 Dec, 5–10 in total. **Test B:** baseline gatherings. |
| Fri 11 – Sun 13 Dec | **Test C:** first family trips, for families already going. Before leaving, each family adds the app to the home screen and fills in "Plan your water" and "Before you go" (comparison family: Sheet B, Part 1). |
| Within 24 hours of each trip | Families count bottles and press Send. The team adds the row. |
| Tue 15 Dec, 23:59 UAE | Milestone 3: "Your working core, tested with at least 2 real people". Test A results must be in this folder. |
| Mon 14 – Fri 18 Dec | **Test C:** winter-break family trips. **Test B:** jug gatherings. App fixes based on feedback. |
| Fri 18 Dec, night | Last rows that can go into the Final |
| Sat 19 Dec, 23:59 UAE | Final submission: "Your working MVP and all proof" |
| Until 2 Jan 2027 | More trips during the festival, added as new rows dated after the submission |

---

## 10. When the claim fails: how we record it honestly

A failed claim is still a result. Judges score evidence, not only good news.

- **Keep every row.** Never delete a row because the result is bad.
- **Count the drop-outs.** A family that started but did not finish stays in the tester log as "did not finish", and it counts in N.
- **Use the rules in section 2 as written.** Don't move the 50% line, the counting rule or the main measure after seeing the data.
- **One trip, one row.** Don't repeat a trip with the same family and replace the old row. A second trip is a new row with a new trip code.
- **Typing mistakes only.** We may fix a typing mistake in a hand-filled row, but we write what we changed in the tester log. If an app bug gave a wrong number, keep the row, note the bug, and say how it affected the result.
- **Say it plainly.** For example: "The claim failed for trip RC-XXXX: bottles per person per day went from A to B." Then add "What we think happened", clearly labelled as our guess.
- **New rules for later tests go below as "Rules version 2", with a date.** Results collected under version 1 stay under version 1.

---

## 11. Results

These are the results of test C, the family camping trips. Test A results are in [usability-test.md](usability-test.md#results), and test B results are in [gathering-test.md](gathering-test.md#results).

**To be filled after the family trips (planned 11–18 Dec 2026).**

All 30 columns from `evidence/results-template.csv`:

| trip_code | group | test_date | people | days | actual_people | actual_days | weather | planned_litres | planned_jugs | baseline_people | baseline_days | baseline_bottles | baseline_sureness | bottles_opened_counter | jug_fills_counter | bottles_in_rubbish | jugs_used | refilled_during_trip | count_source | before_per_person_day | now_per_person_day | change_pct | bottles_avoided | claim_held | use_again | app_version | camp_region | baseline_other_drinks | other_drinks_in_rubbish |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | | | | | | | | | | | | | | | | | |
| | | | | | | | | | | | | | | | | | | | | | | | | | | | | | |
| | | | | | | | | | | | | | | | | | | | | | | | | | | | | | |

**Summary**

- App families that started (N): To be filled after the family trips
- App families that finished: To be filled after the family trips
- App families that met the claim (X of N): To be filled after the family trips
- App families that could not be tested (blank `claim_held`): To be filled after the family trips
- Comparison family's change: To be filled after the family trips
- Verdict (supported / failed / could not be tested): To be filled after the family trips
- What we think happened (our interpretation, labelled as such): To be filled after the family trips
- What we changed in the app because of this test: To be filled after the family trips
