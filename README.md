# Refill Camp

**Fewer plastic bottles at Al Dhafra's desert camps.**
Refill Camp is a free phone web app for camping families. It helps them (1) plan their water in big refillable jugs instead of small plastic bottles, (2) count what they use during the trip, and (3) see and share what changed.

Tatweer Hackathon Edition 2 · Track 1 (Environment): "Protecting Al Dhafra's water and nature."

| | |
|---|---|
| Team | TechNebula |
| Members | Muhammad ([ROLE]) and Abdullah ([ROLE]) |
| School | GEMS Westminster School Sharjah |
| Supervisor | [SUPERVISOR] |
| Use the app | [LIVE LINK] |
| See every screen with example data | [LIVE LINK]?demo=1 |
| Demo video | [DEMO VIDEO] |

> **Our testable claim:** "A family camping with Refill Camp throws away at least 50% fewer single-use plastic bottles per person per day than on their last trip."
>
> We test it on real family camping trips from 11 Dec 2026 (planned). We also run a usability test and a refill-gathering test: see the [testing plan](#testing-plan-three-tests). If the claim turns out to be wrong, we will say so here.

**Judges' 3-minute tour**

1. Open [LIVE LINK]?demo=1 to see every screen with example data. A banner says "Example data, not a real trip".
2. Read [the claim and how it could be proven wrong](#6-impact-and-testable-claim).
3. Read [our three tests and their results](#11-evidence-and-validation).
4. Check any number in [docs/sources.md](docs/sources.md).

**Contents:** [1. Challenge](#1-the-challenge) · [2. Problem](#2-the-problem) · [3. Who it is for](#3-who-it-is-for) · [4. Situation](#4-the-situation) · [5. Solution](#5-the-solution) · [6. Impact and claim](#6-impact-and-testable-claim) · [7. Feasibility](#7-feasibility-and-deployment) · [8. Scalability](#8-scalability) · [9. Run or verify](#9-how-to-run-or-verify-it) · [10. Tools](#10-tools-used) · [11. Evidence](#11-evidence-and-validation)

---

## 1. The challenge

We entered **Track 1 (Environment): "Protecting Al Dhafra's water and nature."** The track is sponsored by Ma Hawa, which presents the Ma Hawa Environment Award.

One of the ideas in the track brief is: **"Help visitors and residents keep beaches and campsites clean."** Refill Camp works on campsites.

The brief says: "A strong entry shows: What you are protecting, what threatens it, and evidence that your solution reduces the harm." Here is our answer:

| The brief asks | Our answer |
|---|---|
| What you are protecting | Al Dhafra's desert campsites, and the camels and wildlife that live there |
| What threatens it | Single-use plastic water bottles that become camp rubbish |
| Evidence that the solution reduces the harm | We count the bottles each family throws away on a real trip and compare it with their last trip (see [section 6](#6-impact-and-testable-claim) and [evidence/](evidence/README.md)) |

The rule for every track is: "Pick one place, one group of people and one problem, build the smallest thing that genuinely helps them, and prove that it works." Here is how we followed it:

| | Refill Camp |
|---|---|
| One place | The desert camps of Al Dhafra, especially Liwa and Tal Moreeb during the Liwa International Festival (11 Dec 2026 – 2 Jan 2027) |
| One group of people | Families who go camping there |
| One problem | Their drinking water comes in many small plastic bottles, and the empty bottles become camp rubbish |
| The smallest thing that helps | A free phone web app. No account and no download from an app store. It works offline. |
| Prove that it works | Count the bottles on real trips, compare with the family's last trip, and publish the numbers, even if they are bad |

---

## 2. The problem

Families who camp in Al Dhafra often carry their drinking water as many small single-use plastic bottles. Every empty bottle becomes rubbish at the camp.

**How many bottles?** Here is our own calculation from shop prices and WHO figures (details in [docs/sources.md](docs/sources.md#6-team-calculations)). A family of 5 camping for 2 days, drinking 3 L each per day, needs 30 L of drinking water. In small 500 ml bottles, that is **60 bottles from one short trip**.

**Why it matters.** Plastic left in the desert harms animals. A research paper, "The plight of camels eating plastic waste" (Eriksen et al., 2021, *Journal of Arid Environments*), reports this:

- of more than 30,000 camels from the region evaluated since 2008 by the Central Veterinary Research Laboratory in Dubai, 300 were found after death with "polybezoars" in their stomachs: packed masses of waste, mostly plastic bags and rope;
- the paper gives a "regional mortality rate of 1%";
- five of those masses weighed between 6.2 and 63.6 kg.

The paper is about plastic waste in general, not only bottles. But every bottle a family does not bring is one less piece of plastic that could end up there.

**It is a habit, not a one-off.** A UAE resident typically uses 450 plastic water bottles a year (*reported* by Khaleej Times/WAM in 2024; the article does not name the original source).

---

## 3. Who it is for

**Main users: families who camp in Al Dhafra in winter.** This includes families visiting the Liwa International Festival at Tal Moreeb. Inside each family, the app is for whoever plans and buys the water. That is often a parent, but a teenager can easily run the app for the family.

What these users need:

- **A phone that may have weak signal.** The app works offline after the first visit.
- **No sign-up.** There are no accounts, passwords or personal details.
- **A quick answer.** "How many big jugs should we bring?"
- **A reason to switch.** It shows the bottles and the money they save.

Later users: groups of families who share one camp (the planned camp dashboard), and campers at beaches, which the track brief also mentions.

**Who tests it, and why that is still relevant to Al Dhafra**

- **Our target place is Al Dhafra's desert camps:** Liwa, Tal Moreeb and the rest of Al Dhafra.
- **We are honest about where we are.** Our team is from a school in Sharjah, not in Al Dhafra.
- **Our testers are UAE families who camp in the desert.** Each tester tells us where they usually camp: Liwa / Tal Moreeb, elsewhere in Al Dhafra, another emirate, or "we don't usually camp". The app asks it too, on the Last trip screen.
- **We report that answer next to every result,** so judges can see how many results come from families who camp in Al Dhafra. We never claim results for Al Dhafra's camps that we did not measure there.

---

## 4. The situation

- **Lots of people visit.** The last Liwa International Festival (12 Dec 2025 – 3 Jan 2026, Tal Moreeb) had more than 700,000 visitors over 23 days (Abu Dhabi Media Office, 20 Feb 2026). Nobody has published how many of them camped, so we do not use this number in any calculation.
- **Camping is already planned on phones.** The next festival runs 11 Dec 2026 – 2 Jan 2027. Its first official app lets visitors choose and book camping spots and RV parking (Abu Dhabi Media Office, 18 Oct 2026).
- **Many camps.** There are about 1,700 seasonal winter camps across Al Dhafra's cities (*reported*: this is the reporter's own figure, Aletihad, 2022).
- **Camp rubbish is already a known issue.** Al Dhafra Municipality runs a «نظافة مخيمك أمانة» ("Keep your camp clean") campaign at the festival camps (Aletihad, 23 Dec 2025).
- **Abu Dhabi already acts on plastic bottles.** The Single-Use Plastic Policy aims to recover 50% of the single-use plastic water bottles used in the emirate, "which amounts to 7,500 tonnes" (EAD, 2023). So far EAD reports more than 470 million bags prevented, about 267 million bottles collected, and 7,386 tonnes kept out of landfill (Abu Dhabi Media Office, 22 Apr 2026).
- **What the track sponsor says publicly.** Ma Hawa's sustainability page lists "Bottled water has to come in plastic" as an old assumption. It also says Ma Hawa does not publish plastic-saving figures until they are measured. We follow the same rule: we only report savings we have measured.

**Where Refill Camp fits.** Clean-up campaigns pick up rubbish after it is made. Recycling collects bottles after they are used. Refill Camp works one step earlier. It helps a family not bring the small bottles in the first place.

We have no partnership with any of the organisations above. We only cite their public pages. All sources: [docs/sources.md](docs/sources.md).

---

## 5. The solution

Refill Camp is one web page that works like a phone app. It has 7 screens, shown one at a time with a simple step bar:

| # | Screen | What the family does |
|---|---|---|
| 1 | **Welcome + consent** | Reads what this is ("a school hackathon test") and ticks two boxes: "A parent or guardian agrees to this test" and "I understand only numbers and short answers are saved on this phone, and nothing about us is sent unless I press Send. The weather button only asks Open-Meteo for the forecast of a town I pick, with no personal data". |
| 2 | **Plan your water** | Enters the number of people (1–30), days out (1–14), the weather ("Normal winter day" or "Hot day, over 30 °C"), two ticks that are on by default ("We'll cook with this water", +3 L, and "Washing hands, dishes and wudu", +2 L, per person per day) and optional extra litres (every number has big − and + buttons). A picture shows the right number of big 18.9 L jugs filling up to the planned litres (the 10% spill reserve is striped), with "instead of N small 500 ml bottles" and the money compared (bottles vs jug refills). "Start this trip" saves the plan and makes a random trip code like `RC-4F7K`. Optional **weather box** under the plan: pick a town (Liwa / Tal Moreeb, Madinat Zayed, Ruwais or elsewhere in Al Dhafra) and the first day, press "Check the forecast", and the app shows each day's highest temperature from Open-Meteo. If any day reaches 30 °C it sets "Hot day", otherwise "Normal winter day"; the family can still change it. The forecast is saved for offline use ([plan-390-light.png](docs/screenshots/plan-390-light.png)). |
| 3 | **Before you go (last trip)** | A look back at the last camping trip, with a drawn photo of the camp: people, days, "Where do you usually camp?" (Liwa / Tal Moreeb, elsewhere in Al Dhafra, another emirate, or we don't usually camp), how many small plastic WATER bottles were thrown away, and "How sure are you?" (I counted them / Good guess / Rough guess). This is the **baseline**: the starting number we compare against. Optional: juice or soda bottles and cans, marked "Extra info. Not part of the 50% claim". |
| 4 | **On the trip** | Two big counters: "Small plastic WATER bottle opened" and "Filled a cup or bottle from a big jug". Each has a drawing, the total so far, a "Today" line, a small Undo and a big "Add one" button. Counts save instantly. |
| 5 | **After the trip** | A short checklist that ticks itself off. 1: "Empty small plastic WATER bottles in your rubbish at the end (count them)", the main measure (plus optional juice or soda, extra info only). 2: "How many people actually came?" and "How many days did you actually stay?" (filled in from the plan, so the results use what really happened). 3: "Big jugs used" and "Did you refill a jug anywhere during the trip?" (yes/no, plus an optional place name, never an address). 4: "Would you use Refill Camp again?" (yes / maybe / no), "What was annoying or confusing?" and "Anything else?". |
| 6 | **Results** | The % change in big numbers, and a picture of the old-habit bottle pile shrinking to this trip's pile (the avoided bottles fade to dashed outlines). Bottles per person per day, last trip vs this trip, bottles avoided and the estimated money saved. A plain sentence says honestly whether the 50% claim held for this family, and which people and days were used ("1 day (planned 2)"). Buttons: "Send results to the team" and "Copy as a spreadsheet row". Below them: "Make a picture to share" (the share card, [share-card-1080.png](docs/screenshots/share-card-1080.png)) and the badges from this trip. The menu also has **My badges**, with all 10 badges and how to earn each one. |
| 7 | **Sources** | Every number with its source, link and date checked. Also "About this app" and a "Delete all my data" button. |

Screenshots of every screen are in [docs/screenshots/](docs/screenshots/). They show version 1.3.0 with the example data (`?demo=1`), so no real family's numbers. Every screen is there in English and Arabic, light and dark, 390 px wide (a phone), for example [plan-390-light.png](docs/screenshots/plan-390-light.png) (with the weather box), [trip-390-light.png](docs/screenshots/trip-390-light.png), [results-390-dark.png](docs/screenshots/results-390-dark.png) (with the share card), [challenge-badges-390-light.png](docs/screenshots/challenge-badges-390-light.png) and [arabic-results-390-light.png](docs/screenshots/arabic-results-390-light.png). Plan and Results are also there 1280 px wide (a computer), for example [results-1280-light.png](docs/screenshots/results-1280-light.png). The share card picture on its own: [share-card-1080.png](docs/screenshots/share-card-1080.png) and [arabic-share-card-1080.png](docs/screenshots/arabic-share-card-1080.png).

**How the water plan is worked out.** Every figure comes from the World Health Organization (WHO) or is marked as our choice:

| Part | Litres per person per day | Source |
|---|---|---|
| Drinking and food, normal winter day | 3 | WHO Technical Note 9: range 2.5–3. We use the top because this is the desert (team choice). |
| Drinking, "Hot day, over 30 °C" | 4.5 | WHO (2003) "Domestic Water Quantity, Service Level and Health", Table 2, "Manual labour in high temperatures". WHO does not tie this to an exact temperature, so "over 30 °C" is our label. The app also says "Drink more on hot days". |
| Cooking (box ticked by default) | +3 | WHO Technical Note 9: basic cooking range 3–6, bottom of the range (team choice) |
| Washing hands, dishes and wudu (box ticked by default) | +2 | WHO Technical Note 9: basic hygiene range 2–6, bottom of the range (team choice) |
| Extra (the family chooses) | +0 or more | The family's own number |
| Spill and waste reserve | +10% | WHO: "Assume 10% wastage from spills, leaks and waste" |

Jugs = total litres including the reserve ÷ 18.9, rounded up. The result card says: **"This is a minimum. Don't count on refilling at the camp; bring it all with you."** Refill Camp is about *how* water is carried. It never asks anyone to carry or drink less.

**Design rules we kept:**

- **Works offline.** After the first visit the phone keeps a copy of the app (using a "service worker"), so it works in the desert with no signal.
- **No personal data.** No names, phone numbers, emails, photos or locations, and the app never asks for the phone's location. Numbers are saved only on the phone, and nothing about the family is sent unless the user presses Send. The one other request is the optional weather button: only when it is pressed, the app asks Open-Meteo (`api.open-meteo.com`) for the chosen town's forecast, sending only that town's fixed map point and no personal data. A test checks that no other file goes online.
- **Every number has a source.** All figures live in one file, `src/constants.js`, with their source and date. The Sources screen shows them.
- **Easy to check.** `?demo=1` shows every screen with clearly labelled example data. Each screen also has its own link (`#plan`, `#trip`, `#results` and so on).
- **Readable in the desert sun.** Big buttons (at least 48 px), text at least 16 px, strong contrast, and nothing shown by colour alone. It follows the phone's light or dark setting.
- **Simple enough to explain.** Plain HTML, CSS and JavaScript. No frameworks, no build step, no trackers. Our two fonts (Reem Kufi and Readex Pro, both free under the SIL Open Font License) are files in `fonts/`, not loaded from a font website. Our team can explain every file.
- **English and Arabic.** Every screen works in Arabic, right to left, with a button on the welcome screen and in the menu (the choice is remembered). The words are in `src/lang/en.js` and `src/lang/ar.js`; the Arabic is a draft for a fluent speaker to check, using [docs/arabic-glossary.md](docs/arabic-glossary.md). New features plug in through one list, `src/features/registry.js`, without changing the core screens.

---

## 6. Impact and testable claim

### What one family can save

This is our own calculation from the prices we saw on 8 Dec 2026 ([docs/sources.md](docs/sources.md#6-team-calculations)). A family of 5 camps for 2 days at 3 L of drinking water per person per day, so it needs 30 L of drinking water:

| | Small 500 ml bottles | 18.9 L jug refills |
|---|---|---|
| How many | 60 bottles | 2 refills |
| Cost | AED 59.40 | AED 23.10 |
| **Saving per trip** | | **about 60 bottles and AED 36** |

This counts **drinking water only**, because only drinking water replaces small bottles. The app's full plan also includes cooking and washing water and a 10% reserve. For this family on a normal winter day it shows 88 L, or 5 jugs.

### The claim

> "A family camping with Refill Camp throws away at least 50% fewer single-use plastic bottles per person per day than on their last trip."

**Words explained**

- **Per person per day** means bottles ÷ (people × days). This lets us compare a big family on a long trip with a small family on a short one.
- **Baseline** is the starting number we compare against: the family's bottles per person per day on their **last** trip.
- **Falsifiable** means a test could show the claim is wrong. A good claim must be falsifiable, otherwise it proves nothing.

**How we measure it**

- **Before** = last trip's bottles ÷ (last trip's people × days). This is entered in the app *before* the family leaves, and it is never changed afterwards.
- **Now** = the empty small plastic water bottles counted in the rubbish at the end of this trip ÷ (the people who actually came × the days they actually stayed). If the family could not count, the app falls back to its "bottle opened" counter and says so.
- For one family, the claim **held** if Now is at most half of Before.

### How the claim could be proven wrong

**The claim is wrong for a family** if its bottles per person per day this trip are more than half of its last trip's. We will report every family where this happens.

**The app may not be the cause** if the comparison family also drops a lot. A comparison family camps normally without the app. If its bottles also fall by 50% or more, the drop may come from something else (the weather, festival rules, or simply being watched). Then we cannot say the app caused it, and we will say so.

We will also report these warning signs:

- **The two counts disagree.** The "Small plastic WATER bottle opened" counter is much higher than the count in the rubbish. That may mean the rubbish count missed some bottles. We publish both numbers.
- **Families stop using the app.** They do not finish, or they answer "no" to "Would you use Refill Camp again?"

### Rules we set before the test (team protocol choices)

We wrote these down before the first family trips (planned from 11 Dec 2026), so we cannot change them to fit the results. The full version is in [evidence/README.md](evidence/README.md#2-rules-we-fixed-before-the-test).

- **What we count:** empty single-use plastic **water** bottles of any size smaller than a big jug. A 1.5 L bottle counts as 1. The same rule applies to the last trip and this trip.
- **Other drinks** (juice, soda and laban bottles and cans) are recorded separately as extra information. They never change the result.
- **The overall verdict:** we report "X of N app families met the claim". N includes every app family that started. The verdict is one of three:
  - **supported:** at least 2 finished app families met the claim, and none failed it;
  - **failed:** any finished app family did not meet it, and we explain what happened;
  - **could not be tested:** anything else.
- **A blank result is not a pass.** If a family had no baseline (for example, 0 bottles last trip, or they could not remember), the result is "could not be tested".
- **In short:** the claim is supported only if at least 2 finished app families meet it and no finished family fails it. Any failure is reported honestly.

### Honest limits

- **The baseline is a memory.** Families remember their last trip, and memory can be wrong. The app asks "How sure are you?" and we report the answer next to every result.
- **The data is self-reported.** Families count their own bottles. Photos of the counted bottles (no faces) help, but they are not proof.
- **The sample is small.** With 2 to 4 families, the results show whether the idea can work, not how well it works for everyone.
- **Being watched changes behaviour.** Families who know they are in a test may use fewer bottles anyway. That is why we try to include a comparison family.
- **We measure bottles used, not litter found.** Fewer bottles brought means fewer bottles that can become desert litter, but we do not survey litter around camps.
- **Our testers may not camp in Al Dhafra.** We are a Sharjah school team, so we report where each tester usually camps next to their result.

---

## 7. Feasibility and deployment

**Cost to run the app: nothing.** The app is a set of static files (files that are just sent to the phone as they are, with no server program). They are hosted free on GitHub Pages. There is no server, no database and no accounts to look after.

**Cost to a family (prices seen 8 Dec 2026):**

- **Refillable jugs:** AED 15 each, bought once. A family that already has a water-dispenser jug at home can use it.
- **Refills:** AED 11.55 for 18.9 L, when an empty jug is handed in.
- **Per litre** (our calculation): about AED 0.61 from a jug refill, compared with AED 1.98 from 500 ml bottles.
- **First trip** (our calculation, for the worked example's drinking water): 2 new jugs plus 2 refills cost AED 53.10. That is already less than AED 59.40 for 60 small bottles.

**How families get it:**

1. The team shares the link by WhatsApp or a QR code.
2. The family adds it to their home screen.
3. From then on it opens like an app and works offline.

**How we deploy:** we push the files to GitHub, and GitHub Pages serves them. The app uses only relative links, so it works from any folder, including a GitHub Pages sub-path.

**Status (the team ticks these as they happen):**

- [ ] Core screens usable on a phone (target: 11 Dec 2026, night)
- [ ] Live on GitHub Pages: [LIVE LINK]
- [ ] Tests passing (`npm test`)
- [ ] Every source in [docs/sources.md](docs/sources.md) re-checked by a team member against the original page
- [ ] Test A: usability test with at least 2 people by Sun 13 Dec 2026 (5–10 in total)
- [ ] Test B: at least 1 pair of gatherings counted (11–18 Dec 2026)
- [ ] Test C: real family trips done (11–18 Dec 2026)
- [ ] Outreach emails checked by our supervisor and sent ([docs/outreach/log.md](docs/outreach/log.md))
- [ ] Milestone 3, "working core, tested with at least 2 real people" (15 Dec 2026, 23:59 UAE)
- [ ] Final submission, "working MVP and all proof" (19 Dec 2026, 23:59 UAE)

**Limits we know about:**

- **Jugs are heavy.** 18.9 L of water weighs about 19 kg, so families need a tap or pump, and someone strong enough to lift the jug.
- **Very small trips don't save money.** Our calculation: 1 person on a 1-day trip drinks 3 L, which is 6 small bottles (AED 5.94). One jug refill costs AED 11.55. The app shows the money honestly even when bottles are cheaper. The plastic saving is still real.
- **Refill points in the desert are not confirmed.** That is why the app tells families to bring all their water with them.
- **Data is saved in one browser only.** If a family opens the app from WhatsApp one day and from the home-screen icon the next, it looks empty. The welcome screen and the tester sheet say: "Always open Refill Camp the same way, for example from your home screen icon."
- **The Arabic is a draft.** A fluent Arabic speaker on the team must read it before families use it. Our tester sheet, consent form, test sheets and outreach emails also have Arabic drafts, which a fluent speaker still has to check.
- **The data is self-reported and the baseline is a memory.** See [Honest limits](#honest-limits).

---

## 8. Scalability

**More users cost nothing more.** Each phone does its own maths and keeps its own data, so more families do not need a bigger server.

**A "what if" estimate (not a result).** If 1,000 camping families each made one trip like our worked example (5 people, 2 days) in a season, they would avoid about **60,000 small bottles**. That is 1,000 × 60. We chose 1,000 because it is fewer than the about 1,700 winter camps *reported* in Al Dhafra. We do not multiply by the festival's 700,000 visitors, because nobody has published how many of them camped.

**Upgrades**

Built after the first version (in version 1.3.0):

1. **Share card.** A picture of the family's result that they can share. It has no names on it.
2. **Live weather.** A free forecast from Open-Meteo (no key needed), asked only when the family presses its button. A forecast of 30 °C or more sets the plan to "Hot day".
3. **Camp challenge.** 10 badges for planning, counting and finishing. They never reward a small number of bottles, so nobody has a reason to count low.
4. **Arabic.** Every screen in Arabic, right to left. It is a draft for a fluent speaker to check.

Next:

5. **Confirmed refill map.** Show only refill points the team has confirmed by phone, each with the date it was confirmed (`data/refill-points.json`). The questions we ask are in [docs/refill-call-script.md](docs/refill-call-script.md).
6. **Tap-to-count photo.** The family photographs the empty bottles laid out and taps each one to count it. We tried automatic AI counting first and dropped it (see [Tools used](#10-tools-used)).
7. **Evidence board.** Show the team's measured results inside the app.
8. **Leaderboard.** Like the badges, it must never reward a small bottle count.

Later: a **camp dashboard**, where several families in one camp see the total bottles they avoided together.

**Other places it could work (ideas only, no agreements):**

- Beaches, which the track brief also names.
- School trips.
- Next to the festival's camping-booking app, because both are used when a family plans its trip.

The same app works with different numbers in the sources file.

---

## 9. How to run or verify it

**Try it online:** [LIVE LINK]. Add `?demo=1` to see every screen with example data.

**Run it on your computer** (you need Python):

```
python -m http.server 8080
```

Run this in the project folder, then open <http://localhost:8080/> in a browser. Each screen has its own link: `#welcome`, `#plan`, `#before`, `#trip`, `#after`, `#results`, `#sources`. For example: <http://localhost:8080/?demo=1#results>.

**Run the tests** (you need Node.js; no packages to install):

```
npm test
```

The tests check the water plan maths (`src/plan.js`), the trip results and the claim check (`src/trip.js`), the pictures' numbers, the results spreadsheet columns, the words (every key exists in English and Arabic, with the same placeholders, the glossary's words and no stray English), the feature registry, each feature (weather, badges, share card), that only the weather box goes online, and that every app file is saved for offline use.

**After adding, renaming or deleting an app file or a feature**, run `npm run precache` to update the offline file list in `sw.js`, and change `APP_VERSION` in `src/constants.js` and `CACHE_VERSION` in `sw.js`. To add a feature, copy `src/features/example/` and follow the steps at the top of `src/features/registry.js`.

**Check our work:**

| To check... | Look at |
|---|---|
| Every number and its source | The app's Sources screen, `src/constants.js`, [docs/sources.md](docs/sources.md) |
| How "claim held" is decided | `src/trip.js` and its tests |
| How we test (three tests) | [evidence/README.md](evidence/README.md), [usability test](evidence/usability-test.md), [gathering test](evidence/gathering-test.md) |
| What the app should do | [docs/spec.md](docs/spec.md), our single source of truth |

**What is in this repo:**

| Path | What it is |
|---|---|
| `index.html`, `app.js`, `sw.js`, the manifest | The app's page, start-up code and offline support |
| `src/plan.js`, `src/trip.js`, `src/store.js`, `src/constants.js` | The maths and the saving (no page code, fully tested) |
| `src/screens/` | One file per screen, plus its CSS |
| `src/ui/` | The frame, the router, shared parts, the drawings and the colours |
| `src/lang/` | The words: `en.js` (English) and `ar.js` (Arabic, a draft for review) |
| `src/features/` | Extra features: `registry.js` is the list; `weather/`, `challenge/` (badges) and `share-card/` are switched on; `example/` is a template |
| `fonts/` | Our two fonts and their licences |
| `tools/precache.mjs` | Makes the offline file list (`npm run precache`) |
| `tools/check-arabic.html` | Opens every screen in Arabic and lists any English left on it |
| `tests/` | Tests, run with `npm test` |
| `docs/spec.md` | The build spec |
| `docs/sources.md` | Every source, with links and dates |
| `docs/arabic-glossary.md` | The Arabic words the app uses, kept the same everywhere |
| `docs/checkin-2.md` | Our plan and first piece of work for Check-in 2 (10 Dec 2026) |
| `docs/outreach/` | Draft emails (English and Arabic) to Ma Hawa, Al Dhafra Municipality and the Liwa festival organisers, and a log of replies |
| `docs/refill-call-script.md` | What we ask when we phone a possible refill point |
| `docs/screenshots/` | Pictures of every screen |
| `data/refill-points.json` | Possible refill points found on public pages. All are **unconfirmed**. None is shown in the app until the team confirms it by phone. |
| `evidence/` | The three tests (usability, refill gathering, family trips), consent form, tester sheet, results files and feedback |

---

## 10. Tools used

- **Plain HTML, CSS and JavaScript** (ES modules). No frameworks and no build step.
- **Browser features:** a service worker (works offline), `localStorage` (saves numbers on the phone), the Web Share API (the Send button), a `<canvas>` (draws the share card picture) and a web app manifest (home-screen icon).
- **Open-Meteo's free forecast API** for the weather box (data under CC BY 4.0, credited next to the forecast). It is the app's only request to another website, and only when the family presses the button.
- **Node.js built-in test runner** (`npm test`) for the tests.
- **Reem Kufi and Readex Pro** fonts (SIL Open Font License), kept as files in `fonts/`.
- **Headless Microsoft Edge** (Edge running without a window) for the screenshots.
- **Python's `http.server`** to run the app locally.
- **GitHub and GitHub Pages** for the code and the free hosting.
- **On-device AI bottle counting: tested, then dropped.** We wanted the app to count the empty bottles from one photo, on the phone, with no upload. We tested 4 free detectors that can run in a browser: COCO-SSD, MediaPipe EfficientDet-Lite0 and EfficientDet-Lite2, and SSD-MobileNetV2. We used 17 openly licensed photos plus 5 synthetic ones. On the held-out real photos of bottles laid out for counting, the best detector got only 2 of 8 counts right to within 10% (or within 1 bottle). Counts that wrong would spoil our evidence, so the AI counter is not in the app. Next we will build a **tap-to-count photo** instead: the family takes a photo of the laid-out bottles and taps each bottle to count it.
- **An AI assistant (Claude)** for research and coding help. The rules encourage this: "All AI tools are encouraged". Every fact it found is listed with its original link and the date it was read in [docs/sources.md](docs/sources.md), so anyone can check it. A team member re-checks each source before the final submission, and our team must be able to explain every file.

---

## 11. Evidence and validation

**Status: no results yet. All three tests are planned for 11–18 Dec 2026.** Every results table below stays empty until a real test fills it. We never fill a row with made-up numbers.

### Testing plan: three tests

**Our school calendar** (from the school newsletter):

- Term 1 exams run Tue 8 – Thu 10 Dec 2026;
- Thu 10 Dec is the last day of term;
- the winter break runs Mon 14 Dec – Sun 3 Jan.

So there is no normal school day for a big school test before 15 Dec, and all three tests happen outside school. The dates below are planned windows.

| Test | What it shows | Who | When (planned) | How | Results file |
|---|---|---|---|---|---|
| **A. Usability** | Whether people can use the app without help. This is our Milestone 3 test. It does **not** test the bottle claim. | 5–10 classmates, teachers and family members. Each one plans a pretend family desert trip while we record whether they managed it, how long it took and what confused them. | Fri 11 – Mon 14 Dec, with at least 2 people by Sun 13 Dec | [usability-test.md](evidence/usability-test.md) | [usability-results.csv](evidence/usability-results.csv) |
| **B. Refill gathering** | Real bottle counts from a gathering with big jugs and cups planned with Refill Camp, compared with a similar gathering without jugs. It has its own draft claim, separate from the family claim. | A family or friends' desert outing, a majlis or a sports practice. A school event only if one is possible. | 11–18 Dec | [gathering-test.md](evidence/gathering-test.md) | [gathering-results.csv](evidence/gathering-results.csv) |
| **C. Family camping trips** | The **only** test of our family claim. It depends on families' own trip plans, so we treat it as a bonus: if fewer than 2 families finish, the family claim is reported as "could not be tested". | At least 2 app families (we aim for 3–4), and ideally 1 comparison family | Fri 11 – Sun 13 Dec, and the winter break, 14–18 Dec. More trips during the festival (until 2 Jan) are added afterwards. | [evidence/README.md](evidence/README.md) | `evidence/results.csv` |

**What goes into each deadline**

- **Milestone 3** (Tue 15 Dec, 23:59 UAE), "Your working core, tested with at least 2 real people": test A, plus any tests B and C that are already finished.
- **Final** (Sat 19 Dec, 23:59 UAE), "Your working MVP and all proof": all three tests, with rows added by Fri 18 Dec, night.

**Rules for every test**

- Only **water** bottles count toward any claim. A 1.5 L bottle counts as 1. Juice, soda and laban are recorded separately, as extra information.
- No names and no faces. Anyone under 18 needs a parent's or guardian's OK.
- Every person, family and gathering we test stays in the results, including the bad results and the people who stopped early.

### Results: A. usability test

**To be filled after the sessions (planned 11–14 Dec 2026).** Full method and results: [evidence/usability-test.md](evidence/usability-test.md).

| Task | Did it alone | Needed help | Not done | Median time (s) |
|---|---|---|---|---|
| 1. Plan water (5 people, 2 days, hot day) | | | | |
| 2. Record the last trip | | | | |
| 3. Tap the counters | | | | |
| 4. Finish the After screen | | | | |
| 5. Read the result and explain it | | | | |

- People tested (and where they usually camp): To be filled after the sessions
- Median ease (1–5) and "would your family use it?": To be filled after the sessions
- What we changed because of this test: To be filled after the sessions

### Results: B. refill gathering test

**To be filled after the gatherings (planned 11–18 Dec 2026).** Full method and results: [evidence/gathering-test.md](evidence/gathering-test.md).

Draft claim for this test (**draft, team to approve**): "At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."

| Pair | Kind of gathering | Baseline: water bottles per person | Jug gathering: water bottles per person | Change % | Held? | Fair pair? |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |

- Complete pairs, and the verdict: To be filled after the gatherings

### Results: C. family camping trips

**To be filled after the family trips (planned 11–18 Dec 2026).** The full protocol is in [evidence/README.md](evidence/README.md):

- at least 2 "app" families, plus ideally 1 "comparison" family that camps normally without the app;
- before, during and after steps;
- a results spreadsheet;
- photos with no faces;
- what we do if the claim fails.

**Summary of results** (a subset of the spreadsheet columns; all 30 columns are in [evidence/README.md](evidence/README.md#11-results). "Usually camps" is the `camp_region` column. It and the two other-drinks columns are extra info, not part of the claim):

| trip_code | group | usually camps | people | days | baseline_sureness | count_source | before_per_person_day | now_per_person_day | change_pct | claim_held |
|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | |
| | | | | | | | | | | |
| | | | | | | | | | | |

- App families that started: To be filled after the family trips
- App families that finished: To be filled after the family trips
- App families that met the claim: To be filled after the family trips
- Comparison family's change: To be filled after the family trips
- Verdict (supported / failed / could not be tested): To be filled after the family trips

### What the evidence folder will hold

- [ ] `evidence/usability-results.csv`: one row per person (test A)
- [ ] `evidence/gathering-results.csv`: one row per gathering (test B)
- [ ] `evidence/results.csv`: one row per family (test C), using the columns in `evidence/results-template.csv`
- [ ] `evidence/feedback.md`: families' own words, copied exactly
- [ ] `evidence/photos/`: jugs and counted bottles, with no faces
- [ ] The tester log in `evidence/README.md`: trip codes only, no names, and where each family usually camps
- Signed consent forms stay on paper with our supervisor. They are never uploaded.

We wrote the claim, the counting rule and the pass/fail rule before the trips, on [DATE RULES WRITTEN]. The file history on GitHub shows when.
