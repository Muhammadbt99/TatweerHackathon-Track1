# Refill Camp

[![Tests](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml/badge.svg)](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml)

**Bring the big jug. Take every bag home.**

A kit and a phone app that cut the rubbish a family's desert camp leaves behind, starting with small plastic water bottles.

▶ **[Try the app](https://track1.technebula.org/)** · **[Watch the 2-minute demo](https://track1.technebula.org/demo/)** · **[Pitch video](docs/pitch/refill-camp-video.mp4)** · **[Slides](docs/pitch/refill-camp-pitch.pdf)** ([PowerPoint](docs/pitch/refill-camp-pitch.pptx)) · **[Watch 5 people test it](https://drive.google.com/drive/folders/1CtzPigMvbtiNAAsLZG55ET9Zba_oEufj?usp=sharing)** · **[Survey of 50 people](docs/survey.md)**

Tatweer Hackathon Edition 2, Track 1: Environment ("Protecting Al Dhafra's water and nature") · Team TechNebula: **Muhammad** and **Abdullah**, GEMS Westminster School Sharjah · Version 2.21.5 works

| Plan the water | Tap at camp | See your result |
|---|---|---|
| <img src="docs/screenshots/v2-plan-390.png" width="240" alt="Plan tab: the full plan (drinking, cooking and washing) in big jugs instead of small bottles"> | <img src="docs/screenshots/v2-camp-390.png" width="240" alt="Camp tab: one button for filling from a jug, one for opening a small bottle"> | <img src="docs/screenshots/v2-result-390.png" width="240" alt="Result tab, with example data: 77% fewer small water bottles than last trip"> |

The Camp and Result screenshots use example data.

### For the judges

| Criterion | What we have | Proof |
|---|---|---|
| **Working MVP** | ✅ Live, in English and Arabic, works offline | [App](https://track1.technebula.org/) · [Demo](https://track1.technebula.org/demo/) · [Features](#3-the-solution) |
| **Problem and fit** | ✅ News, a camel study and a rubbish count at 5 Al Dhafra camps | [Section 1](#1-the-problem) · [Sources](docs/sources.md) |
| **Evidence from users** | ✅ 5 testers on video, and what we changed<br>✅ Survey of 50: of 47 campers, **12 would borrow a jug kit, 20 might**<br>⚠️ 2 gatherings, watched but not counted<br>❌ Our 50% claim is not tested yet | [Testing](#7-testing) · [Survey results](docs/survey.md) · [Survey answers](survey-answers.csv) · [Claim, written before testing](https://github.com/Muhammadbt99/TatweerHackathon-Track1/tree/prereg-2026-12-10/evidence/gathering-test.md) |
| **Novelty** | ✅ Cuts bottles before the trip, not after it | [How this is different](#how-this-is-different) |
| **Feasibility and impact** | ✅ One volunteer, AED 120–185 a kit, free app | [Section 5](#5-feasibility) · [Section 6](#6-scalability) |
| **Partnership** | ❌ No partner has agreed yet | |

✅ done · ⚠️ partly · ❌ not yet

**What is real and what is example:** the app, the 5 tester videos, the survey and the camp rubbish count are real. The demo and `?demo=1` use one made-up example family, and the kits shown in the Kit library there are made-up too. The two gatherings were watched, not counted. No partner has agreed yet.

| | |
|---|---|
| **What we protect** | Al Dhafra's desert camping areas, and the camels and wildlife that live on them. |
| **What threatens it** | Rubbish left at camps, including plastic bottles, which are found in the plastic that kills camels. |
| **What we do** | A shared kit (two big refillable jugs, a pump and steel cups), lent by a group of families or a shop, so fewer small bottles reach camp. The app also helps them take every bag home. The app sizes the order, counts bottles against their last trip, and checks the bags before they drive home. |

**Others pick rubbish up after the trip. We stop some of it arriving.**

### For judges: a 2-minute tour

1. **Watch the demo** (under 2 minutes, plays by itself): <https://track1.technebula.org/demo/>
2. **Open the app on a phone**: <https://track1.technebula.org/> → tick the two boxes → Start → **Plan**: change people and days; the jugs and the "instead of N small bottles" change with them.
3. **Start the trip** (leave "Add your last trip" unticked to skip the questions) → **Camp**: tap the jug and the bottle; a goal bar fills.
4. **Trip finished** → tap the rubbish pictures → a few short questions → **Result**: bottles per person per day, badges, a picture to share.
5. Switch to **Arabic** in the menu ⋯, or turn on airplane mode: it all still works.
6. **Evidence**: our 5 testers on video ([Google Drive](https://drive.google.com/drive/folders/1CtzPigMvbtiNAAsLZG55ET9Zba_oEufj?usp=sharing)) and what we changed (§7).

Every number below has its source in [docs/sources.md](docs/sources.md).

## 1. The problem

**Rubbish is left at desert camps in Al Dhafra.**

- The municipality ran clean-camp campaigns at the Liwa festival in December 2023 and December 2025.
- A Liwa camp owner hired 60 people for two weeks to clear "piles of trash" left by campers (CNN, 2022).
- Of 25 news and official reports about Al Dhafra (2022–26), 9 mention rubbish left at camps.

**It harms camels.** 300 of more than 30,000 camels examined since 2008 died from rubbish they swallowed, mostly plastic bags and ropes. The plastic includes "parts of plastic bottles and caps", and the study names campers as a source (Wernery and others, 2021).

**The law leaves bottles out.** The UAE's 2026 single-use plastic ban covers cups, cutlery, plates, straws, foam boxes and bags, but not water bottles.

### Our case study: camp rubbish in Al Dhafra (December 2026)

No one has published what desert camp rubbish is made of, so we checked ourselves, in two ways.

**1. A rubbish count**

| | |
|---|---|
| **Where** | Camping area in Al Dhafra |
| **Who counted** | A volunteer, a friend of the team (not a team member) |
| **Which camps** | 5 camp spots, picked at random from about 12 passed |
| **The rule** | Count all rubbish within about 10 m of each camp |

- **About 40 rubbish items per camp** (about 200 in all).
- **About 1 in 7 items (13.7%) were plastic water bottles or caps.** UAE coastal clean-ups found about 1 in 6 items were plastic drink bottles.
- **Most rubbish lay within about 5 m of the camp,** which suggests campers left it rather than it blowing in.

**2. A "top 3" question**

We asked people who live near the camping area or camp there often: "What are the top 3 rubbish items you notice at the camp spots?"

1. Food containers
2. Metal and broken gear, such as tent parts
3. Plastic water bottles

**Limits:** one volunteer, 5 camps, one visit, so the true bottle share could be anywhere from 9% to 19%. The "top 3" is what people notice, not a count.

**Bottles are a real part of camp rubbish, not most of it, and the one part a family can cut before the trip starts.**

| Who | What they do | When |
|---|---|---|
| Municipality, Tadweer | Clean-camp campaigns and camp walkthroughs | After the rubbish is made |
| Clean-up and reporting apps | Find, report and pick up rubbish | After the rubbish is made |
| **Refill Camp** | **Fewer bottles carried in, every bag taken home** | **Before and during the trip** |

## 2. Who it is for

**Families who camp in Al Dhafra's desert in winter.**

- A municipality campaign visited **1,715 winter camps** in Al Dhafra in one winter (2021–22).
- We start with family camps **away from** the festival's refill stations.
- They carry all their water in. A family of 5 on a 2-day trip drinks about 30 L: **60 small bottles**.

## 3. The solution

**The kit:** 18.9 L water-company jugs, a manual pump, steel cups and a carry handle. Two jugs hold the drinking water for a family of 4–5 on a 2-day trip. The Plan tab adds jugs for cooking, washing and wudu, and for hot days, so its number is often higher (a family of 4 for 2 days: 4 jugs on a normal day, 5 when hot). The water company can refill and check the jugs, as it does for homes.

**Who runs it:** the families who camp together, with **one volunteer kit keeper**. The keeper stores the kits, lends them out, checks each one when it comes back, holds the deposits, and keeps the list in the app's kit library (menu → Kit library). Families book a kit with the keeper, take it on the trip and bring it back.

**The app:**

| Tab | What it does |
|---|---|
| **Plan** | Pick people, days and the first day. The weather forecast sets the water needed, and the app shows how many jugs to bring instead of how many small bottles. |
| **Camp** | Tap "Filled from a jug" or "Opened a small bottle". A goal bar shows how many small bottles they can open and still beat the last trip. Packing list and a "before you drive home" bag check. |
| **Result** | Count the rubbish by tapping pictures, then see last trip's bottles next to this trip's, per person per day. |

**Also in the app** (menu ⋯):

| Feature | What it does |
|---|---|
| Camp spot photos | A photo on arrival and one before leaving, side by side on the Result tab, shared as one picture |
| Before you drive home | Every bag in the car, fire out, nothing buried; where to drop the bags |
| Weather and wind | Forecast for 11 places in Al Dhafra; a warning to tie bags shut on windy days |
| Packing list | Built from the plan: jugs, pump, a cup for each person, a bag for each day |
| Kit library | For the kit keeper: each kit, who has it, deposits held, QR stickers to print |
| Check a water order | For shops and group trips: is the order enough water for the trip? |
| Refill station counter | For a stall or event: tap each time a big jug is emptied |
| Report a rubbish spot | Writes a short message to send to the authorities, with no photo or location |
| Bottle Avalanche, What we protect | Watch a family's small bottles pile up; the camels and wildlife plastic harms, with sources |
| Your trips, Emergency numbers | Every past trip and its badges; one tap to call 999, 998, 997 |

It works offline, in English and Arabic, with no account and no location.

**The plan:** per person per day, 3 L for drinking (4.5 L when hot), 3 L for cooking and 2 L for washing and wudu, plus 10% for spills (WHO figures).

<p>
<img src="docs/screenshots/v2-rubbish-390.png" width="200" alt="Counting rubbish by tapping six pictures">
<img src="docs/screenshots/v2-result-390-ar.png" width="200" alt="Result tab in Arabic">
</p>

### How this is different

| What exists | What it does | What it leaves out |
|---|---|---|
| Home jug delivery | Big jugs for homes | Only 8 of the 47 campers we asked mostly drink from refillable jugs. Delivery doesn't plan how many a trip needs, and there is no pump, cups or way to share kits |
| Dubai Can refill stations | Free refills in Dubai streets and parks | No stations at the family camps away from the Liwa festival |
| Camp clean-up and checkout apps | Rubbish counted or checked after the trip | The bottles are already at camp. We cut them before the trip |

Refill Camp joins the three steps no one joins: **plan the water in jugs, lend the kit through a volunteer, and count the bottles against the family's own last trip.**

## 4. Testable claim

> **"At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."**

We count real bottles, because published evidence is weak: a river refill station saw 24% fewer bottles but it was "not statistically significant", and Dubai Can's "30 million bottles" is litres divided by half a litre, not a count.

**One family of 5, 2 days:** 60 small bottles for AED 59.40, or 2 jug refills for AED 23.10.

**Result so far: two gatherings.**

| | With the app and jugs | Without the app (3 families) |
|---|---|---|
| **Rubbish left** | Very little: only disposable spoons, forks and some disposable cups | A lot: charcoal thrown around, plates and water bottles everywhere, and 1 broken chair left behind |
| **What they said** | The app reminded them to pick everything up and showed what they still had to do | |

We used what was left at the first gathering to fix gaps in the app. Both are what people saw and told us, not a bottle count. By our own pre-registered rules, the 50% claim is **not tested yet**: this is early evidence only.

## 5. Feasibility

| | Cost |
|---|---|
| **One kit** | About **AED 120–185**: two jugs AED 30, pump AED 27.68, steel cups about AED 50–90, handle about AED 10–35 |
| **Water** | About AED 0.61 a litre from a jug, AED 1.98 a litre in small bottles |
| **The app** | Free. Plain files on free hosting |

- A family that **borrows** a kit saves about AED 36 from the first trip.
- A family that **buys** a kit is ahead after **3 to 5 trips**.
- **Lost kits:** the kit keeper takes a refundable AED 50 deposit (deposits cut losses in a festival cup study).

**Who runs it, who pays, who benefits**

| | |
|---|---|
| **Runs it** | One volunteer kit keeper for a group of families. About 15 minutes per loan: hand over, check it back, rinse, note it in the kit library |
| **Pays** | The group of families shares the kits (about AED 120–185 each, once). Each family pays its own refills, which cost less than the small bottles it replaces |
| **Benefits** | Families save money from the first borrowed trip. Al Dhafra gets fewer bottles carried into camps, and every bag checked home. Camels and wildlife meet less plastic |
| **Starting size** | 3 kits for a group of about 10 families: about AED 360–555 in all |

**Known problems**

- Full jugs weigh about 19 kg. The pump means nobody tips them.
- One person for one day pays less for small bottles than for a refill.
- Jugs must stay in the shade in hot weather.

## 6. Scalability

- **More families:** each phone does its own maths, so more users cost nothing.
- **More kits:** any group of families or shop can start lending kits. Ten kits cost about AED 1,200–1,850, and each is used again and again.
- **More places:** beach camping, school trips, sports days and majlis gatherings.

| Route | Why it fits |
|---|---|
| Groups of families | Families who camp together share a few kits, run by one volunteer kit keeper. A new group copies the same set-up |
| Liwa festival app | Visitors already book camping spots in it, so a booking could offer a kit |
| Tadweer at Tal Mureeb | Its teams already walk through camps to talk about waste |
| EAD Murshed Youth Rangers (14–17) | Students could look after their school's kits |
| Schools | A school keeps 2–3 kits and lends them like library books. |
| Water shops | A shop that sells refills can lend kits too. |

**What if:** 1,000 families making one trip like our example would use 60,000 small bottles. At our 50% goal, that is about 30,000 fewer. That is about 100 kit-keeper groups of 10 families. We have no agreements with anyone yet.

## 7. Testing

5 testers outside our team tried the app and gave feedback:

- 1 went camping recently
- 1 camped in Al Dhafra last year
- 1 is planning a camping trip to Al Dhafra
- 2 camped in Dubai, not Al Dhafra

**Interview videos** (each tester using the app on a video call, names hidden): **[Google Drive folder](https://drive.google.com/drive/folders/1CtzPigMvbtiNAAsLZG55ET9Zba_oEufj?usp=sharing)**

**Our survey** (11–14 December 2026) · **[All questions and results](docs/survey.md)** · **[Answers, no names (CSV)](survey-answers.csv)**

50 adults answered five questions, 29 on WhatsApp and 21 in person. The answers were voice recorded, then turned into text with AI. 3 don't usually camp, so the results below are from the **47 who do**. 42 of those camp in Al Dhafra: 32 around Liwa and Tal Moreeb, 10 elsewhere in the region.

*"If you could borrow a free kit for your next trip (two big refillable water jugs, a pump and cups), would you?"*

| Answer | All 47 campers | The 20 who mostly drink from small bottles |
|---|---|---|
| **Yes** | 12 | **10** |
| **Maybe** | 20 | 7 |
| No | 7 | 3 |
| We already use jugs | 8 | 0 |

| We also asked | Most common answers, out of 47 |
|---|---|
| What do you mostly drink water from at camp? | Small bottles 20 · a mix 11 · big refillable jugs 8 · big bottles 6 · something else 2 |
| What rubbish do you see most often, left at camping places? (up to 3) | Bags 25 · **water bottles 22** · charcoal and wood 14 · food packs 14 |
| What does your group throw away most on a trip? (up to 3) | Food packs 24 · **water bottles 19** · charcoal and wood 10 · bags 6 |

**What we learned:**

- Small bottles are the most common way to drink at camp, and the families who use them are the keenest to borrow a kit: half said yes.
- Most people are not sure yet. "Maybe" was the biggest answer. Their comments raised who washes shared jugs, where to pick the kit up, and space in the car. The kit keeper rinses each kit between loans (§5); pick-up and car space are still open.
- Water bottles came second in both rubbish questions, not first. Bags and food packs came first, which is why the app also checks every bag home.

**Limits:** these are people we could reach, not a random sample. All of them answered in English, we did not record how many people did not reply, and saying "yes" is not the same as borrowing. The survey asked about the kit, not the app.

**What each tester said** (short notes from the video transcripts, in their words where quoted)

| Tester | What they liked | What they asked for |
|---|---|---|
| 1 | The art, and that the page turns right to left in Arabic. "Really nice, very cool." "I would use it." | Sound effects ("feels very bland" without them), a clear "this is my first time" choice, taps that look more like buttons on a laptop, a back button on the sources page. Thought saving AED 4 is small for one trip. |
| 2 | The lists: "I like having some lists to tell me, hey, did you do this?" The money saved and how well the trip went. The picture to share. "It's very interactive, so it's more encouraging." | A way to undo a wrong tap, your own items on the checklist, maybe a leaderboard. Would use it on a phone, not a laptop. |
| 3 | "I really like the animations." "It's really user friendly." The packing list and its print option. "Okay, I loved it." | Move the numbers and sources out of the way into their own corner ("I'm not a big numbers person"). Add your own items to the checklist. |
| 4 | The choice for a first ever trip, night counting, the printable list, the picture to share: "this is actually really good." "I would use it personally." | Make it look simpler for new users, and bigger on a laptop screen. |
| 5 | "This is a good thing for people like me who haven't camped." "The design is very nice, it's very immersive." The animals in the back show the damage. | A simpler Plan tab with the sources moved lower down, and a friendly competition with other families. |

What we changed after these notes: sound effects on taps, ticks and the result; an undo button on each counter; "add your own" items on the packing list; the sources behind one short "How we worked it out" link. Still open: a leaderboard (we keep everything on the phone, with no accounts).

**What we learned, and what we changed**

| What we saw | What we changed | Version |
|---|---|---|
| Forms asked again for things the app already knew (who came, how many days, the last trip) | Finishing a trip no longer asks who came or for how many days, and a new trip fills in the last trip from the phone | 2.9.0, 2.12.0 |
| Picking the first day of the trip was fiddly (tester 1) | 7 big day buttons plus "Other date", and the weather forecast loads by itself | 2.7.3, 2.16.0 |
| Wanted a "this is my first time" choice (testers 1 and 5) | A first camping trip needs no last trip: the questions are skipped | 2.9.0, 2.16.0 |
| Wanted their own items on the checklist (testers 2 and 3) | "Add your own" on the packing list, kept for every trip | 2.14.0 |
| Too many numbers and sources on the Plan tab (testers 3 and 5) | Every number and source moved to one "How we worked it out" page, with a Back button | 2.13.0, 2.15.1 |
| "Feels very bland" without sound (tester 1) | Sounds for taps, ticks, pouring, the photo and the result, with an off switch | 2.21.0 |
| What if I tap by mistake? (tester 2) | An undo button on each counter | Camp tab |
| The rubbish report was too long | It is much shorter and opens WhatsApp directly | Report a rubbish spot |

**What we keep private, and why:** the rubbish-count sheets, the gathering notes and our outreach drafts hold names, phone numbers or places of real families, so they are kept off GitHub. Earlier versions (like the `prereg-2026-12-10` tag) had these folders while they were still empty templates. Judges can ask the team to see them.

## 8. Run it yourself

1. **Download it:** click the green **Code** button at the top of this page, then **Download ZIP**, and unzip it. Or, with Git:

   ```bash
   git clone https://github.com/Muhammadbt99/TatweerHackathon-Track1.git
   ```

2. **Open a terminal in the folder:**

   ```bash
   cd TatweerHackathon-Track1
   ```

3. **Start it** (needs [Python](https://www.python.org/downloads/)):

   ```bash
   python tools/serve.py . 8080
   ```

4. **Open <http://localhost:8080/>** in your browser. Add `?demo=1` to the address to see it with example data.

To run the tests (needs [Node.js](https://nodejs.org/)): `npm test`

Built with plain HTML, CSS and JavaScript, no frameworks or trackers. An AI assistant (Claude) helped with research, code and writing; the rules say "All AI tools are encouraged".
