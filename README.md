<h1 align="center">
  <a href="https://track1.technebula.org/"><img src="docs/readme/hero.png" width="100%" alt="Refill Camp. Bring the big jug. Take every bag home. A family at a desert camp with four big water jugs, next to two phones showing the app."></a>
</h1>

<p align="center">A shared jug kit and a free phone app that cut the rubbish families leave at desert camps in Al Dhafra,<br>starting with small plastic water bottles.</p>

<p align="center">
  <a href="https://track1.technebula.org/"><img src="docs/readme/btn-app.png" height="46" alt="Try the app"></a>&nbsp;
  <a href="https://track1.technebula.org/demo/"><img src="docs/readme/btn-demo.png" height="46" alt="Watch the 2-minute demo"></a>&nbsp;
  <a href="https://track1.technebula.org/pitch/"><img src="docs/readme/btn-video.png" height="46" alt="Watch the pitch video"></a>&nbsp;
  <a href="docs/pitch/refill-camp-pitch.pdf"><img src="docs/readme/btn-slides.png" height="46" alt="See the slides"></a>
</p>

<p align="center"><b>Tatweer Hackathon Edition 2 · Track 1: Environment</b><br>Team TechNebula (Muhammad and Abdullah), GEMS Westminster School Sharjah</p>

<img src="docs/readme/numbers.png" width="100%" alt="1 in 7 rubbish items counted at 5 camps were water bottles or caps. 32 of 47 campers would or might borrow a kit: 12 yes, 20 maybe. 5 people outside our team tested it on video. One kit costs 120 to 185 dirhams, shared by a group of families.">

### See it work

<p align="center">
  <a href="https://track1.technebula.org/demo/"><img src="docs/readme/app.webp" width="760" alt="Moving preview of the app: plan the water, tap at camp, leave it clean, see your result"></a><br>
  <sub>The real app, with example data. <a href="https://track1.technebula.org/demo/">Play the full demo</a>.</sub>
</p>

### For the judges

| Criterion | What we have | Proof |
|---|---|---|
| **Working MVP** | ✅ Live, in English and Arabic, works offline. All 5 testers finished a trip in it | [App](https://track1.technebula.org/) · [Demo](https://track1.technebula.org/demo/) · [Every feature](docs/features.md) |
| **Problem and fit** | ✅ News, a camel study and a rubbish count at 5 Al Dhafra camps<br>✅ Advice from a UAE trekking company: take home all the rubbish, not only bottles | [Our count](docs/camp-rubbish.md) · [Their advice](JUDGES.md#what-a-trekking-company-told-us) · [Sources](docs/sources.md) |
| **Evidence from users** | ✅ 5 testers on video, and what we changed<br>✅ Survey of 50 people, who all went through the app<br>✅ 2 gatherings of about 12 people: **19 small bottles without the app, 4 with it** | [Videos](https://drive.google.com/drive/folders/1CtzPigMvbtiNAAsLZG55ET9Zba_oEufj?usp=sharing) · [Testing](docs/testing.md) · [Survey](docs/survey.md) |
| **Novelty** | ✅ Cuts bottles before the trip, and learns why each one was opened<br>✅ An estimate before you go: water and jugs for your number of people and days, and how many rubbish bags to pack. Then it checks the bags all come home | [What we searched and what is new](docs/novelty.md) |
| **Feasibility and impact** | ✅ One volunteer, AED 120–185 a kit, free app<br>✅ A planner in the app to start a group | [Cost and growth](docs/feasibility.md) |

**[All our proof in one file: JUDGES.md](JUDGES.md)** · [2-minute tour](docs/features.md#a-2-minute-tour) · [Slides](docs/pitch/refill-camp-pitch.pdf) ([PowerPoint](docs/pitch/refill-camp-pitch.pptx))

> [!NOTE]
> **What is real and what is example:** the app, the tester videos, the survey, the two gatherings and the rubbish count are real. The demo uses a made-up family and made-up kits. [What is live and what is example data](JUDGES.md#5-what-is-real).

### Changes since Milestone 3

Since 15 December (version 2.19.0 to 2.23.9):

- **New: "Why a small bottle?"** After each small bottle, tap the reason. The next plan starts with one thing to change.
- **New: guests.** The plan adds their water and cups, with a welcome message to send.
- **New: "Start a kit group".** Pick how many families; see the kits, the cost, messages ready to send, and a [sheet to print](docs/feasibility.md#start-a-group-from-the-app) for each kit.
- **New: Camp crew.** Five small camp jobs for children, like filling cups and checking the shade.
- **Camp photos:** one on arrival and one before leaving, side by side on the Result tab, to share as one picture.
- **Fuller sounds** for taps, pouring and results. A tester asked for sound; there is an off switch.
- **Strong-wind warning** at the top of the Camp tab, so bags get tied shut.
- **Fixes:** a Back button on the finish form that keeps your answers, finished trips lock their counts, and a smoother demo.
- **Sturdier app:** double taps, weak signal, two open tabs, and small and sideways screens all work smoothly, in English and Arabic.
- **New proof:** two gatherings with [dates and bottle counts](docs/testing.md#two-gatherings), [advice from a UAE trekking company](JUDGES.md#what-a-trekking-company-told-us), [survey of 50 people](docs/survey.md), [what each tester said](docs/testing.md), [pitch video and its script](https://track1.technebula.org/pitch/) and [slides](docs/pitch/refill-camp-pitch.pdf).
- **Clearer plan:** who runs the kits, who pays and who benefits ([details](docs/feasibility.md)).

## 1. The problem

- **Rubbish is left at desert camps in Al Dhafra.** One Liwa camp owner hired 60 people for two weeks to clear "piles of trash" (CNN, 2022).
- **Nobody names the bottles.** Of 25 news and official reports we read, 9 mention rubbish left at camps, and none mentions bottles. So we had it counted.
- **About 1 in 7 rubbish items were plastic water bottles or caps,** in a volunteer's count at 5 random camps. [How we counted](docs/camp-rubbish.md).
- **It harms camels.** 300 of more than 30,000 examined since 2008 died from rubbish they swallowed. The study names campers as a source.
- **The law leaves bottles out.** The UAE's 2026 single-use plastic ban does not cover water bottles.

Bottles are not most of the rubbish, but they are the part a family can cut before the trip starts. Every number has its source: [docs/sources.md](docs/sources.md).

## 2. Who it is for

**Families who camp in Al Dhafra's desert in winter,** away from the festival's refill stations. They carry all their water in: a family of 5 drinks about 60 small bottles in 2 days.

## 3. The solution

**The kit:** two big refillable jugs, a pump, steel cups and a carry handle. Two jugs cover a family's drinking water; the app adds more for cooking, washing and hot days. **One volunteer kit keeper** lends it to families who camp together, for a deposit they get back.

| In the app | What it does |
|---|---|
| **Plan** | Pick people and days. See how many jugs to bring, instead of how many small bottles. |
| **Camp** | Tap each jug fill and each small bottle, and say why it was opened. Before driving home, check that every bag is in the car. |
| **Result** | Count the rubbish, and see this trip's bottles next to the last trip's. Get one thing to change next time. |
| **Also** | Weather and wind warnings, a packing list, before and after photos, water and cups for guests, camp jobs for children, and a kit library for the kit keeper. |

No account, no location. [Every feature](docs/features.md).

| English and Arabic | Say why a small bottle was opened | See your result |
|:---:|:---:|:---:|
| <img src="docs/screenshots/v2-plan-390-ar.png" width="230" alt="The Plan tab in Arabic, reading right to left"> | <img src="docs/screenshots/v3-why-390.png" width="230" alt="Camp tab: after a small bottle is opened, the app asks why, with five answers to tap"> | <img src="docs/screenshots/v2-result-390.png" width="230" alt="Result tab: this trip's small bottles next to the last trip's, example data"> |

<p align="center"><sub>Screens with numbers from a trip use example data.</sub></p>

### How this is different

| What exists | What it does | What it leaves out |
|---|---|---|
| Home jug delivery | Big jugs for homes | Only 8 of the 47 campers we asked mostly drink from refillable jugs. Delivery doesn't plan how many a trip needs, and there is no pump, cups or way to share kits |
| Dubai Can refill stations | Free refills in Dubai streets and parks | No stations at the family camps away from the Liwa festival |
| Camp clean-up and checkout apps | Rubbish counted or checked after the trip | The bottles are already at camp. We cut them before the trip |

Refill Camp joins three steps: **plan the water in jugs, lend the kit through a volunteer, and count the bottles against the family's own last trip.** Then it asks why each small bottle was opened, and puts one change on the next plan. We searched on 19 December and found nothing that does this: [what we searched](docs/novelty.md).

## 4. Testable claim

> **"At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."**

> [!IMPORTANT]
> **Early evidence from our first two gatherings: about 78% fewer.** We compared two gatherings of about 12 people each, held on 10 and 13 December 2026. Someone we know counted the bottles exactly. The one without the app opened **19 small bottles**. The one with the app and jugs opened **4**. Our goal was 50%. We wrote the claim and a full test plan down on 10 December ([git tag](https://github.com/Muhammadbt99/TatweerHackathon-Track1/tree/prereg-2026-12-10/evidence/gathering-test.md)). We did not follow that plan exactly: the first gathering was on 10 December, not 11 or 12, someone we know counted instead of the team, and we report small bottles only. This is one pair of gatherings, with different families at each, not a controlled trial, so we treat it as a first signal, not proof. In the app, each family uses the same 50% goal against its own last trip. [What we saw](docs/testing.md#two-gatherings).

## 5. Feasibility

- **One kit costs about AED 120–185** (jugs and pump at shop prices, cups and handle estimated). A family of 5 now using only small bottles could save about AED 36 on drinking water from the first trip (our estimate).
- **Who runs it:** one volunteer, about 15 minutes per loan. Three kits serve about 10 families.
- **Starting a group is in the app** (menu → Start a kit group): 10 families need 3 kits, about AED 18 each for the jugs and pumps, paid back after about 5 borrowed trips.
- **The app is free to run:** plain files on free hosting.

Costs, who pays and what we planned for: [docs/feasibility.md](docs/feasibility.md).

## 6. Scalability

Each new group of families copies the same set-up, and more users cost nothing. For 1,000 families on one 2-day trip, our 50% goal would mean **between about 6,400 and 30,000 fewer small bottles**, depending on how many drink from them today ([how we worked it out](docs/feasibility.md#impact-low-middle-and-high)). Schools and water shops could lend kits too.

## 7. Testing

- **5 people outside our team tried it on video, and all 5 got from planning a trip to its result, one with help.** "It's really user friendly." They asked for a first-trip option, their own packing items and sounds, and we added all three. [What each one said](docs/testing.md).
- **Two gatherings, about 12 people each:** 19 small bottles without the app, 4 with it. [What we saw](docs/testing.md#two-gatherings).
- **A UAE trekking company** liked the demo and said every kind of rubbish must go home, not only bottles. The app plans the rubbish bags before the trip and checks them before you leave. [Their advice](JUDGES.md#what-a-trekking-company-told-us). [The proof page](evidence/trekking-company.md).

  <img src="docs/screenshots/feedback-trekking-company.png" width="430" alt="WhatsApp reply from a UAE trekking company: This is so great! good job! Take all of the rubbish, not just the plastic bottles. But good start!">

- **Survey of 50 people, 47 of them campers.** All 50 also went through the app. Would they borrow a free jug kit? **12 yes, 20 maybe,** 7 no, and 8 already use jugs. Of the 20 who mostly drink from small bottles, 10 said yes. [All results](docs/survey.md) · [Answers, no names](survey-answers.csv).
- **How we asked:** people we could reach. The answers were voice recorded, then transcribed and summarised with AI.

## 8. Run it yourself

Needs [Python](https://www.python.org/downloads/).

```bash
git clone --depth 1 https://github.com/Muhammadbt99/TatweerHackathon-Track1.git
cd TatweerHackathon-Track1
python tools/serve.py . 8080
```

Open <http://localhost:8080/>, or <http://localhost:8080/?demo=1> for example data. To run the tests, with [Node.js](https://nodejs.org/) 22: `npm test`.

[![Tests](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml/badge.svg)](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml) Version 2.23.9 works. Built with plain HTML, CSS and JavaScript, no frameworks or trackers. An AI assistant (Claude) helped with research, code and writing; the rules say "All AI tools are encouraged".

<p align="center"><b>Bring the big jug. Take every bag home.</b><br><a href="https://track1.technebula.org/">track1.technebula.org</a></p>
