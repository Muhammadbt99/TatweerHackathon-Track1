# Refill Camp: build spec (version 2.15.1)

This file says what the app should do. If the code and this page disagree, fix one of them and say so.

## What we are building, and why

- **Problem:** rubbish left at desert camps in Al Dhafra. Small plastic water bottles are the part we try to prevent.
- **Solution:** the Refill Camp kit (two refillable 18.9 L jugs, a pump and reusable cups, lent out) plus this app. The jug cuts the bottles. The app sizes the order and measures whether it worked.
- **Claim:** "At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs." Tested as in [evidence/gathering-test.md](../evidence/gathering-test.md). The app's own 50% goal compares one family's trip with its last trip.

## Ground rules

- **Plain tech:** HTML, CSS and JavaScript modules. No frameworks, build step, npm packages, trackers or outside files. The team must be able to explain every file.
- **Works offline** after the first visit (a service worker). It tries the network first, so old versions don't get stuck. `npm run precache` makes its file list, and a test fails if the list is out of date.
- **No network calls** except the app's own files. Nothing about the family is sent unless they press Send. Tests check this.
- **No personal data:** no names, phone numbers, photos or locations. A trip is a random code like `RC-4F7K`.
- **Every number has a source** in `src/constants.js`, shown on the Sources screen. Our own choices are labelled as ours.
- **English and Arabic.** Words are in `src/lang/` and in each feature's folder. A missing Arabic word shows the English one. The Arabic is a draft for a fluent check ([arabic-glossary.md](arabic-glossary.md)).
- **Easy to use in the sun:** big buttons, strong contrast, never colour alone. Works from 360 px wide up to desktop.
- **Runs from any folder** on any web server (relative links only). Phones need an `https` link for offline use.

## Screens

| Link | Screen | What it does |
|---|---|---|
| `#start` | First screen | One sentence and two ticks. Shown until both are ticked. |
| `#plan` | **Plan** tab | People and days (no weather buttons: the forecast sets Normal or Hot). Shows big jugs, litres, small bottles replaced and money. "Adjust" has cooking, washing and extra litres. **Start trip** first asks about the last trip ("I don't remember" is a real answer). |
| `#camp` | **Camp** tab | Two buttons, "Filled from a jug" and "Opened a small bottle", each with undo. Under them, if last trip's count is known, a goal bar: "at most N small bottles", where N is the most that still makes 50% fewer per person per day (`goalBottles()` in `src/trip.js`, the same test as the Result). **Trip finished** opens the rubbish count, then "Who came?". |
| `#result` | **Result** tab | % change, whether the goal was reached, fewer bottles than the old habit, money, what the rubbish was made of, Send, and a picture to share. |
| `#sources` | Sources | Every number and where it comes from. Opens without consent, for judges. |
| Menu | | Language, Sources, What is saved, Delete all my data, trip code and version |

- The two ticks: "A parent or guardian agrees to this test" and "I understand only numbers and short answers are saved on this phone, and nothing about us is sent unless I press Send".
- Links from version 1 still open the right tab.
- `?demo=1` shows labelled example data. It is never saved or sent.
- **Hidden:** "Count rubbish at a spot" (`#count`) opens Plan, because that test was dropped on 10 Dec 2026. The code and its tests are kept.

## The maths

**Water plan** (`src/plan.js`): litres per person per day = drinking (3, or 4.5 if hot) + cooking (3) + washing and wudu (2) + extra. Multiply by people and days, add 10% for spills, divide by 18.9 and round up to get the jugs. Small bottles and money compare **drinking water only**.

**Result** (`src/trip.js`)

- Before = last trip's bottles ÷ (people × days). Now = this trip's bottles ÷ (people × days that really happened).
- The main count is the water bottles in the rubbish. If the family did not count, the "Opened a small bottle" taps are used, and the app says so.
- The goal is reached if Now is at most half of Before. If the last trip is 0 or not remembered, there is no percentage.
- "Fewer small bottles than your old habit" = Before × this trip's people and days − this trip's bottles.

**Rubbish** (`src/litter.js`): six kinds. Only small water bottles count for the goal. "Not counted" is never saved as 0.

## Saved data (on the phone, `refillcamp.v1`)

```
{ version: 1,
  consent: { parentOk, understood, at },
  trip: { code, createdAt,
    plan: { people, days, weather, cooking, washing, extraLitresPerPersonDay },
    planResult: { ... },
    baseline: { people, days, bottles, sureness, campRegion, otherDrinks },
    counters: { bottlesOpened, jugFills },
    end: { actualPeople, actualDays, bottlesInRubbish, otherDrinksInRubbish,
           litter: { bags, foodPacks, charcoalWood, other },
           jugsUsed, refilledDuringTrip, useAgain, other, finishedAt } },
  pastTrips: [] }
```

`null` means "not answered"; 0 is a real answer. Trips saved by version 1 still work. "Copy as a spreadsheet row" matches `evidence/results-template.csv`, and a test checks that.

## Extra features

They plug in through `src/features/registry.js`. A feature can add a box to the Result, Plan or Camp tab, whole screens of its own, and rows in the menu. A screen marked `open` works before the consent screen; only screens that save nothing personal may be open. A broken feature is skipped and can't stop the app. Fifteen are switched on:

| Feature | Where | What it does | Open before consent? |
|---|---|---|---|
| Share picture | Result tab | A picture of the result to share | No |
| Check a water order | `#order`, menu | A shop or teacher checks if an order is enough water, too little or too much; group trips up to 200 people, with a printable plan. Saves nothing. | Yes |
| Team results | `#board`, menu | Adds up the CSV files in `evidence/` (`npm run board`) and pasted rows: trips that reached 50% ("X of N", no % under 5), the gathering test by its pass rules, app-test tasks | Yes (only numbers; pasted rows stay on that phone) |
| Bottle Avalanche | `#avalanche`, menu | Pick people, days and weather: the small bottles fall and fill the screen, then the big jugs that hold the same drinking water replace them. A QR code opens it on the audience's phones. Saves nothing. | Yes |
| Kit library | `#kits`, menu | Which kits are lent, which came back ("X of N", never a %), deposits held, and a QR sticker per kit whose link (`?kit=K-03#kits`) opens that kit | No (it saves lends) |
| Trip history | `#history`, menu; Result tab after 2 trips | Every trip on this phone: small bottles per person per day as bars, the change and the 50% goal. All numbers from `tripResults()`. Saves nothing. | No |
| Packing list | `#pack`, menu; Camp and Plan tabs | Jugs, pump, one cup each, handle, rubbish bags (one per day plus one spare, a team choice), shade for the jugs. Numbers from the plan. Ticks saved per trip; printable. A "We promise" card (every bag goes home) on the Camp tab and the list; the promise is saved per trip. | No |
| Before you drive home | Camp tab (a sheet) | 7 leave-no-trace ticks with a reason each, from EAD, the UAE Public Prosecution, UAE doctors and Leave No Trace (sources listed in the sheet). Under the rubbish tick, a stepper counts bags in the car against bags packed. Ticks and the bag count saved per trip. Doesn't change the trip. | No |
| Night counting | Camp tab (a switch) | Dark, dim screen with very big tap buttons, and the screen stays on where the phone allows it. Same tap code; only the look changes. | No |
| Weather forecast | Plan tab (under people and days) | When the Plan tab opens (at most every 3 hours), asks Open-Meteo.com once for the forecast at all 11 fixed places (Liwa Oasis, Tal Moreeb, Hameem, Madinat Zayed, Ghayathi, Al Mirfa, Ruwais, Jebel Dhanna, Sila, Delma Island, rest of Al Dhafra; never the phone's location), so picking a place is instant. The place starts from "Where do you usually camp?". We add 1 °C to each day's forecast and round up (team choice, to be safe). If a trip day then shows 31 °C or more it sets Hot, otherwise Normal; with no forecast the plan stays as it was. The box itself stays short: no technical notes, one line only when it sets Hot. The same request asks for each day's strongest gust: 50 km/h or more shows a strong-wind warning (advice only; it never changes the plan), which also says to weigh down every rubbish bag because plastic can blow 100 km (The National, 2021). For a first day further ahead ("Other date", up to 60 days ahead, a team choice), it asks Open-Meteo's long-range model (ECMWF seasonal, 50 runs averaged: high and gust, about 7 months ahead), or past the model's range the average of the same days over the last 5 years. Both are shown under a clear "not an accurate forecast" warning, as a range per day: the model runs from the 10th to the 90th percentile, or the coolest to the hottest past year. The only requests to other websites (all Open-Meteo, only the town's map point). | No |
| Refill station | `#station`, menu | For a stall or event: staff tap each jug emptied; it shows litres poured and "the same water as N small bottles" (from the jug and bottle sizes in constants.js), with a QR code to the app. Saves only the counter. | Yes |
| Plastic saved | Result tab | Fewer small bottles × 13 g, the weight of one empty 500 ml bottle (Masafi, 2011; another source says 12 g), shown as an estimate. Saves nothing. | No |
| Report a rubbish spot | `#report`, menu; Camp tab | Pick an area (the 6 weather places, no GPS), what kind, how much and the day; it writes a message the family sends themselves through the share menu or WhatsApp (no number built in). Shows the government contact centre 800555 and EAD's online form. Keeps a short list on the phone (no landmark). | No |
| What we protect | `#nature`, menu; Camp tab | Six short cards on Al Dhafra's camels, Arabian oryx, ghaf trees, sea turtles and dugongs, and the rubbish left at camps, each saying how litter harms them. Every fact has a source on the Sources screen (EAD pages, research papers, news). Saves nothing. | Yes |

QR codes are made by `src/ui/qr.js` (no library) and always hold the public address (`src/ui/address.js`), so a sticker printed from a laptop still works on any phone. All numbers about water come from `planWater()`; no feature has maths of its own for how much to bring.

Live weather was dropped on 10 Dec as extra and brought back on 11 Dec, with the forecast now picking Normal or Hot. Still dropped: badges and automatic bottle counting from photos (the best of 4 free AI tools got 2 of 8 real photos right).

## Dates

| Date | What |
|---|---|
| 10 Dec | Check-in 2 |
| 11–14 Dec | App test, two gatherings, survey. Temporary app link. |
| 15 Dec, 23:59 | Milestone 3 |
| 16–18 Dec | Two-minute video. Permanent app link by 17 Dec. |
| 19 Dec, 23:59 | Final |
