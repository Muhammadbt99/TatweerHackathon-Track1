# Check-in 2 (Thu 10 Dec 2026, 23:59 UAE): plan and first piece of work

**Team TechNebula** · Muhammad ([ROLE]) and Abdullah ([ROLE]) · GEMS Westminster School Sharjah · Track 1 (Environment): "Protecting Al Dhafra's water and nature."

The two boxes below are plain text with nothing to fill in. Paste Box 1 into "Plan" and Box 2 into "First piece of work". If the form has only one box, paste both.

---

## Box 1: Plan (paste this)

PROBLEM. People leave rubbish at desert camps in Al Dhafra, around Liwa and Tal Moreeb. The municipality runs clean-camp campaigns there, and a Liwa camp owner told CNN they hired 60 people for two weeks to clear old camp rubbish. We think small plastic water bottles are the part families can prevent. One honest gap: we read 25 reports about Al Dhafra and none named bottles. We also found no published count of what rubbish at a Gulf desert camp is made of. So we will ask camping families, and say clearly that their answers are not a rubbish count.

USERS. UAE families and friends who camp in the desert, starting with family camps away from the Liwa festival.

SOLUTION. The Refill Camp kit: two refillable 18.9 L jugs, a pump and reusable cups, lent to a family or gathering. With it comes a free phone app that works offline. You don't need an app to buy a jug. The jug cuts the bottles. Our app sizes the order and measures whether it worked.

CLAIM. "At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."

TESTS (all planned; our exams end 10 Dec)
1. Short survey, 11–14 Dec. We will try to ask about 10 families who camp, with no names: what they drink from, what rubbish they leave or see, and whether they would borrow the kit.
2. Two gatherings: one without the kit on 11 or 12 Dec, then one with it on 13 or 14 Dec, with about the same people and length of time. We count the empty bottles at both.
3. App test, by 14 Dec. At least 5 people use the app on a pretend trip.
4. Bonus: real family camping trips.

LIMITS. Our tests are tiny, not random and probably near Sharjah. Two gatherings can differ by luck, so one pair is early evidence, not proof. We will publish every result, good or bad.

## Box 2: First piece of work (paste this)

BUILT AND WORKING: Refill Camp 1.3.0
- A complete phone web app. It plans a camp's water in big jugs, counts bottles during the trip and compares the result with the family's last trip.
- It works offline and needs no account.
- English and Arabic (a fluent speaker still has to check the Arabic).
- 197 automated tests pass.
- This version is our tested backup.

ALSO READY: our test kits
- Step-by-step plans for the gatherings and the app test, plus consent forms. Our pass and fail rules were written before any test.

NEW: version 2.0 (built, still being checked)
We made the app simpler, with three tabs:
- Plan: how many jugs to bring.
- Camp: tap to count jug refills and small bottles.
- Result: count your rubbish by type (water bottles, juice and soda, bags, food packs, charcoal and wood, other), then see if it worked.
It still works offline and sends nothing unless the user presses Send. Its 168 automated tests pass, but we have not tried it on a real phone yet. We removed the weather and badges because they were extra.

WHAT WE CHANGED, AND WHY
- The problem. We started with water bottles only. Our research showed that rubbish left at camps is the problem people report, so bottles are now the part we try to prevent, and the app counts every type of rubbish.
- No AI counter. We tested 4 free AI tools that count bottles in a photo. The best got 2 of 8 real photos right, so we dropped it.
- Simple on purpose. The organisers' guide says: "A simple project that is honest, tested, and well argued beats an ambitious one built on hype."

NOT DONE YET
We have no test results. Testing starts on 11 Dec.

NEXT
Check 2.0 on real phones, then run the two gatherings, at least 5 app tests and the survey by 14 Dec. If 2.0 has a problem, we test with 1.3.0.

---

## Questions we could ask the organisers (optional)

1. Is an app test with at least 5 real people, on a pretend trip, enough for "tested with at least 2 real people" at Milestone 3?
2. Does our GitHub repo have to be public for Edition 2, and by when? (Last edition's rules said yes.)

More detail: [README.md](../README.md), [gathering test](../evidence/gathering-test.md), [app test](../evidence/usability-test.md).
