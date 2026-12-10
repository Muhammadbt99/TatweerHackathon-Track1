# Refill Camp: build spec (version 2.2.1)

This file says what the app should do. If the code and this page disagree, fix one of them and say so. **Feature freeze: until 19 Dec 2026 we only fix problems.**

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
| `#plan` | **Plan** tab | People, days, normal or hot weather. Shows big jugs, litres, small bottles replaced and money. "Adjust" has cooking, washing and extra litres. **Start trip** first asks about the last trip ("I don't remember" is a real answer). |
| `#camp` | **Camp** tab | Two buttons, "Filled from a jug" and "Opened a small bottle", each with undo. **Trip finished** opens the rubbish count, then "Who came?". |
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

They plug in through `src/features/registry.js`. Two are switched on: the **share picture** (`src/features/share-card/`) and the **kit library** (`src/features/kits/`, `#kits` in the menu): which kits are lent, which came back ("X of N", never a %), deposits held, and a QR sticker per kit whose link (`?kit=K-03#kits`) opens that kit. QR codes are made by `src/ui/qr.js` (no library). A broken feature is skipped and can't stop the app.

Dropped because they were extra: live weather, badges and automatic bottle counting from photos (the best of 4 free AI tools got 2 of 8 real photos right).

## Dates

| Date | What |
|---|---|
| 10 Dec | Check-in 2 |
| 11–14 Dec | App test, two gatherings, survey. Temporary app link. |
| 15 Dec, 23:59 | Milestone 3 |
| 16–18 Dec | Two-minute video. Permanent app link by 17 Dec. |
| 19 Dec, 23:59 | Final |
