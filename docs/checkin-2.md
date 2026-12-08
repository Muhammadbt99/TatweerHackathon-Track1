# Check-in 2 (Thu 10 Dec 2026): our plan and first piece of work

The brief asks us to "Share your plan and your first piece of work". This page is both.

**Team:** [TEAM NAME] · **School:** [SCHOOL NAME] · **Track 1 (Environment):** "Protecting Al Dhafra's water and nature."

---

## 1. Who does what

| Role | Who | Main job |
|---|---|---|
| App lead | [MEMBER 1] | Builds and tests the app; fixes bugs found by families |
| Testing lead | [MEMBER 2] | Finds families, collects consent forms, helps families install the app |
| Evidence lead | [MEMBER 3] | Results spreadsheet, feedback file, photos (no faces), tester log |
| Story lead | [MEMBER 4] | README, demo video, final pitch |

Everyone on the team must be able to explain the claim, the test and every file in the app.

---

## 2. The problem in one minute

| | |
|---|---|
| **One place** | The desert camps of Al Dhafra: Liwa and Tal Moreeb, during the Liwa International Festival (11 Dec 2026 – 2 Jan 2027) |
| **One group** | Families who camp there |
| **One problem** | Their drinking water comes in many small single-use plastic bottles, and the empty bottles become camp rubbish. Plastic waste harms camels: of more than 30,000 camels evaluated since 2008, 300 had plastic masses in their stomachs (Eriksen et al., 2021). |

**How big for one family?** By our own calculation from prices seen on 8 Dec 2026, a family of 5 camping for 2 days needs 30 L of drinking water. That is **60 small 500 ml bottles (AED 59.40)**, or **2 refills of an 18.9 L jug (AED 23.10)**. Switching saves about 60 bottles and AED 36 per trip. All sources: [docs/sources.md](sources.md).

---

## 3. Our users

- **Main users:** camping families, through whoever plans and buys the water, often a parent. A teenager can run the app for the family.
- **What they need:** a quick answer to "how many big jugs should we bring?", an app that works with weak signal, and no sign-up.
- **What Refill Camp gives them:** a free phone web app. They (1) plan their water in big jugs, (2) count bottles and jug fills on the trip, and (3) see and share what changed. It works offline, has no accounts and collects no personal data.

---

## 4. Our claim and how it could fail

> "A family camping with Refill Camp throws away at least 50% fewer single-use plastic bottles per person per day than on their last trip."

- **Baseline** (the starting number we compare against) = the family's bottles per person per day on their last trip. It is entered *before* they leave.
- **Falsifiable** (a test could prove it wrong). The claim fails for a family if this trip's bottles per person per day are more than half of their last trip's. If a **comparison family** (one that camps normally without the app) drops just as much, the app may not be the cause.
- **Our rule, written before the test:**
  - **Supported:** at least 2 finished app families met the claim, and none failed it.
  - **Failed:** any finished app family did not meet it.
  - **Could not be tested:** anything else.

  If it fails, we will say so. Full rules: [evidence/README.md](../evidence/README.md#2-rules-we-fixed-before-the-test).

---

## 5. Test plan with dates

| Date | What happens | Lead |
|---|---|---|
| Tue 8 – Thu 10 Dec | Recruit at least 2 app families (aim for 3–4) and ideally 1 comparison family. Hand out consent forms and tester sheets. | [MEMBER 2] |
| Thu 10 Dec | **Check-in 2** (this page) | All |
| Fri 11 Dec, night | App core usable on a phone. Families add it to their home screen and fill in "Plan your water" and "Before you go". The comparison family fills in Sheet B, Part 1. | [MEMBER 1], [MEMBER 2] |
| Sat 12 – Sun 13 Dec | **Real family camping trips** | Families |
| Sun 13 – Mon 14 Dec | Families count bottles and press "Send results to the team". We add rows to `evidence/results.csv` within 24 hours. | [MEMBER 3] |
| Tue 15 Dec, 23:59 UAE | **Milestone 3:** "working core, tested with at least 2 real people" | All |
| 16–18 Dec | Fix the app based on feedback; extra trips if possible | [MEMBER 1] |
| Sat 19 Dec, 23:59 UAE | **Final submission:** "working MVP and all proof" | All |

Step-by-step protocol: [evidence/README.md](../evidence/README.md). Tester sheet and consent form (English and Arabic): [evidence/tester-sheet.md](../evidence/tester-sheet.md), [evidence/consent.md](../evidence/consent.md).

---

## 6. Our first piece of work

Tick what is ready before presenting. Show only what works.

### The app's core screens

| Screen | What it does | Ready on 10 Dec? |
|---|---|---|
| Welcome + consent | Explains the test; two consent boxes | ☐ |
| Plan your water | People, days, weather → litres, jugs, "That would be N small 500 ml bottles", money compared | ☐ |
| Before you go (last trip) | The baseline: last trip's people, days, bottles and "How sure are you?" | ☐ |
| On the trip | Two big counters with + and − | ☐ |
| After the trip | End count, jugs used, refill yes/no, 3 feedback questions | ☐ |
| Results | Before vs now, % change, bottles avoided, AED saved, an honest sentence about the claim, "Send results to the team" | ☐ |
| Sources | Every number with its source and date; "Delete all my data" | ☐ |
| Works offline after the first visit | Service worker | ☐ |
| Logic tests pass (`node --test`) | Water plan maths, trip results, CSV header | ☐ |

**Live demo link:** [LIVE LINK]?demo=1 (example data, clearly labelled "Example data, not a real trip")

**2-minute demo script:**

1. **Plan your water:** 5 people, 2 days, normal winter day. Point out the jugs, "That would be N small 500 ml bottles" and the money comparison.
2. **On the trip:** tap the two counters.
3. **Results:** read the plain sentence that says whether the claim held.
4. **Sources:** show that every number has a source and a date.

Say clearly that the demo uses example data, and that real results come after 12–13 Dec.

### The docs

| File | What it is | Ready on 10 Dec? |
|---|---|---|
| [README.md](../README.md) | The whole project for judges, in the rubric's order | ☐ |
| [docs/spec.md](spec.md) | The build spec: our single source of truth | ☐ |
| [docs/sources.md](sources.md) | Every fact and price, with link and date | ☐ |
| [evidence/README.md](../evidence/README.md) | Test protocol and the rules we fixed before the test | ☐ |
| [evidence/consent.md](../evidence/consent.md) | Consent form (English and Arabic) | ☐ |
| [evidence/tester-sheet.md](../evidence/tester-sheet.md) | Family instructions and the comparison form (English and Arabic) | ☐ |
| [evidence/feedback.md](../evidence/feedback.md) | Where families' own words will go | ☐ |

---

## 7. Risks and fallbacks

| Risk | What we will do |
|---|---|
| **No family can camp on 12–13 Dec** | First choice: a **one-day desert or beach outing** with the app (days = 1), if the family can remember a similar past outing for the baseline. Second choice: a weekday evening camp during 14–18 Dec. Last choice: a **school event with a refill station**, where we count the bottles. A school event has no "last trip" baseline, so **it does not test our claim as written.** We would report it as a separate, smaller test and say so clearly. |
| **Fewer than 2 families finish** | Recruit 3–4 app families, not just 2. Report drop-outs honestly. They count in our results. |
| **App not ready by 11 Dec night** | Families use the paper tally on the tester sheet, and the team works out the water plan by hand with the same formula. We would report that this tested the jug method, not the app. |
| **Data looks empty because the app was opened another way** | The welcome screen and tester sheet say: "Always open Refill Camp the same way, for example from your home screen icon." We help each family add it to the home screen *first*. |
| **An old version is stuck on a phone** | The app fetches its newest files whenever there is signal, and uses the saved copy only when offline. |
| **Phone battery dies at camp** | Paper backup tally on the tester sheet. The end-of-trip bottle count does not need the phone. |
| **The family forgets to count at the end** | The app falls back to the "Small plastic bottle opened" counter and marks the row `count_source = counter`. |
| **"Send" doesn't work on a phone** | "Copy as a spreadsheet row", or a screenshot of the Results screen sent to [TEAM CONTACT] |
| **The family can't get jugs** | Buy an empty jug (AED 15 seen on Amazon.ae on 8 Dec 2026) or use a water-dispenser jug from home |
| **The claim fails** | We publish it anyway, with what we think happened. A failed claim is still evidence. |

---

## 8. Questions for the organisers

1. If no family can camp, is a school-event test acceptable for Milestone 3, as long as we label it clearly?
2. Does testing with 2 families (each with several people) meet "tested with at least 2 real people"?
3. Will Edition 2's judging criteria be published? We followed last edition's rubric.

---

## 9. Next steps after Check-in 2

- [ ] Fri 11 Dec night: core usable on a phone and live at [LIVE LINK]
- [ ] Fri 11 Dec: every family has the app on their home screen and the baseline filled in
- [ ] Sat 12 – Sun 13 Dec: trips
- [ ] Mon 14 Dec: all rows in `evidence/results.csv`, feedback in `evidence/feedback.md`
- [ ] Tue 15 Dec: Milestone 3
- [ ] Sat 19 Dec: final submission with results, video [DEMO VIDEO] and updated README
