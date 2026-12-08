# Check-in 2 (Thu 10 Dec 2026): plan and first piece of work

**Team TechNebula** · Muhammad ([ROLE]) and Abdullah ([ROLE]) · GEMS Westminster School Sharjah · Supervisor: [SUPERVISOR] · Track 1 (Environment): "Protecting Al Dhafra's water and nature."

The schedule says Check-in 2 is "a check-in to help you stay on track, not pass or fail". The two boxes below are plain text, ready to paste into the form: one for "Plan" and one for "First piece of work". If the form has only one box, paste both.

**Before pasting:**

- fill in [ROLE], [SUPERVISOR], [LIVE LINK] and [REPO LINK];
- update the test count;
- delete anything that is not working on the day.

---

## Box 1: Plan (paste this)

PROBLEM. Families who camp in Al Dhafra's desert (Liwa, Tal Moreeb and the Liwa International Festival, 11 Dec 2026 – 2 Jan 2027) often carry their drinking water as many small plastic bottles. The empty bottles become camp rubbish, and plastic waste harms camels. By our own calculation, a family of 5 on a 2-day trip drinks about 60 small 500 ml bottles of water.

USERS AND SOLUTION. Our users are UAE families who camp in the desert: whoever plans and buys the water, often a parent. Refill Camp is a free phone web app that works offline, with no accounts and no personal data. It plans the water in big refillable 18.9 L jugs, counts bottles on the trip, and compares the trip with the family's last trip.

CLAIM. "A family camping with Refill Camp throws away at least 50% fewer single-use plastic bottles per person per day than on their last trip."
- Only water bottles count (a 1.5 L bottle counts as 1). Juice and soda are recorded separately.
- It is supported only if at least 2 finished families meet it and no finished family fails it. Any failure is reported.

TESTS (planned). Our exams end Thu 10 Dec and the winter break is 14 Dec – 3 Jan, so there is no normal school day for a big school test before 15 Dec.
- A. Usability, 11–14 Dec. 5–10 people (classmates, teachers, family) plan a pretend family desert trip in the app. We record if they managed, how long it took and what confused them. This is our Milestone 3 test. It does not test the claim.
- B. Refill gathering, 11–18 Dec. A gathering (desert outing, majlis or sports practice) with big jugs and cups planned with Refill Camp, compared with a similar gathering without jugs. We count the plastic water bottles thrown away, for its own draft claim.
- C. Family camping trips, 11–13 Dec and in the winter break, 14–18 Dec. The only test of the family claim. It depends on families' plans, so it is a bonus: with fewer than 2 finished families we report "could not be tested". Results go into the Final (19 Dec).

RELEVANCE. Our target place stays Al Dhafra's desert camps. We are a school team from Sharjah, so our testers are UAE families who camp in the desert. Each one says where they usually camp, and we report it next to every result.

RISKS AND FALLBACKS.
- Exams until 10 Dec: all tests start 11 Dec. The test kits are ready.
- Families' plans change: we recruit 3–4 families and use the winter break. Tests A and B need no camping trip.
- A Sharjah school, not Al Dhafra: we record where testers usually camp, and never claim Al Dhafra results we did not measure.
- Self-reported counts: photos of counted bottles (no faces), the on-trip counter as a cross-check, and "how sure" reported. In test B the team counts.

## Box 2: First piece of work (paste this)

Repo: [REPO LINK]
Live app: [LIVE LINK]. Add ?demo=1 to see every screen with example data.

BUILT SO FAR.
- Working core v0.1 (tag v0.1-core): 7 screens.
  - Welcome and consent.
  - Plan your water: people, days and weather, giving litres, big jugs, the small bottles avoided and the money compared.
  - Last trip, including "Where do you usually camp?" and other drinks (extra info, not in the claim).
  - On the trip: two counters, "Small plastic WATER bottle opened" and "Filled a cup or bottle from a big jug", each with a "Today" line and Undo.
  - After the trip.
  - Results, with an honest sentence on the 50% claim.
  - Sources: every number with its source and date.
  It works offline.
- A new Liwa desert design in light and dark mode.
- Release A, version 1.3.0 (frozen on 10 Dec for our testers). It adds a share card picture, a live weather check (Open-Meteo, only when the family presses its button), a camp challenge with 10 badges (never for having fewer bottles), and the whole app in Arabic (a draft for a fluent speaker to check).
- We also tested 4 free on-device AI detectors for counting bottles from a photo. The best got only 2 of 8 real photos right (within 10% or 1 bottle), so we dropped it for a tap-to-count photo.
- [TEST COUNT] automated tests passing on 10 Dec (npm test).
- Test kits:
  - family protocol, consent form and tester sheet (English and draft Arabic);
  - usability test plan;
  - gathering test plan.

IN PROGRESS. A fluent check of the Arabic, and the three tests from 11 Dec.

NEXT. Refill map, tap-to-count photo, evidence board and leaderboard.

---

## Questions we could ask the organisers (optional)

1. Is a usability test with 5–10 real people, each using the app on a pretend trip, enough for "tested with at least 2 real people" at Milestone 3?
2. Will Edition 2's judging criteria be published? We are following last edition's rubric.

Full details: [README.md](../README.md), [evidence/README.md](../evidence/README.md), [usability test](../evidence/usability-test.md), [gathering test](../evidence/gathering-test.md).
