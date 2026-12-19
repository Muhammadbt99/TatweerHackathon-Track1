# Refill Camp

**Bring the big jug. Take every bag home.** A shared jug kit and a free phone app that cut the rubbish families leave at desert camps in Al Dhafra, starting with small plastic water bottles.

▶ **[Try the app](https://track1.technebula.org/)** · **[Watch the 2-minute demo](https://track1.technebula.org/demo/)** · **[Watch the pitch video](docs/pitch/refill-camp-video.mp4)**

| Plan the water | Tap at camp | See your result |
|---|---|---|
| <img src="docs/screenshots/v2-plan-390.png" width="240" alt="Plan tab: the full plan (drinking, cooking and washing) in big jugs instead of small bottles"> | <img src="docs/screenshots/v2-camp-390.png" width="240" alt="Camp tab: one button for filling from a jug, one for opening a small bottle"> | <img src="docs/screenshots/v2-result-390.png" width="240" alt="Result tab, with example data: 77% fewer small water bottles than last trip"> |

The Camp and Result screenshots use example data.

Tatweer Hackathon Edition 2, Track 1: Environment · Team TechNebula (Muhammad and Abdullah), GEMS Westminster School Sharjah

### For the judges

| Criterion | What we have | Proof |
|---|---|---|
| **Working MVP** | ✅ Live, in English and Arabic, works offline | [App](https://track1.technebula.org/) · [Demo](https://track1.technebula.org/demo/) · [Every feature](docs/features.md) |
| **Problem and fit** | ✅ News, a camel study and a rubbish count at 5 Al Dhafra camps | [Our count](docs/camp-rubbish.md) · [Sources](docs/sources.md) |
| **Evidence from users** | ✅ 5 testers on video, and what we changed<br>✅ Survey of 50 people<br>⚠️ 2 gatherings, watched but not counted<br>❌ Our 50% claim is not tested yet | [Videos](https://drive.google.com/drive/folders/1CtzPigMvbtiNAAsLZG55ET9Zba_oEufj?usp=sharing) · [Testing](docs/testing.md) · [Survey](docs/survey.md) |
| **Novelty** | ✅ Cuts bottles before the trip, not after it | [How this is different](#how-this-is-different) |
| **Feasibility and impact** | ✅ One volunteer, AED 120–185 a kit, free app | [Cost and growth](docs/feasibility.md) |
| **Partnership** | ❌ No partner has agreed yet | |

✅ done · ⚠️ partly · ❌ not yet · [2-minute tour](docs/features.md#a-2-minute-tour) · [Slides](docs/pitch/refill-camp-pitch.pdf) ([PowerPoint](docs/pitch/refill-camp-pitch.pptx))

**What is real and what is example:** the app, the tester videos, the survey and the rubbish count are real. The demo uses a made-up family and made-up kits.

### Changes since Milestone 3

Since 15 December (version 2.19.0 to 2.21.5):

- **Camp photos:** one on arrival and one before leaving, side by side on the Result tab, to share as one picture.
- **Sounds** for taps, pouring and results, which a tester asked for, with an off switch.
- **Strong-wind warning** at the top of the Camp tab, so bags get tied shut.
- **Fixes:** a Back button on the finish form that keeps your answers, finished trips lock their counts, and a smoother demo.
- **New proof:** [survey of 50 people](docs/survey.md), [what each tester said](docs/testing.md), [pitch video](docs/pitch/refill-camp-video.mp4) and [slides](docs/pitch/refill-camp-pitch.pdf).
- **Clearer plan:** who runs the kits, who pays and who benefits ([details](docs/feasibility.md)).

## 1. The problem

- **Rubbish is left at desert camps in Al Dhafra.** One Liwa camp owner hired 60 people for two weeks to clear "piles of trash" (CNN, 2022).
- **About 1 in 7 rubbish items were plastic water bottles or caps,** in a volunteer's count at 5 random camps. [How we counted](docs/camp-rubbish.md).
- **It harms camels.** 300 of more than 30,000 examined since 2008 died from rubbish they swallowed. The study names campers as a source.
- **The law leaves bottles out.** The UAE's 2026 single-use plastic ban does not cover water bottles.

Bottles are not most of the rubbish, but they are the part a family can cut before the trip starts. Every number has its source: [docs/sources.md](docs/sources.md).

## 2. Who it is for

**Families who camp in Al Dhafra's desert in winter,** away from the festival's refill stations. They carry all their water in: a family of 5 drinks about 60 small bottles in 2 days.

## 3. The solution

**The kit:** two big refillable jugs, a pump, steel cups and a carry handle. **One volunteer kit keeper** lends it to families who camp together, for a deposit they get back.

| In the app | What it does |
|---|---|
| **Plan** | Pick people and days. See how many jugs to bring, instead of how many small bottles. |
| **Camp** | Tap each jug fill and each small bottle. Before driving home, check that every bag is in the car. |
| **Result** | Count the rubbish, and see this trip's bottles next to the last trip's. |
| **Also** | Weather and wind warnings, a packing list, before and after photos, and a kit library for the kit keeper. |

No account, no location. [Every feature](docs/features.md).

### How this is different

| What exists | What it does | What it leaves out |
|---|---|---|
| Home jug delivery | Big jugs for homes | Only 8 of the 47 campers we asked mostly drink from refillable jugs. Delivery doesn't plan how many a trip needs, and there is no pump, cups or way to share kits |
| Dubai Can refill stations | Free refills in Dubai streets and parks | No stations at the family camps away from the Liwa festival |
| Camp clean-up and checkout apps | Rubbish counted or checked after the trip | The bottles are already at camp. We cut them before the trip |

Refill Camp joins the three steps no one joins: **plan the water in jugs, lend the kit through a volunteer, and count the bottles against the family's own last trip.**

## 4. Testable claim

> **"At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."**

**Not tested yet.** We wrote it down before testing ([git tag](https://github.com/Muhammadbt99/TatweerHackathon-Track1/tree/prereg-2026-12-10/evidence/gathering-test.md)). So far we have watched two gatherings: far less rubbish was left at the one with jugs and the app, but nobody counted the bottles. [What we saw](docs/testing.md#two-gatherings).

## 5. Feasibility

- **One kit costs about AED 120–185.** A family that borrows one saves about AED 36 from the first trip.
- **Who runs it:** one volunteer, about 15 minutes per loan. Three kits serve about 10 families.
- **The app is free to run:** plain files on free hosting.

Costs, who pays and known problems: [docs/feasibility.md](docs/feasibility.md).

## 6. Scalability

Each new group of families copies the same set-up, and more users cost nothing. If 1,000 families made one trip like our example, our 50% goal would mean **about 30,000 fewer small bottles**. Schools and water shops could lend kits too.

## 7. Testing

- **5 people outside our team tried it on video.** "It's really user friendly." They asked for a first-trip option, their own packing items and sounds, and we added all three. [What each one said](docs/testing.md).
- **Survey of 50 people, 47 of them campers.** Would they borrow a free jug kit? **12 yes, 20 maybe,** 7 no, and 8 already use jugs. Of the 20 who mostly drink from small bottles, 10 said yes. [All results](docs/survey.md) · [Answers, no names](survey-answers.csv).
- **Limits:** we asked people we could reach, not a random sample, and saying yes is not the same as borrowing. The answers were voice recorded, then turned into text with AI.

## 8. Run it yourself

Needs [Python](https://www.python.org/downloads/).

```bash
git clone https://github.com/Muhammadbt99/TatweerHackathon-Track1.git
cd TatweerHackathon-Track1
python tools/serve.py . 8080
```

Open <http://localhost:8080/>, or <http://localhost:8080/?demo=1> for example data. To run the tests, with [Node.js](https://nodejs.org/): `npm test`.

[![Tests](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml/badge.svg)](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml) Version 2.21.5 works. Built with plain HTML, CSS and JavaScript, no frameworks or trackers. An AI assistant (Claude) helped with research, code and writing; the rules say "All AI tools are encouraged".
