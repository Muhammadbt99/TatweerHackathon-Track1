# Check-in 2 (Thu 10 Dec 2026): plan and first piece of work

**Team TechNebula** · Muhammad ([ROLE]) and Abdullah ([ROLE]) · GEMS Westminster School Sharjah · Supervisor: [SUPERVISOR] · Track 1 (Environment): "Protecting Al Dhafra's water and nature."

The schedule says Check-in 2 is "a check-in to help you stay on track, not pass or fail". The two boxes below are plain text, ready to paste into the form: one for "Plan" and one for "First piece of work". If the form has only one box, paste both.

**Before pasting:**

- fill in [ROLE], [SUPERVISOR], [LIVE LINK] and [REPO LINK];
- update the test count;
- delete anything that is not working on the day.

---

## Box 1: Plan (paste this)

PROBLEM. Families who camp in Al Dhafra's desert (Liwa, Tal Moreeb and the Liwa International Festival, 11 Dec 2026 – 2 Jan 2027) often carry their drinking water as many small plastic bottles. The empty bottles become camp rubbish, and plastic waste harms camels. By our own calculation from shop prices, a family of 5 on a 2-day trip drinks the same water as about 60 small 500 ml bottles.

USERS. UAE families who camp in the desert. The app is used by whoever plans and buys the water: often a parent, but a teenager can run it for the family.

SOLUTION. Refill Camp, a free phone web app. It works offline, with no accounts and no personal data. It plans the trip's water in big refillable 18.9 L jugs, counts bottles during the trip, and compares the trip with the family's last trip.

CLAIM. "A family camping with Refill Camp throws away at least 50% fewer single-use plastic bottles per person per day than on their last trip."
- Only water bottles count, and a 1.5 L bottle counts as 1. Juice and soda are recorded separately.
- The claim is supported only if at least 2 families finish and every finished family that could be tested meets it. Any failure is reported.

TESTS. These are planned dates. Our exams end Thu 10 Dec and the winter break is 14 Dec – 3 Jan, so there is no normal school day for a big school test before 15 Dec.
- A. Usability test, 11–14 Dec. 5–10 people (classmates, teachers and family) each plan a pretend family desert trip in the app. We record if they managed it, how long it took and what confused them. This is our Milestone 3 test (15 Dec). It does not test the claim.
- B. Refill-gathering test, 11–18 Dec. A real gathering (a desert outing, majlis or sports practice) gets big jugs and cups planned with Refill Camp. We compare it with a similar gathering without jugs, and count the plastic water bottles thrown away. This gives real bottle numbers for its own draft claim.
- C. Family camping trips, 11–13 Dec and in the winter break, 14–18 Dec. This is the only test of the family claim, and the results go into the Final (19 Dec).

RELEVANCE. Our target place stays Al Dhafra's desert camps. We are a school team from Sharjah. So our testers are UAE families who camp in the desert, and each one tells us where they usually camp (Liwa / Tal Moreeb, elsewhere in Al Dhafra, another emirate). We report that answer next to every result.

RISKS AND FALLBACKS.
- Exams until 10 Dec: all tests start 11 Dec, and the test kits are ready now.
- Families' plans change: we recruit 3–4 families and use the winter break. Tests A and B do not need a camping trip.
- A Sharjah school, not Al Dhafra: we record where each tester usually camps. We never claim results for Al Dhafra that we did not measure.
- Self-reported counts: we ask for photos of the counted bottles (no faces), the app's on-trip counter is a cross-check, and we report how sure each family is. In test B the team does the counting.

## Box 2: First piece of work (paste this)

Repo: [REPO LINK]
Live app: [LIVE LINK]. Add ?demo=1 to see every screen with example data.

BUILT SO FAR.
- Working core v0.1 (tag v0.1-core): 7 screens.
  - Welcome and consent.
  - Plan your water: people, days and weather, giving litres, big jugs, the small bottles avoided and the money compared.
  - Last trip.
  - On-trip counters.
  - After the trip.
  - Results, with an honest sentence on the 50% claim.
  - Sources: every number with its source and date.
  It works offline.
- A new Liwa desert design in light and dark mode.
- 90 automated tests passing on 8 Dec (npm test).
- Test kits:
  - family protocol, consent form and tester sheet (English and draft Arabic);
  - usability test plan;
  - gathering test plan.

IN PROGRESS. Share card, live weather, camp challenge and Arabic.

NEXT. Refill map, tap-to-count photo, evidence board and leaderboard.

---

## Questions we could ask the organisers (optional)

1. Is a usability test with 5–10 real people, each using the app on a pretend trip, enough for "tested with at least 2 real people" at Milestone 3?
2. Will Edition 2's judging criteria be published? We are following last edition's rubric.

Full details: [README.md](../README.md), [evidence/README.md](../evidence/README.md), [usability test](../evidence/usability-test.md), [gathering test](../evidence/gathering-test.md).
