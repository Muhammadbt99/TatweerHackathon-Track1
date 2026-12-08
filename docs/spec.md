# Refill Camp: build spec (Tatweer Hackathon Edition 2, Track 1: Environment)

This file is the single source of truth for everyone building Refill Camp. If code or docs disagree with it, fix one or the other and say so.

## The problem, the idea, the claim

- **Problem.** Families who camp in Al Dhafra (Liwa, Tal Moreeb, the Liwa International Festival, 11 Dec 2026 – 2 Jan 2027) carry their water as many small single-use plastic bottles. Empty bottles end up as camp rubbish in the desert, where plastic harms camels and wildlife.
- **Idea.** A phone web app that helps a camping family (1) plan how much water to bring in big refillable 5-gallon (18.9 L) jugs instead of small bottles, (2) count during the trip, and (3) see and share what changed.
- **Testable claim (tested on real family camping trips from 11 Dec 2026, as a bonus test; see Dates):** "A family camping with Refill Camp throws away at least 50% fewer single-use plastic bottles per person per day than on their last trip."
- **Track 1 brief match:** the brief's idea list includes "Help visitors and residents keep beaches and campsites clean", and a strong entry shows "What you are protecting, what threatens it, and evidence that your solution reduces the harm."

## Ground rules

- **Plain tech:** plain HTML, CSS and JavaScript (ES modules). No frameworks, no build step, no npm dependencies, no external CDNs, no trackers, no analytics. Fonts are our own copies in `fonts/` (Reem Kufi and Readex Pro, SIL Open Font License), never loaded from a font website. A high-school team must be able to read and explain every file.
- **Works offline.** Campsites can have weak signal. A service worker caches the app after the first visit. Its file list is made by `npm run precache`; a test fails if it is out of date. Requests to other websites (for example the weather feature's Open-Meteo request) are never cached by it. All data stays in the phone's `localStorage`. Nothing about the family is sent anywhere unless the user presses a Send/Share button.
- **Every number has a source.** All figures (litres per person, prices, jug size) live in one constants file with their source name, URL and the date they were checked, and the app's "Sources" screen lists them. Never invent a number. A number that is the team's own design choice (like the safety reserve) is labelled as such.
- **No personal data.** No names, phone numbers, emails, photos or locations are collected, and the app never asks for the phone's location (no geolocation). Trips are identified by a random code like `RC-4F7K`.
- **One network request, only on a button press.** The weather feature (`src/features/weather/`) is the only code that goes online. Only when the family presses "Check the forecast", it asks Open-Meteo (`https://api.open-meteo.com/v1/forecast`) for the chosen town's 16-day forecast, sending only that town's fixed map point (rounded to 2 decimals) and no personal data: no cookies, no page link, no phone location (like any browser request to another website, it still names the website that asked). It never asks by itself. Offline or on an error, it shows a friendly message and the plan works with the manual weather choice. The data is CC BY 4.0, credited "Weather data by Open-Meteo.com" next to the forecast. `tests/app-files.test.js` allows only this folder and only this website.
- **English and Arabic.** All user-facing text is in `src/lang/en.js` and `src/lang/ar.js` (core) and `src/features/<id>/strings.en.js` and `strings.ar.js` (each feature); a missing Arabic word shows the English one, and a test lists any that are missing. The Arabic is a draft for a fluent speaker to review; the chosen words are in `docs/arabic-glossary.md`. The language button is on the welcome screen and in the menu; the choice is saved on the phone, and `?lang=ar` in the address also works. Arabic sets `<html lang="ar" dir="rtl">`, and all CSS uses inline-start/end instead of left/right, so the page flips by itself. Digits stay 0-9. `tools/check-arabic.html` opens every screen in Arabic and lists any English left on it.
- **Mobile first, readable in sunlight:** tap targets at least 48 px, body text at least 16 px, text contrast at least WCAG AA everywhere (AAA for body text), never colour alone (always a word, icon, outline or stripes too). Works on small phones (360 px wide) and on desktop, in light and dark mode (it follows the phone's setting).
- **Hosting:** must run as static files from any folder, including GitHub Pages under a sub-path (use relative URLs only). Local test: `python -m http.server 8080` in the project folder.

## Files

```
index.html, app.js        the page and the start-up code
src/constants.js, plan.js, trip.js, store.js   the maths and the saving (no page code, tested)
src/strings.js, src/lang/ the words engine and the word lists
src/ui/                   the frame (shell), the router, shared parts (buttons, steppers, cards),
                          the drawings (art.js) and the colours (base.css)
src/screens/              one file per screen (+ its CSS)
src/features/registry.js  THE ONE shared list of extra features
src/features/<id>/        one folder per feature: index.js, strings.en.js, its CSS
tools/precache.mjs        makes the offline file list in sw.js
```

A feature can add: boxes under the plan, on the trip screen and on the results screen; whole new screens with a `#link` and a menu entry; a step that runs once when a trip is finished; and rows on the Sources screen. `src/features/example/` shows all of them and is not switched on. Feature words start with `<id>.`, feature screens with `<id>`, and feature saved data lives under `refillcamp.feature.<id>`. A broken feature is skipped; it can never stop the core app.

## Screens (one page; one screen at a time with a step trail)

1. **Welcome + consent.** One paragraph on what this is ("a school hackathon test"). Two checkboxes before continuing: "A parent or guardian agrees to this test" and "I understand only numbers and short answers are saved on this phone, and nothing about us is sent unless I press Send. The weather button only asks Open-Meteo for the forecast of a town I pick, with no personal data". A short line explaining what numbers are saved.
2. **Plan your water.** Inputs: people (1–30), days out (1–14), weather ("Normal winter day" / "Hot day, over 30 °C"), optional "extra litres per person per day for tea, cooking, washing or wudu" (default 0). Output card:
   - total litres needed (shows the per-person-per-day figure and its source)
   - number of 18.9 L jugs (rounded up, including the safety reserve)
   - "That would be N small 500 ml bottles" and the money comparison (bottles vs jug refills), with prices dated and sourced
   - a "Start this trip" button that saves the plan and creates the trip code.
3. **Before you go (last trip).** "Think about your last camping trip": people, days, "Where do you usually camp?" (Liwa / Tal Moreeb; elsewhere in Al Dhafra; another emirate; we don't usually camp), how many small plastic WATER bottles you threw away, and "How sure are you?" (counted them / good guess / rough guess). This is the baseline. Optional: "Juice or soda bottles and cans thrown away last time", labelled "Extra info. Not part of the 50% claim: the app swaps water bottles for water jugs."
4. **On the trip.** Two big counters: "Small plastic WATER bottle opened" and "Filled a cup or bottle from a big jug". Each has a drawing, the total so far, a "Today: N" line, a small "Undo" and a big "Add one" button. Shows the trip code and the planned jugs. Counts save instantly, on every tap.
5. **After the trip.** A short checklist; each step's number turns into a tick when it is filled in. (1) "Empty small plastic WATER bottles in your rubbish at the end (count them)", the main measure, with an optional "Juice or soda bottles and cans in the rubbish" (extra info, not part of the claim). (2) "How many people actually came?" and "How many days did you actually stay?" (both filled in from the plan, so most families just check them). (3) "Big jugs used" and "Did you refill a jug anywhere during the trip?" (yes/no + optional place name, no addresses). (4) 3 feedback questions: "Would you use Refill Camp again?" (yes / maybe / no), "What was annoying or confusing?" (text), "Anything else?" (text).
6. **Results.** Bottles per person per day last trip vs this trip, % change, bottles avoided compared with the old habit, estimated AED saved. A plain sentence that says honestly whether the 50% claim held for this family. Buttons: "Send results to the team" (Web Share API if available, otherwise a WhatsApp `https://wa.me/?text=` link with no phone number, otherwise copy to clipboard) and "Copy as a spreadsheet row" (CSV line matching `evidence/results-template.csv`).
7. **Sources.** Every constant with source, link and date checked (plus any rows features add). Also "About this app" and a "Delete all my data" button, which removes every `refillcamp.` key on the phone.

The look: Liwa desert camping at golden hour (dusk in dark mode). Welcome shows a drawn dune scene with a tent and two big jugs. Plan shows the right number of 18.9 L jugs filling to the planned litres (water to use solid, the 10% reserve striped, spare space empty), "instead of N small bottles" and the AED saving, with − and + buttons for every number. Results shows the old-habit bottle pile shrinking to this trip's pile (avoided bottles fade to dashed outlines), the big % change, an honest line on the 50% claim, and the people and days used ("1 day (planned 2)"). The animations are switched off when the phone asks for less motion.

## Data model (localStorage key `refillcamp.v1`)

```
{
  version: 1,
  consent: { parentOk: bool, understood: bool, at: ISO string },
  trip: {
    code: "RC-XXXX", createdAt: ISO,
    plan: { people, days, weather: "normal"|"hot", extraLitresPerPersonDay },
    planResult: { ...output of planWater },
    baseline: { people, days, bottles, sureness: "counted"|"good-guess"|"rough-guess",
                campRegion: "liwa"|"dhafra"|"other-emirate"|"none", otherDrinks: int|null },
    counters: { bottlesOpened: int, jugFills: int },
    counterDays: { "YYYY-MM-DD": { bottlesOpened: int, jugFills: int } },
    end: { actualPeople, actualDays, bottlesInRubbish, otherDrinksInRubbish: int|null, jugsUsed, refilledDuringTrip: bool, refillPlace: string, useAgain: "yes"|"maybe"|"no", annoying: string, other: string, finishedAt: ISO }
  },
  pastTrips: [ ...finished trips ]
}
```

- `campRegion`, `otherDrinks` (juice or soda bottles and cans on the last trip) and `otherDrinksInRubbish` (the same at the end of this trip) are **extra info**. They are never used in the results: the claim counts small plastic water bottles only. `null` means "not answered" (0 is a real answer).
- `counterDays` keeps each day's taps on the two counters, for the "Today: N" line. The totals in `counters` are what everything else uses.
- Trips saved by older versions have none of these fields. They still load and give the same results; their CSV cells for the new columns stay empty.

## Logic modules (pure functions, no DOM, unit-tested with `npm test`)

`src/constants.js`: every figure with `{ value, unit, source, url, checked }`.

Verified facts available (read 8 Dec 2026; re-check the page before relying on exact wording):
- WHO Technical Note 9 "How much water is needed in emergencies", Table 9.1 "Simplified table of water requirements for survival (per person)", adapted from Sphere: survival (drinking and food) 2.5 to 3 litres per day ("depends on climate and individual physiology"); basic hygiene practices 2 to 6 litres per day; basic cooking needs 3 to 6 litres per day; total 7.5 to 15 litres per day. Table 9.2 also gives mosques 2–5 litres/person/day for washing and drinking (relevant to wudu). Box 9.2's sample calculation says "Assume 10% wastage from spills, leaks and waste". https://cdn.who.int/media/docs/default-source/wash-documents/who-tn-09-how-much-water-is-needed.pdf
- WHO "Domestic Water Quantity, Service Level and Health" (2003): adult needs about 2 L/day in average conditions, rising to about 4.5 L in hot/tropical conditions (check exact wording and table). https://iris.who.int/server/api/core/bitstreams/c1461987-2c3f-4e63-8f4c-7e44498e5644/content
- Carrefour UAE, Al Ain water 500 ml AED 0.99 (seen 8 Dec 2026): https://www.carrefouruae.com/mafuae/en/still-water/al-ain-drinking-water-500ml/p/108814
- Carrefour UAE, Al Ain water 1.5 L AED 1.69 (seen 8 Dec 2026): https://www.carrefouruae.com/mafuae/en/still-water/al-ain-drinking-water-1-5l/p/120
- Amazon.ae, Al Ain 5-gallon (18.9 L) refill AED 11.55 with an empty Al Ain jug in exchange (seen 8 Dec 2026): https://www.amazon.ae/dp/B0B6D26Q14
- Amazon.ae, empty Al Ain 5-gallon jug AED 15.00 (seen 8 Dec 2026): https://www.amazon.ae/dp/B0B6CZ6YLT

How the plan is sized (each part cites WHO TN9 Table 9.1 unless stated):
- **Drinking and food:** 3 L per person per day on a normal winter day (top of WHO's 2.5–3 L survival range, our choice of the top because it's the desert). On a hot day use the WHO 2003 hot-conditions figure only if that document clearly supports it; otherwise keep 3 L and show "drink more on hot days".
- **Cooking:** +3 L per person per day (bottom of WHO's 3–6 L basic cooking range). A checkbox "We'll cook with this water", ticked by default.
- **Washing and wudu:** +2 L per person per day (bottom of WHO's 2–6 L basic hygiene range). A checkbox "Washing hands, dishes and wudu", ticked by default.
- **Extra:** the optional "extra litres per person per day" input stays, default 0.
- **Spill and waste reserve:** +10%, citing WHO TN9 Box 9.2 ("Assume 10% wastage from spills, leaks and waste").
- Jugs = total including reserve ÷ 18.9, rounded up.
- The result card must say plainly: "This is a minimum. Don't count on refilling at the camp; bring it all with you." It shows drinking water separately, because only drinking water replaces small bottles.
- `smallBottlesEquivalent` and the money comparison use **drinking water only**: small 500 ml bottles for the drinking litres vs refills of 18.9 L jugs for the same drinking litres.

`src/plan.js`:
```
planWater({ people, days, weather, cooking = true, washing = true,
            extraLitresPerPersonDay = 0, reserve = 0.10 })
  -> { drinkingPerPersonDay, cookingPerPersonDay, washingPerPersonDay, extraPerPersonDay,
       litresPerPersonDay, drinkingLitres, cookingLitres, washingLitres, extraLitres,
       subtotalLitres, reserveLitres, totalLitres, jugs, jugLitres,
       smallBottlesEquivalent, drinkingJugRefills, costSmallBottlesAED,
       costJugRefillsAED, costNewJugsAED, savingRefillOnlyAED, sourcesUsed: [keys] }
```
- Validate inputs (integers in range); throw a clear `RangeError` on bad input.
- `smallBottlesEquivalent` = drinking litres only (not extra) divided by 0.5, rounded up.

`src/trip.js`:
```
newTripCode(randomFn = Math.random) -> "RC-" + 4 chars from "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
tripResults(trip) -> { beforePerPersonDay, nowPerPersonDay, changePct, bottlesAvoided,
                       claimHeld: bool|null, aedSavedEstimate, sentence }
toShareText(trip, results) -> short plain text for WhatsApp (trip code, numbers, no personal data;
                               also where they usually camp and the juice/soda counts, marked as extra info)
tapCounter(trip, key, delta, day) -> one tap on a counter: +1 or -1, never below 0; also counts it in counterDays[day]
todayCount(trip, key, day) -> that day's taps on one counter (never more than the total)
toCsvRow(trip, results) -> one CSV line in the column order of evidence/results-template.csv
CSV_HEADER (exported) -> the header line of evidence/results-template.csv
```
- **Which people and days drive the results:** `end.actualPeople` and `end.actualDays` (what really happened) when they are whole numbers of 1 or more; otherwise the plan's `people` and `days` (older trips saved before these questions existed). Results return `nowPeople`, `nowDays` and `usedActual`, so the screen can say "1 day (planned 2)". Without this, a family that planned 2 days and stayed 1 would look like it used half the bottles and could falsely pass the claim.
- **Which count drives the results:** `end.bottlesInRubbish` (the count of empties in the rubbish at the end) is the main measure. If it is missing, fall back to `counters.bottlesOpened`, and say in the result which one was used (`countSource: "rubbish" | "counter"`).
- `claimHeld` = true when this trip's bottles per person per day is at most 50% of the baseline; null when the baseline is 0 or missing.
- Handle zeros and missing data without NaN or Infinity anywhere.

## Evidence CSV columns (`evidence/results-template.csv`)

`trip_code,group,test_date,people,days,actual_people,actual_days,weather,planned_litres,planned_jugs,baseline_people,baseline_days,baseline_bottles,baseline_sureness,bottles_opened_counter,jug_fills_counter,bottles_in_rubbish,jugs_used,refilled_during_trip,count_source,before_per_person_day,now_per_person_day,change_pct,bottles_avoided,claim_held,use_again,app_version,camp_region,baseline_other_drinks,other_drinks_in_rubbish`

- `people` and `days` are the **plan**; `actual_people` and `actual_days` are what really happened (the After screen). The per-person-per-day results use the actual ones.
- `app_version` is the app version that made the row (`APP_VERSION` in `src/constants.js`). The share text ends with the same version.
- `camp_region`, `baseline_other_drinks` and `other_drinks_in_rubbish` are extra info, **not part of the 50% claim** (the app swaps water bottles for water jugs, so only water bottles count). They come after `app_version`, so rows made before they existed keep their columns in the same order; those rows just have 3 fewer cells.

- `group` is `app` for a family that used Refill Camp, or `comparison` for a family that camped normally without it (the team fills comparison rows by hand).
- The code helper owns `evidence/results-template.csv` (header line only) and a unit test that its first line equals `CSV_HEADER`.
- Free-text feedback stays out of the CSV row so it can't break it; it goes in the share text and the team copies it into `evidence/feedback.md`.

## Two things that could ruin the tests

- **Old versions stuck on phones.** The service worker must be network-first for the app's own files: when online, always fetch the newest version and update the cache; when offline, serve from the cache. Bump a `CACHE_VERSION` constant on every release.
- **Data is saved per browser.** A link opened inside WhatsApp's browser and later from Chrome or a home-screen icon shows an empty app. The welcome screen and the tester sheet must say: "Always open Refill Camp the same way, for example from your home screen icon."

## Demo mode and screens by link

- Each screen has a URL hash: `#welcome`, `#plan`, `#before`, `#trip`, `#after`, `#results`, `#sources`.
- `?demo=1` loads clearly labelled example data (a banner "Example data, not a real trip") and skips consent, so judges and screenshots can see every screen. Demo data is never saved over a real trip and is never included in Send.

## Upgrades

Built after the first version, in Release A (version 1.3.0, frozen on the night of 10 Dec 2026):

1. **Share card** (`src/features/share-card/`): a picture of the result to share, with no names on it.
2. **Live weather** (`src/features/weather/`): an Open-Meteo forecast for a chosen town, only when the button is pressed. 30 °C or more on any day sets "Hot day".
3. **Camp challenge** (`src/features/challenge/`): 10 badges for planning, counting and finishing. They never reward a small number of bottles.
4. **Arabic**: every screen and feature, right to left (a draft for a fluent speaker to review).

Next:

1. Refill map listing only refill points the team confirmed by phone (`data/refill-points.json`, `status: "confirmed"` with date).
2. Tap-to-count photo: the family photographs the empty bottles laid out and taps each one to count it. (We tested 4 free on-device AI detectors first and dropped them: see the README, "Tools used".)
3. Evidence board: the team's measured results inside the app.
4. Leaderboard. Like the badges, it must never reward a small bottle count.

Later: a camp dashboard, where several families in one camp see the total bottles avoided.

## Dates

- 10 Dec: Check-in 2 (plan + first piece of work). Release A (1.3.0) is frozen that night and used with real testers.
- 11–13 Dec: **usability test** with 5 or more people (at least 2 by Sun 13 Dec, for Milestone 3; the kit allows extra sessions on Mon 14 Dec). Kit: `evidence/usability-test.md`.
- 11–13 Dec: **refill-gathering test** at a family or friends' gathering, and maybe more gatherings in the winter break, 14–18 Dec. Kit: `evidence/gathering-test.md`.
- 11–18 Dec: **family camping trips**, a bonus that depends on families' own plans (the only test of the family claim). Protocol: `evidence/README.md`.
- 15 Dec 23:59 UAE: Milestone 3, "working core, tested with at least 2 real people" (pass/fail).
- 19 Dec 23:59 UAE: final submission, "working MVP and all proof" (pass/fail).
