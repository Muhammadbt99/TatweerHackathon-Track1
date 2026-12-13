# Refill Camp

[![Tests](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml/badge.svg)](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml)

**Bring the big jug. Take every bag home.**

A kit and a simple phone app that cut the rubbish a family's desert camp leaves behind, starting with the part they can prevent before the trip even starts: small plastic water bottles.

| | |
|---|---|
| Hackathon | Tatweer Hackathon Edition 2 · Track 1 (Environment): "Protecting Al Dhafra's water and nature" |
| Team TechNebula | **Muhammad** (app and data) and **Abdullah** (testing and community) |
| School | GEMS Westminster School Sharjah |
| Status | Version 2.16.4 works, with 543 automated tests passing. No test results with real people are in this repo yet. |
| Try the app | **<https://muhammadbt99.github.io/TatweerHackathon-Track1/?demo=1>** (opens with example data), or [run it on your computer](#8-run-it-check-it-and-tools) in one minute. A 2-minute video is coming. |
| Self-running demo | **<https://muhammadbt99.github.io/TatweerHackathon-Track1/demo/>** plays the app by itself with example data, for a stall or a projector. |
| Our claim, written before testing | Git tag [`prereg-2026-12-10`](https://github.com/Muhammadbt99/TatweerHackathon-Track1/tree/prereg-2026-12-10/evidence/gathering-test.md) |

<img src="docs/screenshots/v2-plan-1280.png" alt="Refill Camp on a laptop: a family by their tent in the desert, with the 4 big jugs to bring">

**In 30 seconds**

| | |
|---|---|
| **What we protect** | Al Dhafra's desert camping areas, and the camels and wildlife that live on them. |
| **What threatens it** | Rubbish left at camps. Peer-reviewed research found "parts of plastic bottles and caps" in the plastic that kills camels, and names campers as a source ([section 1](#1-the-challenge-and-the-problem)). |
| **What we do** | Lend families a kit (two big refillable water jugs, a pump and steel cups), so fewer small plastic bottles come to camp at all, and help them take every rubbish bag home. A free phone app sizes the order, counts the bottles against a goal from their last trip, and checks the bags before they drive home. |
| **Evidence it reduces the harm** | Two real gatherings, one without jugs and one with them, with pass rules [written before the first test](#4-impact-and-testable-claim). We publish the result, good or bad. **No results in this repo yet.** |

**Others pick rubbish up after the trip. We stop some of it arriving.** Water bottles are also the big single-use item the UAE's 2026 plastic ban leaves out.

## What it looks like

<p>
<img src="docs/screenshots/v2-plan-390.png" width="240" alt="Plan tab: 4 big jugs instead of 48 small bottles">
<img src="docs/screenshots/v2-camp-390.png" width="240" alt="Camp tab: one button for filling from a jug, one for opening a small bottle">
<img src="docs/screenshots/v2-result-390.png" width="240" alt="Result tab, with example data: 77% fewer small water bottles than last trip">
</p>

*The numbers in these pictures are example data, not a real trip.*

**Contents:** [1. Problem](#1-the-challenge-and-the-problem) · [2. Who it is for](#2-who-it-is-for) · [3. Solution](#3-the-solution) · [4. Claim](#4-impact-and-testable-claim) · [5. Feasibility](#5-feasibility) · [6. Scalability](#6-scalability) · [7. Evidence](#7-evidence) · [8. Run it](#8-run-it-check-it-and-tools) · [Verify it yourself](#verify-it-yourself)

---

## 1. The challenge and the problem

**Track 1 (Environment).** One idea in the brief is "Help visitors and residents keep beaches and campsites clean." We work on campsites.

**The problem is rubbish left at desert camps in Al Dhafra.**

- Al Dhafra Municipality ran clean-camp campaigns at the Liwa festival in [December 2023](https://www.aletihad.ae/news/الإمارات/4453739/حملات-توعية-لأصحاب-المخيمات-في--مهرجان-ليوا) and [December 2025](https://www.aletihad.ae/news/الرياضي/4632144/-نظافة-مخيمك-أمانة--في-مهرجان-ليوا). The 2023 one asked campers to make sure of «عدم ترك المخلفات بعد الانتهاء من التخييم»: not leaving waste after camping.
- A Liwa camp owner [told CNN in 2022](https://www.cnn.com/travel/article/abu-dhabi-liwa-nights-glamping) that they hired 60 people for two weeks to clear "piles of trash" left by earlier campers.
- We read 25 news and official reports about Al Dhafra from 2022 to 2026. Rubbish left at camps came up in 9, farm and livestock waste in 8, and beach litter in 6. (This is our own hand count.)

**We work on one part of it: small plastic water bottles.** It is a part a family can prevent, because it can be replaced before the trip even starts.

**What we don't know.** None of those 25 reports named bottles, and we found no published count of what rubbish at any Gulf desert camp is made of. So we can't say how much of it is bottles. The closest counts are from the coast:

- in 2025 clean-ups on UAE coasts, plastic drink bottles were [2,426 of 15,569 items](https://oceanconservancy.org/wp-content/uploads/2026/08/2026-ICC-Report_digital.pdf), about one in six;
- at a camping beach in Umm Al Quwain, they were about [10% of items in 2017](https://cdnm.heyzine.com/flip-book/pdf/c276bce6d86bd8b7bf05acedb2a85b47ba27adc1.pdf) and [4% in 2018](https://cdnc.heyzine.com/flip-book/pdf/8d412e5361bb17e37f0f46c05b096cab15efd7d2.pdf).

Those are coastal, and they count all plastic drink bottles, not only water.

**So we checked ourselves ([camp study](evidence/camp-study.md)).** Small, but our own:

- **A rubbish count at 5 camp spots.** A volunteer drove past about 12 camps, picked 5 at random, and counted everything within about 10 m of each. There were about 40 items per camp, and **about 1 in 7 (13.7%) were plastic water bottles or caps**, close to the coastal count above. Most rubbish lay within about 5 m of the camp, so it is left by the campers themselves, not blown in.
- **A "top 3" question** to people who live near the camping area or go there often. They named: 1) food containers, 2) metal and broken equipment such as tent parts, 3) plastic water bottles.

Two methods, one picture: **bottles are a real part of camp rubbish, not most of it.** We say that openly. Bottles are the one part a family can cut before the trip starts; the rest the app asks them to take home (see "Before you drive home").

**What the rubbish harms.** A 2021 study by the Central Veterinary Research Laboratory in Dubai and others found over 300 camels killed by plastic among more than 30,000 examined since 2008: about 1%. The plastic that builds up in their stomachs includes "parts of plastic bottles and caps", although bags and rope are most of it. The paper also says "Desert recreation from campers, hunters, and falconers are responsible for significant loss of plastic waste." ([Wernery and others, 2021](docs/sources.md#21-what-the-rubbish-harms-camels)). So bottles are part of the harm, not the main cause, and we say so.

**What the law leaves out.** From 1 January 2026, the UAE bans single-use cups, cutlery, plates, straws, foam food boxes and bags. **Water bottles are not on the list** ([Gulf News](docs/sources.md#22-the-law)). A reusable kit covers that gap, and its cups must be reusable too.

**What already exists, and where we fit.**

| Who | What they do | When |
|---|---|---|
| Al Dhafra Municipality, Tadweer | Clean-camp campaigns and camp walkthroughs | After the rubbish is made |
| Clean-up and reporting apps | Find, report and pick up rubbish | After the rubbish is made |
| **Refill Camp** | **Fewer bottles bought and carried in** | **Before the trip** |

---

## 2. Who it is for

**Families who camp in Al Dhafra's desert in winter**, and whoever buys the water for the trip.

- **How many:** in winter 2021–22 a municipality awareness campaign visited [1,715 winter camps](https://enn.ae/389487/) across Al Dhafra, in the desert, on beaches and at the Liwa festival.
- **Where first:** family camps **away from** the festival. At the festival itself, campers [praised the water refill stations](https://en.aletihad.ae/news/culture/4633711/campers-say-well-organised-moreeb-dune-sites-make-for-comfor) in December 2025, although its website still says ["refill stations are limited"](https://liwainternationalfestival.ae/en/plan-your-visit).
- **Their situation:** shops are far away, so they carry all their water in. A family of 5 on a 2-day trip needs about 30 litres just for drinking. In 500 ml bottles, that is **60 bottles** ([our calculation](docs/sources.md#5-team-calculations)).

We are a Sharjah school team, not from Al Dhafra. We ask every tester where they usually camp, and say so next to each result.

---

## 3. The solution

**The Refill Camp kit:** two refillable 18.9 L water jugs, a manual pump, steel cups and a carry handle. We lend it to a family or a gathering, and it comes back for the next one. The jugs are ordinary water-company exchange jugs, so the water company refills and checks them; we lend and clean the pump, cups and handle.

**The app:** three tabs.

| Tab | What it does |
|---|---|
| **Plan** | Set people, days and normal or hot weather. It shows how many big jugs to bring, how many small bottles that replaces, and the money difference. |
| **Camp** | Two big buttons: "Filled from a jug" and "Opened a small bottle". |
| **Result** | Count the rubbish by tapping pictures (water bottles, juice and soda, bags, food packs, charcoal and wood, other). Then see last trip's bottles next to this trip's (for example 36 → 8), whether there were fewer per person per day, and whether the goal was reached. |

It works offline, in English and Arabic, with no account. It saves only numbers and short answers on the phone. Nothing about the family is sent unless they press Send. The one outside request is the weather forecast: when the Plan tab opens (at most every 3 hours), the app asks Open-Meteo.com for the forecast at 11 fixed places in Al Dhafra at once, so it reveals nothing about where the family goes, and never their location.

<p>
<img src="docs/screenshots/v2-rubbish-390.png" width="200" alt="Counting rubbish by tapping six pictures">
<img src="docs/screenshots/v2-result-390-ar.png" width="200" alt="Result tab in Arabic">
</p>

> **"A family doesn't need an app to buy a jug."** True. **The jug cuts the bottles. Our app sizes the order and measures whether it worked.** Without the app we could hand out jugs, but nobody would know how many to bring, or if they helped.

**How the plan is worked out:** per person per day, 3 L for drinking (4.5 L if hot), plus 3 L for cooking and 2 L for washing and wudu, which can be turned off, plus 10% for spills. The figures come from the World Health Organization. Every number, with its source, is in the app's Sources screen and in [docs/sources.md](docs/sources.md). The plan is a minimum: the app never tells anyone to drink or carry less.

---

## 4. Impact and testable claim

> **"At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."**

The team approved this claim and its pass rules on 10 December 2026, before the first test.

| We will say | If |
|---|---|
| **Early evidence** | We only have one pair of gatherings, whatever it shows |
| **Supported** | We have 2 or more fair pairs, and the claim held in every one |
| **Failed** | We have 2 or more fair pairs, and it did not hold in any one of them |
| **Could not be tested** | Anything else, for example no water bottles at the first gathering |

**It could easily be wrong.** Guests may ignore the jugs, or bring their own bottles. If so, we will report it here.

**Why we count bottles instead of quoting others.** Published evidence that refill points cut bottles is weak. One study of a river refill station saw 24% fewer bottles on land, but the authors found the effect "not statistically significant". Dubai Can's "30 million bottles" is 15 million litres of water divided by half a litre, not a count ([sources](docs/sources.md#23-do-refill-points-cut-bottles-what-others-found)). So we count real bottles at real gatherings.

**What one family could save** (our calculation): drinking water for 5 people for 2 days is 60 small bottles for AED 59.40, or 2 jug refills for AED 23.10.

**It has worked once near here.** A 13-person rally team at the 2019 Abu Dhabi Desert Challenge bought reusable 20-litre bottles, a pump and a used cooler for AED 220, and [reports saving](https://www.vendettaracinguae.com/post/green-is-the-new-vendetta-red) "more than 5kg of plastic waste" in six days. That is their own report, not a measured study.

---

## 5. Feasibility

| | Cost |
|---|---|
| **One kit** | About **AED 110–185**: two jugs AED 30, a manual pump AED 27.68, 4–5 steel cups about AED 50–90, a carry handle about AED 10–35. The pump price was checked on the shop page; the cups and handle are shop listings still to confirm. ([prices](docs/sources.md#15-kit-prices-seen-on-10-dec-2026-not-used-in-the-app)) |
| **Water** | AED 11.55 a refill, about AED 0.61 a litre. Small bottles are about AED 1.98 a litre. |
| **The app** | Nothing for families. It is a set of plain files, so any web server can run it. GitHub Pages hosts it for free. |

Prices seen on 8 and 10 December 2026. Our first guess, AED 60–80, left out the pump and cups; we corrected it.

**Does it pay for itself?** (family of 5, 2 days, drinking water only; [our maths](docs/sources.md#5-team-calculations))

- A family that **borrows** a kit saves about AED 36 from the first trip, because it pays only for refills.
- A family that **buys** a kit is ahead after about **3 to 5 trips**.
- If one kit is lent for 10 such trips, it costs about **AED 0.30 per bottle avoided** (dearest kit). For 20 trips, about AED 0.15. These are "what ifs": we don't know yet how many trips a kit lasts.
- We have **not** done a life-cycle study, so we don't claim the kit is better for the climate. We only count bottles.

**Who runs it:** we keep the kits and lend them out. A school, camp or municipality could do the same.

**Keeping it clean.** The water company refills and checks the jugs, as it already does for homes (Dubai allows a company to refill a jug 33 times, [reported](docs/sources.md#22-the-law)). Between families we wash the pump tube and cups with soap, rinse, sanitise, dry them and bag them with the date. Jugs stay in the shade and out of parked cars, and are finished within the trip.

**Kits that don't come back.** We lend to people we know first, and plan a refundable AED 50 deposit, about the price of the cups. A study of reusable cups at festivals found a deposit cuts losses. We will report "X of N kits came back", including lost or broken ones.

**Problems we know about**

- **Jugs are heavy:** about 19 kg full. An adult lifts them, and the pump means nobody has to tip them.
- **Very small trips don't save money.** One person for one day pays less for 6 small bottles (AED 5.94) than for one refill (AED 11.55). The app shows this honestly.
- **Kits can get lost or broken.** We start with one or two, lent to people we know, with a deposit.
- **Hot water in plastic jugs.** Heat speeds up chemicals leaving plastic, so the jugs stay in the shade and the water is drunk within the trip.
- **The Arabic is a draft.** A fluent speaker still has to check it.
- **The app keeps its data in one browser.** Families must always open it the same way.

**Where we are:** version 2.16.4 is built, with 543 automated tests passing. On 10 December we added a kit library with QR stickers, the Bottle Avalanche demo, a water-order check for shops and schools, and a team results page. On 11 December we added a trip history, a packing list, a "before you drive home" check, night counting, and a weather forecast that picks Normal or Hot for the plan. On 12 December we added a strong-wind warning, a refill station counter for stalls, the plastic saved in grams, a way to report a rubbish spot, a livelier look, a "What we protect" page about Al Dhafra's wildlife (every fact sourced), and a self-running demo at /demo/ for our stall at the finals. On 13 December we added a live goal bar on the Camp tab ("at most N small bottles", from the family's own last trip), "bag in, bag out" (a bag count on the packing list, a promise to take every bag home, and bags counted back before driving home), and a line in the wind warning to weigh down rubbish bags. Later that day we cut the text on the busiest screens by about a third and put longer notes behind "More" buttons, and bottles in the Bottle Avalanche no longer overlap. We also took the Normal / Hot buttons off the Plan tab (the forecast sets it, with 1 °C added to be safe), cut the technical notes from the weather box, and made the packing list a big card on the Camp tab. The trip's first day is now picked from big day buttons (Today, Tomorrow, then the next 14 days) instead of a small date box, and any date up to 2 months ahead can be picked: it shows a long-range weather model's estimate (or past years' average if even further), clearly marked as not an accurate forecast, with a range for each day (for example 21–28 °C) and the date to come back for a real forecast. The first page (what is saved and the two ticks) now opens every time the app does, with the family's last trip under it and a link to all their trips. A first-time camper can tick "this is my first camping trip" instead of making up a last trip, and a family's second trip fills in its "last trip" from the one the app already counted. The app also has small sound effects, made in code (a pop for a bottle, water drops for a jug), which can be turned off in the menu. With no signal, the whole app still works from the phone: every forecast and long-range estimate the family has seen is saved, an "Offline mode" strip shows at the top, the weather box says when its saved weather is from and that it may be out of date, and it updates by itself when the signal comes back. After our own camp rubbish study, "Before you drive home" now names food containers and asks for tent pegs, metal and broken gear to be picked up: the two things people who know the area named before bottles. The app now checks for real internet while it is open (a phone on Wi-Fi with no internet still says "online"), shows "Back online" when it returns, and remembers the family's last answer about their last trip, including "first camping trip". The weather now covers 11 places in Al Dhafra (Tal Moreeb, Hameem, Ghayathi, Jebel Dhanna and Delma Island added), the big jugs fill with a pouring stream and rising water, every sum and number is on one "Numbers and sources" page instead of on the Plan and Result tabs, and a camel and her calf, an Arabian oryx and a falcon move in the background with the family. The packing list now has "Add your own": families add their own things (a prayer mat, a phone charger), tick them with the rest, and they stay on the phone for every trip. The camels now walk the tops of the far dunes, behind the palms and the family and clear of the tent (before, they walked the horizon at the height of the tent's roof and looked like they were on it). The Plan tab is roomier: on phones the camp is drawn bigger and the controls start lower, the controls panel is wider on a computer, and every number, source and credit (including the Open-Meteo weather credit) is together at the very bottom of the page. Example mode now shows the real forecast too (kept in memory only), Numbers and sources has a Back button, and starting a new trip no longer asks "are you sure" first (the finished trip stays in the trip history). Then, from our own testing: the first-day buttons show the next 7 days and "Other date" for later ones; the forecast loads by itself (no "Check again" button) and its credit is on the Numbers and sources page; the last-trip question is skipped unless the family ticks "Add your last trip", and once the app knows a last trip (the newest finished trip on the phone, or one they typed in) the form is not shown at all; finishing a trip no longer asks again who came and for how many days; a family can name its "Other" rubbish; the jugs fill with rising water, bubbles and a shine (a pouring bottle was tried and dropped: it looked wrong); the oryx stands in front of the palms and grazes a shrub; the packing list and the rubbish report keep the Camp tab's night picture, and "What we protect" always uses it; the report opens WhatsApp directly and is shorter; the "Before you drive home" sources moved to the Numbers and sources page; and night counting and the Camp tab's "add last trip" button were removed. The bottle counting and the 50% rule did not change. None of these new parts has been used by real people yet.

---

## 6. Scalability

- **More families:** each phone does its own maths and keeps its own data, so more users cost almost nothing.
- **More kits:** ten kits would cost about AED 1,100–1,850 (our estimate), and each one is used again and again.
- **More places:** the same kit and app fit beach camping, school trips, sports days and majlis gatherings. Only the prices need changing.

**Who could run kits after us.** These programmes already exist and reach campers. We have **no agreement** with any of them ([sources](docs/sources.md#24-who-could-run-kits-after-us-programmes-that-exist-we-have-no-agreement-with-any-of-them)).

| Route | Why it fits |
|---|---|
| Liwa International Festival app | Visitors already book camping spots in it, so a booking could offer a kit. |
| Tadweer at Tal Mureeb | Its teams already walk through camps to talk about waste. |
| EAD Murshed Youth Rangers (ages 14–17) | Students could look after their school's kits, as we do. |
| School camping trips | A school can keep 2–3 kits and lend them, like library books. A teacher who tested the app said it would have stopped their over-packing. |
| Shops that sell water | A shop owner who tested the app wants to use it at the counter, to sell the right amount and warn customers who have too little. A shop that sells refills could also lend kits. |

**Ma Hawa, the track sponsor, makes drinking water from air**, with machines rated at up to 30 litres a day for a home and up to 6,000 litres a day for the largest ([Ma Hawa](https://www.mahawa.ae/en/sustainability)). A kit library could one day refill from one. This is an idea, not a plan we have agreed with anyone.

**A "what if", not a result:** if 1,000 families made one trip like our example, that would be about 60,000 fewer small bottles. We chose 1,000 because it is fewer than the 1,715 camps visited in one winter.

**Next:** lend kits to more families, and ask a camp organiser or the municipality to run a small kit library. We have no agreements with anyone yet.

---

## 7. Evidence

**No results yet. Testing starts on 11 December 2026.** We publish everything, good or bad.

| Test | When | What it can show | Plan |
|---|---|---|---|
| **Two gatherings** | Normal one 11–12 Dec, jug one 13–14 Dec | Whether the kit cuts bottles (our claim) | [gathering-test.md](evidence/gathering-test.md) |
| **App test** with 6 people | By 14 Dec | Whether people can use the app without help. Not the claim. | [usability-test.md](evidence/usability-test.md) |
| **Survey** of about 10 camping families | 11–14 Dec | What families say they see, leave and drink from. **Not a rubbish count.** | [survey.md](evidence/survey.md) |
| **Family camping trips** (bonus) | 11–18 Dec | Whether one family uses fewer bottles than on its last trip | [evidence/README.md](evidence/README.md) |

### Results

**To be filled after the tests.**

| Gathering | People | Water bottles thrown away | Per person | Change | Held? |
|---|---|---|---|---|---|
| Normal | | | | – | – |
| With the kit | | | | | |

- **App test, first round (5 people):** a shop owner who sells water, a school teacher, and 3 others tried the app. All five found it easy, and praised how it looks. The shop owner wants to use it when selling water; the teacher said it would have stopped their school over-packing on its last desert trip. One asked: "Can't I just ask Google or another AI?" **Nobody mentioned counting bottles**, so the part that tests our claim isn't coming across yet. These are our notes, not timed tasks ([details](evidence/usability-test.md#6-results)).
- App test, timed tasks: people tested, and tasks done without help:
- Survey: families who answered, and what they said:
- What we changed because of the tests: **10 Dec 2026, version 2.1.0:** none of the 5 first testers noticed the bottle counting; they saw a water calculator. So the first screen now shows the three steps (plan, count your bottles, see what you saved), the Plan screen shows where you are in them, and the Plan button says "Start the trip: count your bottles". The counting and the 50% rule did not change. Next testers are asked "What does this app do?" after task 1, to see if it worked.

### Limits

- **Tiny.** Two gatherings can differ by luck, so one pair is not proof.
- **Not random, and probably near Sharjah,** not in Al Dhafra.
- **Our own counting.** We take photos of the counted bottles so others can check.
- **Bottles used, not litter.** We count what people throw away. We can't prove any of it would have ended up in the sand.

### What is real, and what is not yet

| Real now | Not yet |
|---|---|
| The app, working offline in English and Arabic, with 543 automated tests | Timed app tasks and gatherings with real people (5 people have tried the app and given feedback) |
| The claim and pass rules, fixed before testing (git tag `prereg-2026-12-10`) | Any bottle count, survey answer or kit return rate |
| Sourced numbers for water needs, prices and the camel research | A count of what rubbish at a desert camp is made of (nobody has published one) |
| A kit price list, with the pump price checked | Cup and handle prices confirmed; a kit actually bought and lent |
| Outreach emails written | Any of them sent, or any reply |
| Programmes that could run kits (section 6) | Any agreement or partner |
| Kit library, Bottle Avalanche, order check, team results, trip history, packing list, "before you drive home" check, weather and wind forecast, refill station, plastic saved, rubbish-spot report, "What we protect" page and self-running demo, built and tested by us | Any of them used by real people |

### Hard questions

- **"How do you know bottles are the problem?"** They are one part, not all of it. In our own count at 5 camps, about 1 in 7 rubbish items were water bottles or caps, and people who know the area put them 3rd, after food containers and broken gear ([camp study](evidence/camp-study.md)). Bottles are the part a family can prevent before the trip; the drive-home check covers the other two.
- **"Why only water? Why not plates, cups and bags too?"** From 1 January 2026 the UAE bans single-use cups, cutlery, plates, straws, foam food boxes and bags. Water bottles are the big item it leaves out ([section 1](#1-the-challenge-and-the-problem)). We also test one thing properly instead of five things weakly, and our claim was fixed before testing. The kit's cups are reusable steel, and the app still counts cans, bags and everything else, so if another item turns out big, it becomes our next claim, written down before we test it.
- **"Don't clean-up campaigns solve this?"** They pick rubbish up afterwards. We try to stop some of it being brought.
- **"Why not just recycle?"** A recycled bottle still has to be carried home first. A jug never becomes rubbish on the trip.
- **"What if the jugs run out?"** The plan is a minimum with 10% extra. The app says to bring it all with you, and bottles are never banned.
- **"Two gatherings is tiny. Why believe it?"** On its own, you shouldn't: we call one pair "early evidence". The rules were fixed before the test, so we can't move the goalposts, and we publish the counts and photos.
- **"How many kits come back?"** We don't know yet. We lend to people we know, ask a deposit, and will report "X of N came back".
- **"How many trips before a kit is worth it?"** A family that borrows saves from the first trip. A family that buys is ahead after about 3 to 5 trips ([maths](docs/sources.md#5-team-calculations)).
- **"Is the water safe?"** It comes from the water company in its own sealed jugs. We clean the pump and cups between families, and keep jugs out of the sun.
- **"Who pays after the hackathon?"** At first, we do: one kit costs about AED 110–185. After that, a school, camp or festival can keep a few kits, and the deposit covers losses.
- **"Can't I just ask Google or an AI how much water to take?"** A tester asked this, and for the water sum alone, yes, roughly. But there is often no signal in the desert, and the app works offline. Its numbers have sources, and it turns litres into jugs and prices. The main job isn't the sum, though: it is **counting the bottles at camp** and comparing with the last trip, which a chatbot can't do for you. That's how we find out if the kit worked. Our first testers didn't notice that part, so version 2.1.0 puts the three steps on the first screen.
- **"Why an app? Families won't use it in the desert."** The kit works without it. The app works offline and only does two jobs: how many jugs to bring, and counting bottles so we can tell if it worked.
- **"Is it lasting change or a novelty?"** We don't know yet. A family that asks to borrow the kit again would be the first sign, and we will count those.
- **"Why so simple?"** The organisers' [own guide](https://github.com/TatweerHackathon/Tatweer-Hackathon) says: "A simple project that is honest, tested, and well argued beats an ambitious one built on hype." We even tested automatic bottle counting: 4 free AI tools, and the best got 2 of 8 real photos right. We dropped it.

---

## 8. Run it, check it, and tools

**Run it** (needs Python), in this folder:

```
python tools/serve.py . 8080
```

Then open <http://localhost:8080/?demo=1>. The self-running demo for a stall or a projector is at <http://localhost:8080/demo/> (online: <https://muhammadbt99.github.io/TatweerHackathon-Track1/demo/>).

**Run the tests** (needs Node.js, nothing to install): `npm test`. GitHub also runs them on every push (the badge at the top).

### Verify it yourself

| Claim | How to check it |
|---|---|
| 5 people, 2 days: 30 L of drinking water, 60 small bottles or 2 jug refills | [docs/sources.md, section 5](docs/sources.md#5-team-calculations); `tests/plan.test.js`, "small bottles and money use drinking water only" (the same maths for 4 people) |
| The plan is 3 L drinking + 3 L cooking + 2 L washing per person per day, plus 10% | `tests/plan.test.js`, "normal day…" and "the reserve is 10% by default…"; WHO source in [docs/sources.md](docs/sources.md#11-how-much-water-a-person-needs) |
| Hot days use 4.5 L of drinking water | `tests/plan.test.js`, "hot day uses the WHO 2003 figure…" |
| Only water bottles decide the claim; other rubbish never does | `tests/litter.test.js`, "only small water bottles change the 50% result…" |
| Exactly 50% fewer counts as held; less than 50% never does | `tests/trip.test.js`, "exactly 50% fewer…" and "claimHeld is false when the cut is less than 50%" |
| The app never says the goal was reached unless it was | `tests/share-card.test.js`, "English never mentions the goal as reached unless it was" |
| It works offline and loads nothing from other websites | `tests/app-files.test.js`, "every file the app loads is saved for offline use" and "no file loads anything from another website…". Or open the app once, turn on airplane mode, and reload. |
| The claim was fixed before testing | Git tag [`prereg-2026-12-10`](https://github.com/Muhammadbt99/TatweerHackathon-Track1/tree/prereg-2026-12-10/evidence/gathering-test.md), commit `8e387c1` of 10 Dec 2026, 08:25 UAE |
| Camel research names bottles and caps | [docs/sources.md, section 2.1](docs/sources.md#21-what-the-rubbish-harms-camels), with the PDF link and page |
| Every number in the app has a source | The app's Sources screen; `tests/sources.test.js` and `tests/plan.test.js`, "every source used by the plan exists…" |

| To check | Look at |
|---|---|
| Every number and source | [docs/sources.md](docs/sources.md), `src/constants.js`, or the app's Sources screen |
| How the result is worked out | `src/plan.js`, `src/trip.js`, `src/litter.js`, and `tests/` |
| How we test, and what people agree to | [evidence/](evidence/README.md), [consent](evidence/consent.md) |
| What the app should do | [docs/spec.md](docs/spec.md) |

**Tools**

- Plain HTML, CSS and JavaScript. No frameworks, trackers or build step. Node.js for the tests.
- Our fonts are free and kept in `fonts/`, with their licences.
- **An AI assistant (Claude)** helped with research, code and writing. The rules say "All AI tools are encouraged". We check its work, and our sources are linked in [docs/sources.md](docs/sources.md).
