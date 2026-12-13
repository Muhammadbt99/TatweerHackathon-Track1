# Our tests

**No results yet. Testing starts on 11 December 2026.** We publish every result, good or bad, and never fill a row with made-up numbers.

| Test | When (planned) | What it can show | Plan | Results |
|---|---|---|---|---|
| **Two gatherings** | Normal one 11–12 Dec, jug one 13–14 Dec | **Our claim:** does the kit cut bottles? | [gathering-test.md](gathering-test.md) | [gathering-results.csv](gathering-results.csv) |
| **App test**, 6 people | By Mon 14 Dec | Can people use the app without help? (Milestone 3) | [usability-test.md](usability-test.md) | [usability-results.csv](usability-results.csv) |
| **Survey**, about 10 families | 11–14 Dec | What camping families say. Not a rubbish count. | [survey.md](survey.md) | [survey-results.csv](survey-results.csv) |
| **Camp rubbish study** (done) | December 2026 | What is left at camp spots: a count at 5 camps, and a "top 3" question | [camp-study.md](camp-study.md) | [camp-study.md](camp-study.md), [litter-counts.csv](litter-counts.csv) |
| **Family camping trips** (bonus) | 11–18 Dec | Does one family use fewer bottles than on its last trip? | This page | `results.csv`, a copy of [results-template.csv](results-template.csv) |

Also here: [consent.md](consent.md) (what people agree to), [tester-sheet.md](tester-sheet.md) (for families on a trip), [feedback.md](feedback.md) (their own words) and [kit-returns.md](kit-returns.md) (how we record kit lends and what "X of N came back" means). `litter-counts.csv` holds the camp rubbish study's counts, one row per camp ([camp-study.md](camp-study.md)). We dropped our own team count on 10 Dec, because nobody could take us to a camp; a volunteer did the count instead.

## Rules for every test

- **Only water bottles count toward a claim.** Any size, 1 each: a 1.5 L bottle counts as 1. Everything else is extra information.
- **No names and no faces.** Under 18 needs a parent's or guardian's OK. Signed forms stay on paper with [SUPERVISOR].
- **Keep every row,** including bad results and people who stopped early. Never repeat a test to replace a bad row.
- **Fix typing mistakes only,** and note what we changed.
- **Say where people usually camp,** next to every result. Our team is from Sharjah, not Al Dhafra.
- **Say who the testers are.** If one is a team member's family, we write it down.
- **Photos:** jugs and counted bottles only, with no faces or number plates. Upload a screenshot of the photo, so it carries no location. Put it in `evidence/photos/`.

## The Team results page

The app's **Team results** page (Menu, or the link ending `#board`) adds up these CSV files. It only sees them after you run `npm run board` (this copies the needed columns into `src/features/board/data.js`), then `npm test`, then commit both. Family rows can also be pasted on one phone for a quick look, but only rows in `results.csv` are the record.

## Check the evidence before each deadline

- **Milestone 3 (Tue 15 Dec, 23:59):** app test rows in, with at least 2 real people.
- **Final (Sat 19 Dec, 23:59):** all rows in by Fri 18 Dec, night.

---

# Family camping trips (bonus test)

This depends on families' own plans. If fewer than 2 families finish, we say "could not be tested".

> **Claim:** "A family camping with Refill Camp throws away at least 50% fewer single-use plastic bottles per person per day than on their last trip."

We measure it with small plastic **water** bottles.

## Rules we set before any trip

1. **Who:** at least 2 app families who used small water bottles on their last trip. Ideally 1 comparison family that camps normally, without the app.
2. **The last trip is entered before leaving** and never changed.
3. **The main number** is the water bottles counted in the rubbish at the end. If a family did not count, we use the app's taps and say so.
4. **One family:** the claim held if bottles per person per day are at most half of last trip's. If the last trip was 0 or not remembered, it "could not be tested". That is never a pass.
5. **Overall:** **supported** if at least 2 finished app families met it and none failed. **Failed** if any finished app family did not meet it. Anything else **could not be tested**. We always say "X of N", where N is every family that started.
6. **If the comparison family's bottles also fall by half,** we say the app may not be the reason.

## Steps

1. **Before:** signed consent form, then [tester sheet](tester-sheet.md) Sheet A (app family) or B (comparison). Use the permanent app link for real trips.
2. **During:** be reachable at [TEAM CONTACT]. Never remind a family to use fewer bottles.
3. **After, within 24 hours:** copy the row into `evidence/results.csv`, their comment into [feedback.md](feedback.md), and fill in the log below.

| trip_code | group (app / comparison) | relation to team | usually camps | started | finished | notes |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |

## Filling in a row by hand

App families' rows come from "Copy as a spreadsheet row" (Result tab, under **More**). For a comparison family, copy the header of `results-template.csv` and fill in what Sheet B gives. Leave the rest blank, with `group` = `comparison` and a code like `CMP-1`. Then work out:

- `before_per_person_day` = last trip's bottles ÷ (people × days)
- `now_per_person_day` = this trip's bottles ÷ (people × days)
- `change_pct` = (now − before) ÷ before × 100, with the decimals dropped toward zero (−49.9 becomes −49)
- `bottles_avoided` = before × people × days − this trip's bottles
- `claim_held` = `yes` if now is at most half of before, otherwise `no`

Use unrounded numbers, and round at the end (2 decimals). Never edit `results-template.csv`: a test checks it.

## Results

**To be filled after the trips.**

| trip_code | group | usually camps | before (per person per day) | now | change % | held? |
|---|---|---|---|---|---|---|
| | | | | | | |

- Families that started, finished, and met the claim:
- Verdict, and what we think happened (our opinion):
