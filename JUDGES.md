# For the judges: our proof in one file

[← Back to the README](README.md)

**Refill Camp** · Track 1: Environment · Team TechNebula (Muhammad and Abdullah), GEMS Westminster School Sharjah

A shared jug kit and a free phone app that cut the small plastic bottles families leave at desert camps in Al Dhafra.

| Open this | What you see |
|---|---|
| **[The app](https://track1.technebula.org/)** | The real app, best on a phone. English and Arabic |
| **[The app with example data](https://track1.technebula.org/?demo=1)** | A finished example trip, so every screen has something in it |
| **[The 2-minute demo](https://track1.technebula.org/demo/)** | The real app playing by itself |
| **[Pitch video](https://track1.technebula.org/pitch/)** · **[Slides](docs/pitch/refill-camp-pitch.pdf)** | Our idea in short |
| **[5 tester videos](https://drive.google.com/drive/folders/1CtzPigMvbtiNAAsLZG55ET9Zba_oEufj?usp=sharing)** | People outside our team using the app |

### Your scoring list, and where the proof is

| Criterion | Points | Our proof | Where |
|---|---|---|---|
| **Working MVP** | 30 | Live in English and Arabic, works offline. More than 600 automatic tests run on every push. All 5 testers finished a trip | [1](#1-it-works), [2](#2-how-it-works), [3](#3-technical-notes) |
| **Problem and fit** | 20 | A count of about 200 rubbish items at 5 Al Dhafra camps: 1 in 7 were water bottles or caps. The 2026 plastic ban leaves bottles out. A UAE trekking company told us campers leave far more than bottles | [7](#7-the-problem-in-al-dhafra) |
| **Evidence from real users** | 20 | Two gatherings: 19 small bottles without the app, 4 with it. 5 testers on video. A survey of 50 people, who all went through the app | [6](#6-results-with-people) |
| **Novelty** | 15 | Cuts bottles before the trip, learns why each one was opened, and estimates the water, jugs and rubbish bags before you go | [4](#4-what-is-new) |
| **Feasibility and impact** | 15 | AED 120–185 a kit, one volunteer, free app, and a planner to start a group | [8](#8-cost-and-impact) |

**On this page:** [1. It works](#1-it-works) · [2. How it works](#2-how-it-works) · [3. Technical notes](#3-technical-notes) · [4. What is new](#4-what-is-new) · [5. What is real](#5-what-is-real) · [6. Results with people](#6-results-with-people) · [7. The problem](#7-the-problem-in-al-dhafra) · [8. Cost and impact](#8-cost-and-impact)

## 1. It works

<p align="center"><a href="https://track1.technebula.org/demo/"><img src="docs/readme/app.webp" width="700" alt="Moving preview of the real app with example data: plan the water, tap at camp, leave it clean, see the result"></a></p>

**See people use it:** [5 tester videos](https://drive.google.com/drive/folders/1CtzPigMvbtiNAAsLZG55ET9Zba_oEufj?usp=sharing). **See it run:** [the demo](https://track1.technebula.org/demo/).

| Plan the water | Count at camp | See the result |
|:---:|:---:|:---:|
| <img src="docs/screenshots/v2-plan-390.png" width="220" alt="Plan tab: people and days, and how many big jugs to bring"> | <img src="docs/screenshots/v3-why-390.png" width="220" alt="Camp tab: the jug and bottle counters, and the question why a small bottle was opened"> | <img src="docs/screenshots/v2-result-390.png" width="220" alt="Result tab: this trip's small bottles next to the last trip's, example data"> |

**Try it in 2 minutes**

1. Open [the app](https://track1.technebula.org/), tick the two boxes and press Start.
2. **Plan:** change the people and days. The number of jugs changes with them. Start the trip.
3. **Camp:** tap the jug and the small bottle. Say why the bottle was opened.
4. **Trip finished:** count the rubbish, answer a few questions, and see your **Result**.
5. Open **Plan** again: it starts with one thing to change, from the reason you tapped.
6. Turn on airplane mode, or switch to Arabic in the menu ⋯. It still works.

**The kit** uses things from normal shops: two big refillable jugs, a pump, steel cups and a carry handle. There are no electronics in it. The app is the part we built.

## 2. How it works

### How the data flows

```mermaid
flowchart TD
    A["Family picks people, days and guests"] --> P["Plan: litres and big jugs"]
    W["Weather forecast, Open-Meteo"] -->|"hot or normal"| P
    P --> C["Camp: tap jug fills and small bottles"]
    C --> Y["Why was a small bottle opened?"]
    C --> F["Finish: count the rubbish"]
    F --> R["Result: bottles per person per day, next to the last trip"]
    Y --> R
    R -->|"one thing to change"| P
    C --> S[("Saved on this phone")]
    F --> S
    S --> R
    R -->|"only if the family presses Send"| X["WhatsApp or another app"]
```

- **Everything is saved on the phone.** There is no account, no server of ours and no database.
- **Only the weather comes from outside.** For the next 16 days it asks for all 11 places at once, so the request doesn't say where the family is going. For a later trip it sends the place they picked and the dates. It never sends the phone's location.
- **Nothing is sent to anyone** unless the family presses Send.

### How the data is structured

It is saved in the browser's own storage as JSON, with keys that start `refillcamp.`

| Key | What is in it |
|---|---|
| `v1` | The trip now and past trips. Each trip has a random code, the plan, the counters, the last trip to compare with, and the final count |
| `why`, `guests`, `crew` | For each trip code: the reasons, how many guests came, and the camp jobs done |
| `camps` | For each trip code: the before and after photos, made small |
| `pack`, `packOwn`, `leave`, `bags` | Ticks on the packing list and the "before you drive home" check |
| `kits` | The kit keeper's list: each kit, who has it (a family code, not a name) and the deposit |
| `forecast`, `forecastPick` | The last forecast, so it still shows with no signal, and the place they picked |

A few more keys hold small settings and drafts, such as the language and the sound switch. "Delete all my data" in the app removes every one of these keys.

### How the code is structured

```mermaid
flowchart LR
    H["index.html and app.js"] --> SC["src/screens: Plan, Camp, Result"]
    SC --> M["src/plan.js and src/trip.js: the maths"]
    SC --> ST["src/store.js: saving"]
    SC --> FE["src/features: one folder for each extra"]
    SC --> L["src/lang: English and Arabic"]
    SW["sw.js: works offline"] --> H
    T["tests"] --> M
    T --> FE
```

## 3. Technical notes

**Run it.** You need [Python](https://www.python.org/downloads/). On Mac and Linux, type `python3` instead of `python`.

```bash
git clone --depth 1 https://github.com/Muhammadbt99/TatweerHackathon-Track1.git
cd TatweerHackathon-Track1
python tools/serve.py . 8080
```

Open <http://localhost:8080/>, or <http://localhost:8080/?demo=1> for example data. There is nothing to install or build.

**Test it.** With [Node.js](https://nodejs.org/) 22: `npm test`. The same tests run on GitHub after every push: [see the runs](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions).

**How the main parts work**

| Part | How | Code |
|---|---|---|
| Water plan | Litres per person per day for drinking, cooking and washing, plus guests and 10% for spills, rounded up to whole jugs | [src/plan.js](src/plan.js) |
| Result | Small bottles ÷ (people × days), this trip next to the last one. It compares whole numbers, so rounding can't turn 49% into 50% | [src/trip.js](src/trip.js) |
| Offline | A service worker keeps every file on the phone, and takes the newest one when there is signal | [sw.js](sw.js) |
| Weather | One request for 11 fixed places, kept on the phone. Later trips use a long-range forecast or past years. Over 30 °C, after adding 1 °C to be safe, means a hot-day plan; strong gusts give a wind warning | [src/features/weather](src/features/weather) |
| Extras | Each feature has its own folder and is added in one list | [src/features/registry.js](src/features/registry.js) |
| Two languages | Every word is in an English and an Arabic file, and a test checks that they match | [src/lang](src/lang) |

It is plain HTML, CSS and JavaScript with no frameworks, so it costs nothing to run.

**How we built it:** step by step from 8 to 19 December, in more than 270 commits ([the history](https://github.com/Muhammadbt99/TatweerHackathon-Track1/commits/main)). Testers tried it on 13 December, and what they asked for shaped the next versions ([each change and its version](docs/testing.md#what-we-changed)).

## 4. What is new

We found nothing else that joins these steps for a family camping trip ([what we searched](docs/novelty.md)).

| What is new | See it in the app | See it in the code |
|---|---|---|
| **It learns why a small bottle was opened**, and puts one change on the next plan | Camp tab: tap the small bottle and a reason. Finish the trip, then open Plan again | [src/features/why](src/features/why/why.js) |
| **It cuts bottles before the trip.** People, days, heat and guests become a number of big jugs | Plan tab | [src/plan.js](src/plan.js) |
| **A family only races itself:** last trip and this trip, per person per day | Result tab | [src/trip.js](src/trip.js) |
| **One volunteer can lend kits** to families who camp together, with deposits and QR stickers | Menu ⋯ → Kit library | [src/features/kits](src/features/kits/kits.js) |
| **Any group can copy it:** kits needed, cost, messages to send and a sheet to print | Menu ⋯ → Start a kit group | [src/features/starter](src/features/starter/numbers.js) |
| **Children help** with five small, safe camp jobs | Camp tab → Camp crew | [src/features/crew](src/features/crew/crew.js) |

## 5. What is real

| | |
|---|---|
| **Live** | The whole app: plan, counters, reasons, results, photos, packing list, kit library, offline use, English and Arabic |
| **Live data** | The weather forecast, from [Open-Meteo](https://open-meteo.com/) |
| **Real people** | 5 tester videos, the survey of 50 people, two gatherings, and a rubbish count at 5 camps in Al Dhafra |
| **Example data** | The demo and any link with `?demo=1` use a made-up family, trip and kits. The app shows "Example data" at the top |
| **Worked out, not measured** | The money saved and the bottles saved by 1,000 families are sums. [How we worked them out](docs/feasibility.md#impact-low-middle-and-high) |

## 6. Results with people

| | |
|---|---|
| **Two gatherings, about 12 people each** | **19 small bottles without the app, 4 with the app and jugs:** about 78% fewer. Held on 10 and 13 December 2026. A family used the app at the 13 December gathering. Someone we know counted the bottles exactly. Early evidence from one pair. [What we saw](docs/testing.md#two-gatherings) |
| **5 testers on video** | All 5 planned a trip and reached its result. [What each one did, said, and what we changed](docs/testing.md) |
| **A trekking company that runs trips in Liwa** | "This is so great! good job!" It told us to think about **all** the rubbish, not only bottles. [Its message](#what-a-trekking-company-told-us) · [Proof page](evidence/trekking-company.md) |
| **Survey of 50 people** | All 50 also went through the app. Of the 47 who camp, 12 would borrow a jug kit and 20 might. [All results](docs/survey.md) · [Answers, no names](survey-answers.csv) |
| **Rubbish count at 5 camps** | About 1 in 7 items were plastic water bottles or caps. [How we counted](docs/camp-rubbish.md) |

We wrote our claim and a full test plan on 10 December: [the dated version](https://github.com/Muhammadbt99/TatweerHackathon-Track1/blob/prereg-2026-12-10/evidence/gathering-test.md). We did not follow that plan exactly: the first gathering was on 10 December, not 11 or 12, someone we know counted instead of the team, and we report small bottles only.

**What is not proven yet, and how we would test it**

| Not proven yet | Next step |
|---|---|
| The bottle saving: one pair of gatherings, with different families at each | Repeat over several pairs, ideally the same families with and without the kit |
| Use without us: our team was on each tester call | Families use the app on their own camping trips |
| A local partner: none yet | Ask an Al Dhafra camp owner or organisation to run a kit, with a written yes |

**What testers changed in the app**

| They said | We changed |
|---|---|
| "This is my first trip" | First trips skip the last-trip questions |
| Let us add our own things | "Add your own" on the packing list |
| Too many numbers on the Plan tab | All the numbers moved to one page |
| "Feels very bland" without sound | Sounds for taps, pouring and results |
| Picking a date was fiddly | 7 big day buttons |

### What a trekking company told us

We sent the app to a UAE trekking company that runs trips in Liwa. It answered on WhatsApp on 19 December 2026:

<img src="docs/screenshots/feedback-trekking-company.png" width="430" alt="WhatsApp reply, 2:04 PM: This is so great! good job! I would add one thing. Plastic water bottles are only one thing dirtying up the camping areas. How many bin bags do you need to pack your rubbish out? Take all of the rubbish, not just the plastic bottles. But good start!">

| It said | In the app |
|---|---|
| How many bin bags do you need? | **Already there.** The packing list says how many: one a day, plus one spare |
| Take all of the rubbish, not just the bottles | **Already there.** The "before you drive home" check counts every bag back into the car |
| What else is reusable or recyclable? | **Not yet.** This is our next step |

This is feedback, not a partnership. We left out the company's name because it hasn't told us we can use it.

## 7. The problem in Al Dhafra

- **Rubbish is left at desert camps.** One Liwa camp owner hired 60 people for two weeks to clear "piles of trash" (CNN, 2022).
- **We had it counted.** A volunteer counted about 200 items at 5 random camps: about 1 in 7 were plastic water bottles or caps. [How](docs/camp-rubbish.md)
- **People who know camping see it too.** A UAE trekking company told us campers leave all kinds of rubbish, not only bottles. So before the trip the app estimates the water and jugs for the number of people and days, and the rubbish bags for the number of days. Before leaving, it checks the bags all go home. [Their feedback](#what-a-trekking-company-told-us)
- **It harms camels.** 300 of more than 30,000 camels examined since 2008 died from rubbish they swallowed.
- **The law leaves bottles out.** The UAE's 2026 single-use plastic ban does not cover water bottles.

**Who it is for:** families who camp in the desert in winter and carry all their water in. A bottle is the one piece of rubbish they can cut before leaving home.

Every number has its source: [docs/sources.md](docs/sources.md).

## 8. Cost and impact

| | |
|---|---|
| **One kit** | About AED 120–185, used again and again |
| **A family of 5 that borrows one** | Saves about AED 36 from the first 2-day trip |
| **Who runs it** | One volunteer kit keeper, about 15 minutes a loan. 3 kits serve about 10 families |
| **The app** | Free to run, and more users cost nothing |
| **1,000 families, one 2-day trip** | About 6,400 to 30,000 fewer small bottles at our 50% goal |

The sums, who pays and how it grows: [docs/feasibility.md](docs/feasibility.md).
