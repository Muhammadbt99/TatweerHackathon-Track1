# Refill Camp

[![Tests](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml/badge.svg)](https://github.com/Muhammadbt99/TatweerHackathon-Track1/actions/workflows/test.yml)

**Bring the big jug. Take every bag home.**

A kit and a simple phone app that cut the rubbish a family's desert camp leaves behind, starting with the part they can prevent before the trip even starts: small plastic water bottles.

| | |
|---|---|
| Hackathon | Tatweer Hackathon Edition 2 · Track 1 (Environment): "Protecting Al Dhafra's water and nature" |
| Team TechNebula | **Muhammad** and **Abdullah** |
| School | GEMS Westminster School Sharjah |
| Status | Version 2.16.4 works, with 543 automated tests passing. Tested by 5 people outside our team |
| Try the app | **<https://track1.technebula.org/>** |
| Self-running demo | **<https://track1.technebula.org/demo/>** |
| Our claim, written before testing | Git tag [`prereg-2026-12-10`](https://github.com/Muhammadbt99/TatweerHackathon-Track1/tree/prereg-2026-12-10/evidence/gathering-test.md) |

<img src="docs/screenshots/v2-plan-1280.png" alt="Refill Camp on a laptop: a family by their tent in the desert, with the 4 big jugs to bring">

| | |
|---|---|
| **What we protect** | Al Dhafra's desert camping areas, and the camels and wildlife that live on them. |
| **What threatens it** | Rubbish left at camps. Peer-reviewed research found "parts of plastic bottles and caps" in the plastic that kills camels, and names campers as a source ([section 1](#1-the-challenge-and-the-problem)). |
| **What we do** | Lend families a kit (two big refillable water jugs, a pump and steel cups), so fewer small plastic bottles come to camp at all, and help them take every rubbish bag home. A free phone app sizes the order, counts the bottles against a goal from their last trip, and checks the bags before they drive home. |

**Others pick rubbish up after the trip. We stop some of it arriving.** Water bottles are also the big single-use item the UAE's 2026 plastic ban leaves out.

## What it looks like

<p>
<img src="docs/screenshots/v2-plan-390.png" width="240" alt="Plan tab: 4 big jugs instead of 48 small bottles">
<img src="docs/screenshots/v2-camp-390.png" width="240" alt="Camp tab: one button for filling from a jug, one for opening a small bottle">
<img src="docs/screenshots/v2-result-390.png" width="240" alt="Result tab, with example data: 77% fewer small water bottles than last trip">
</p>

**Contents:** [1. Problem](#1-the-challenge-and-the-problem) · [2. Who it is for](#2-who-it-is-for) · [3. Solution](#3-the-solution) · [4. Claim](#4-impact-and-testable-claim) · [5. Feasibility](#5-feasibility) · [6. Scalability](#6-scalability) · [7. Evidence](#7-evidence) · [8. Run it](#8-run-it-check-it-and-tools) · [Verify it yourself](#verify-it-yourself)

---

## 1. The challenge and the problem

**Track 1 (Environment).** One idea in the brief is "Help visitors and residents keep beaches and campsites clean." We work on campsites.

**The problem is rubbish left at desert camps in Al Dhafra.**

- Al Dhafra Municipality ran clean-camp campaigns at the Liwa festival in [December 2023](https://www.aletihad.ae/news/الإمارات/4453739/حملات-توعية-لأصحاب-المخيمات-في--مهرجان-ليوا) and [December 2025](https://www.aletihad.ae/news/الرياضي/4632144/-نظافة-مخيمك-أمانة--في-مهرجان-ليوا). The 2023 one asked campers to make sure of «عدم ترك المخلفات بعد الانتهاء من التخييم»: not leaving waste after camping.
- A Liwa camp owner [told CNN in 2022](https://www.cnn.com/travel/article/abu-dhabi-liwa-nights-glamping) that they hired 60 people for two weeks to clear "piles of trash" left by earlier campers.
- We read 25 news and official reports about Al Dhafra from 2022 to 2026. Rubbish left at camps came up in 9, farm and livestock waste in 8, and beach litter in 6.

**We work on one part of it: small plastic water bottles.** It is a part a family can prevent, because it can be replaced before the trip even starts.

**What we don't know.** None of those 25 reports named bottles, and we found no published count of what rubbish at any Gulf desert camp is made of. So we can't say how much of it is bottles. The closest counts are from the coast:

- in 2025 clean-ups on UAE coasts, plastic drink bottles were [2,426 of 15,569 items](https://oceanconservancy.org/wp-content/uploads/2026/08/2026-ICC-Report_digital.pdf), about one in six;
- at a camping beach in Umm Al Quwain, they were about [10% of items in 2017](https://cdnm.heyzine.com/flip-book/pdf/c276bce6d86bd8b7bf05acedb2a85b47ba27adc1.pdf) and [4% in 2018](https://cdnc.heyzine.com/flip-book/pdf/8d412e5361bb17e37f0f46c05b096cab15efd7d2.pdf).

Those are coastal, and they count all plastic drink bottles, not only water.

**So we checked ourselves (December 2026).** Small, but our own:

- **A rubbish count at 5 camp spots.** A volunteer drove past about 12 camps, picked 5 at random, and counted everything within about 10 m of each. There were about 40 items per camp, and **about 1 in 7 (13.7%) were plastic water bottles or caps**, close to the coastal count above. Most rubbish lay within about 5 m of the camp, so it is left by the campers themselves, not blown in.
- **A "top 3" question** to people who live near the camping area or go there often. They named: 1) food containers, 2) metal and broken equipment such as tent parts, 3) plastic water bottles.

- **Limits:** one volunteer (a friend of the team, not a team member) counted 5 camps on one quick visit. With about 200 items in all, the true bottle share could be anywhere from about 9% to 19%, so we say "about 1 in 7", not an exact number. The "top 3" is what people notice, not a count: big or shiny things are easier to remember.

Two methods, one picture: **bottles are a real part of camp rubbish, not most of it.** We say that openly. Bottles are the one part a family can cut before the trip starts; the rest the app asks them to take home.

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

**Families and other groups who camp in Al Dhafra's desert in winter**, and whoever buys the water for the trip.

- **How many:** in winter 2021–22 a municipality awareness campaign visited [1,715 winter camps](https://enn.ae/389487/) across Al Dhafra, in the desert, on beaches and at the Liwa festival.
- **Where first:** family camps **away from** the festival. At the festival itself, campers [praised the water refill stations](https://en.aletihad.ae/news/culture/4633711/campers-say-well-organised-moreeb-dune-sites-make-for-comfor) in December 2025, although its website still says ["refill stations are limited"](https://liwainternationalfestival.ae/en/plan-your-visit).
- **Their situation:** shops are far away, so they carry all their water in. A family of 5 on a 2-day trip needs about 30 litres just for drinking. In 500 ml bottles, that is **60 bottles** ([our calculation](docs/sources.md#5-team-calculations)).

---

## 3. The solution

**The Refill Camp kit:** two refillable 18.9 L water jugs, a manual pump, steel cups and a carry handle. We lend it to a family or a gathering, and it comes back for the next one. The jugs are ordinary water-company exchange jugs, so the water company refills and checks them; we lend and clean the pump, cups and handle.

**The app:** three tabs.

| Tab | What it does |
It collects data using weather forecasts and also predicts temperate at and adjusts water requirements to that temperature.
It works offline, in English and Arabic, with no account, so it reveals nothing about where the family goes, and never their location.

<p>
<img src="docs/screenshots/v2-rubbish-390.png" width="200" alt="Counting rubbish by tapping six pictures">
<img src="docs/screenshots/v2-result-390-ar.png" width="200" alt="Result tab in Arabic">
</p>

> **"A family doesn't need an app to buy a jug."** True. **The jug cuts the bottles. Our app sizes the order and measures whether it worked.** Without the app we could hand out jugs, but nobody would know how many to bring, or if they helped.

**How the plan is worked out:** per person per day, 3 L for drinking (4.5 L if hot), plus 3 L for cooking and 2 L for washing and wudu, which can be turned off, plus 10% for spills. The figures come from the World Health Organization. Every number, with its source, is in the app's Sources screen and in [docs/sources.md](docs/sources.md). The plan is a minimum: the app never tells anyone to drink or carry less.

---

## 4. Impact and testable claim

> **"At a gathering that drinks from big refill jugs planned with Refill Camp, people throw away at least 50% fewer single-use plastic water bottles per person than at a similar gathering without jugs."**

**It could easily be wrong.** Guests may ignore the jugs, or bring their own bottles.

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
- 
**Keeping it clean.** The water company refills and checks the jugs, as it already does for homes (Dubai allows a company to refill a jug 33 times, [reported](docs/sources.md#22-the-law)).

**Kits that don't come back.** We lend to people we know first, and plan a refundable AED 50 deposit, about the price of the cups. A study of reusable cups at festivals found a deposit cuts losses. We will report "X of N kits came back", including lost or broken ones.

**Problems we know about**

- **Jugs are heavy:** about 19 kg full. An adult lifts them, and the pump means nobody has to tip them.
- **Very small trips don't save money.** One person for one day pays less for 6 small bottles (AED 5.94) than for one refill (AED 11.55). The app shows this honestly.
- **Kits can get lost or broken.** We start with one or two, lent to people we know, with a deposit.
- **Hot water in plastic jugs.** Heat speeds up chemicals leaving plastic, so the jugs stay in the shade and the water is drunk within the trip.
- **The Arabic is a draft.** A fluent speaker still has to check it.
- **The app keeps its data in one browser.** Families must always open it the same way.

---

## 6. Scalability

- **More families:** each phone does its own maths and keeps its own data, so more users cost almost nothing.
- **More kits:** ten kits would cost about AED 1,100–1,850 (our estimate), and each one is used again and again.
- **More places:** the same kit and app fit beach camping, school trips, sports days and majlis gatherings. Only the prices need changing.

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

## 7. Testing

We have taken feedback from 5 different people who have been to camping and many have been to al Al Dhafra for camping we have linked the interview in: 

## 8. Run it yourself
