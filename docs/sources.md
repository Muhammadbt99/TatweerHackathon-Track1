# Sources

Every number in Refill Camp and in these documents comes from a source on this page, or it is clearly marked as the team's own choice or calculation. The pages below were read on **8 Dec 2026**. Section 4 says which quote a team member still has to confirm against the page.

**Three labels we use**

- **Reported** means a newspaper or news agency printed the number, but we could not see where it originally came from. We use reported numbers only as background. They are never used in the app's maths.
- **Team calculation** means we did the maths ourselves from sourced numbers. We show the formula so anyone can check it.
- **Team choice** means a design decision we made, such as which end of a WHO range to use. It is not a fact from a source.

The app keeps its own numbers in one file, `src/constants.js`. Each number there has its source, its link and the date it was checked. The app's **Sources** screen shows the same list. If this page and the app ever disagree, the build spec ([docs/spec.md](spec.md)) decides, and we fix the other one.

---

## 1. Numbers the app uses

### 1.1 How much water a person needs

**Source:** World Health Organization (WHO), Technical Note 9, "How much water is needed in emergencies". Table 9.1, "Simplified table of water requirements for survival (per person)", is adapted from the Sphere standards.
Link: <https://cdn.who.int/media/docs/default-source/wash-documents/who-tn-09-how-much-water-is-needed.pdf>

| Need | WHO range (litres per person per day) | What Refill Camp uses | Why |
|---|---|---|---|
| Survival: drinking and food | 2.5–3 ("depends on climate and individual physiology") | 3 L | Team choice: the top of the range, because this is the desert |
| Basic cooking needs | 3–6 | 3 L, when "We'll cook with this water" is ticked (ticked by default) | Team choice: the bottom of the range |
| Basic hygiene practices | 2–6 | 2 L, when "Washing hands, dishes and wudu" is ticked (ticked by default) | Team choice: the bottom of the range |
| Total | 7.5–15 | 8 L on a normal winter day with both boxes ticked, plus any extra litres the family adds | 3 + 3 + 2 |

- **Drinking on a hot day.** When the family chooses "Hot day, over 30 °C", the app uses **4.5 L** of drinking water per person per day instead of 3 L. This comes from a second WHO document; see section 4.
- **Spill and waste reserve.** WHO's Box 9.2 has a sample calculation that says: "Assume 10% wastage from spills, leaks and waste". Refill Camp adds 10% to every plan for this reason.
- **Wudu.** The app counts wudu in its 2 L "Washing hands, dishes and wudu" box. WHO's Table 9.2, which lists 2–5 litres per person per day for washing and drinking at mosques, is cited there as background. Families who need more can add extra litres.
- **The plan is a minimum.** The app says: "This is a minimum. Don't count on refilling at the camp; bring it all with you."

### 1.2 Prices (seen on 8 Dec 2026)

| Item | Price | Shop | Link |
|---|---|---|---|
| Al Ain drinking water, 500 ml bottle | AED 0.99 | Carrefour UAE | <https://www.carrefouruae.com/mafuae/en/still-water/al-ain-drinking-water-500ml/p/108814> |
| Al Ain drinking water, 1.5 L bottle (background only; not used in the app) | AED 1.69 | Carrefour UAE | <https://www.carrefouruae.com/mafuae/en/still-water/al-ain-drinking-water-1-5l/p/120> |
| Al Ain 5-gallon (18.9 L) refill, with an empty Al Ain jug given in exchange | AED 11.55 | Amazon.ae | <https://www.amazon.ae/dp/B0B6D26Q14> |
| Empty Al Ain 5-gallon (18.9 L) jug | AED 15.00 | Amazon.ae | <https://www.amazon.ae/dp/B0B6CZ6YLT> |

- Prices change, and they are different in different shops.
- The AED 11.55 refill price only applies if you hand over an empty jug.
- We have no link with these shops or brands. We used them because their prices were public and easy to check.

### 1.3 Jug size

**18.9 litres.** This is the "5-gallon (18.9 L)" size in the two Amazon.ae listings above.

### 1.4 Team choices in the app (not facts from a source)

- Using the top of WHO's drinking range (3 L) and the bottom of the cooking (3 L) and hygiene (2 L) ranges.
- Comparing only **drinking water** with small bottles. Families may not have used small bottles for cooking or washing, so counting that water would make the saving look bigger than it is.
- Using a **500 ml bottle** as the "small bottle" in "That would be N small 500 ml bottles", because that is the size we priced.
- The **50%** line in our testable claim.
- The **"over 30 °C"** label on the hot-day option. WHO's 4.5 L figure (section 4) is not tied to an exact temperature, so the 30 °C line is ours.
- Using the 10% spill reserve from WHO's emergency sample calculation for a family camping trip.
- The **10 jug fills** for the "Refill regular" badge: low enough to earn on a short trip. It is not a health figure.

### 1.5 Numbers from the extra features (weather and badges)

These rows are also on the app's Sources screen, under "Numbers from extra features". All pages were read on 8 Dec 2026 and opened again on 9 Dec 2026.

**Weather box** (`src/features/weather/`)

| Number in the app | Source and where to look | Label |
|---|---|---|
| **Forecasts up to 16 days ahead.** The app asks for 16 days and checks the first day of the trip against it. | Open-Meteo, Forecast API docs: <https://open-meteo.com/en/docs>. The `forecast_days` parameter: "Per default, only 7 days are returned. Up to 16 days of forecast are possible." | Source |
| **Free for non-commercial use**, such as this school project: "Less than 10'000 API calls per day, 5'000 per hour and 600 per minute". | Open-Meteo terms: <https://open-meteo.com/en/terms>. The same page says its web server log files "will be deleted after a period of 90 days" (the consent form repeats this). | Source |
| **Credit and licence.** The data is under CC BY 4.0. The app shows "Weather data by Open-Meteo.com" as a link next to the forecast, a link to the licence, and says what we changed (we round to whole degrees). | Open-Meteo licence: <https://open-meteo.com/en/licence>: "You must give appropriate credit, provide a link to the licence, and indicate if changes were made." Its example credit is "Weather data by Open-Meteo.com". | Source |
| **Liwa / Tal Moreeb: 23.13° N, 53.80° E.** This is Mezairaa, "considered the largest town in Liwa Oasis". Tal Moreeb (Moreeb Dune) is "22 kilometres (14 miles) south of Muzayri`", so its weather can differ a little. | Wikipedia, Liwa Oasis: <https://en.wikipedia.org/wiki/Liwa_Oasis>. Infobox point "Mezairaa": 23°07′56″N 53°47′48″E (23.13231, 53.79662), rounded to 2 decimals. | Source |
| **Madinat Zayed: 23.65° N, 53.65° E.** "The largest city and the administrative centre of Al Dhafra". | Wikipedia, Madinat Zayed: <https://en.wikipedia.org/wiki/Madinat_Zayed>. Infobox: 23°39′8″N 53°39′13″E (23.65222, 53.65361), rounded. | Source |
| **Ruwais: 24.11° N, 52.73° E.** | GeoNames, Ar Ruways, populated place, ID 292688: <https://www.geonames.org/292688/ar-ruways.html>. N 24°06′37″ E 52°43′50″ (24.11028, 52.73056), rounded. We did not use Wikipedia's Ruwais point, which is about 15 km further west. | Source |
| **"Somewhere else in Al Dhafra": 23.65° N, 53.70° E.** The region's own map point, near Madinat Zayed. | Wikipedia, Al Dhafra Region: <https://en.wikipedia.org/wiki/Al_Dhafra_Region>. Infobox: 23°39′N 53°42′E (23.650, 53.700). | Source |
| **Hot-day line: 30 °C.** If any day of the trip is forecast to reach 30 °C or more (rounded to a whole degree), the weather box sets "Hot day, over 30 °C". | The same line as the plan's hot-day choice (section 1.4). | Team choice |

The app sends Open-Meteo only the chosen town's fixed point above (2 decimals), never the phone's location.

**Camp challenge badges** (`src/features/challenge/`)

| Number in the app | Source and where to look | Label |
|---|---|---|
| **300 camels, out of more than 30,000 checked since 2008.** The "Camel friend" badge says: "Since 2008, a vet lab in Dubai has checked more than 30,000 camels from the region. In 300 of them, examined after they died, it found big lumps of rubbish in the stomach, mostly plastic bags and rope." | Eriksen, Lusher, Nixon & Wernery (2021), "The plight of camels eating plastic waste", *Journal of Arid Environments* 185:104374, doi:10.1016/j.jaridenv.2020.104374. Abstract (on AGRIS): <https://agris.fao.org/search/en/providers/122535/records/65dfd6cd0f3e94b9e5dcaa36>: "In the Central Veterinary Research Laboratory (CVRL) in Dubai, UAE, of the more than 30,000 camels evaluated from the region since 2008, there have been 300 camels observed post-mortem with polybezoars in their stomach, from both camels in the CRVL or recovered from desiccated skeletons found in the desert." The waste is "primarily plastic bags and rope". | Source |
| **10 jug fills** for the "Refill regular" badge. | Our own choice, so the badge can be earned on a short trip. | Team choice |

**Careful wording.** "Observed post-mortem" means the camels were examined after they died. Some were skeletons found in the desert. The abstract does not say all 300 died *because of* the plastic, and it does not name bottles, so the app never says bottles killed camels.

---

## 2. Facts about the place and the problem

| What it says | Source and date | Where we use it |
|---|---|---|
| The **Liwa International Festival 2026** (12 Dec 2025 – 3 Jan 2026, Tal Moreeb) had **more than 700,000 visitors over 23 days**. This was the *previous* edition. | Abu Dhabi Media Office, 20 Feb 2026: <https://www.mediaoffice.abudhabi/en/arts-culture/liwa-international-festival-2026-liwa-2026-highlights-al-dhafra-region-as-leading-winter-tourism-destination-in-abu-dhabi/> | README: the situation |
| The **next edition runs 11 Dec 2026 – 2 Jan 2027**. Its **first official app** lets visitors choose and book camping spots and RV parking. | Abu Dhabi Media Office (Arabic), 18 Oct 2026: <https://www.mediaoffice.abudhabi/ar/arts-culture/under-the-patronage-of-hamdan-bin-zayed-liwa-international-festival-2027-liwa-2027-to-take-place-in-al-dhafra-region/> | README: the situation, scalability; email to the festival organisers |
| The festival's "Plan your visit" page tells visitors to "make sure to carry plenty of water, as refill stations are limited." | Liwa International Festival website, read 8 Dec 2026: <https://liwainternationalfestival.ae/en/plan-your-visit> | Email to the festival organisers ([docs/outreach/liwa-festival.md](outreach/liwa-festival.md)); `data/refill-points.json` |
| **About 1,700 seasonal winter camps** across Al Dhafra's cities. **Reported:** this is the reporter's own figure. | Aletihad, 17 Feb 2022: <https://www.aletihad.ae/news/الإمارات/4263248/1700-مخيم-شتوي-ترسم-لوحة-تراثية-في-مدن-الظفرة> | README: the situation, scalability |
| **Camels and plastic.** Eriksen, Lusher, Nixon & Wernery (2021), "The plight of camels eating plastic waste", *Journal of Arid Environments* 185:104374, doi:10.1016/j.jaridenv.2020.104374. Of more than 30,000 camels evaluated from the region since 2008, 300 were "observed post-mortem with polybezoars in their stomach" (packed masses of waste, "primarily plastic bags and rope"). The paper gives a "regional mortality rate of 1%". Five of the masses weighed 6.2–63.6 kg. The paper is about plastic waste in general, not only bottles. | Abstract: <https://agris.fao.org/search/en/providers/122535/records/65dfd6cd0f3e94b9e5dcaa36> | README: the problem; the app's "Camel friend" badge (section 1.5) |
| **Al Dhafra Municipality** runs a «نظافة مخيمك أمانة» ("Keep your camp clean") campaign at the Liwa festival camps. This was reported for the 2025–26 festival; we have not found a report for this season. | Aletihad, 23 Dec 2025: <https://www.aletihad.ae/news/الرياضي/4632144/-نظافة-مخيمك-أمانة--في-مهرجان-ليوا> | README: the situation; email to the municipality ([docs/outreach/al-dhafra-municipality.md](outreach/al-dhafra-municipality.md)) |
| A UAE resident typically uses **450 plastic water bottles a year**. **Reported:** the article does not name the original source. | Khaleej Times / WAM, 14 Mar 2024: <https://www.khaleejtimes.com/uae/environment/dubai-can-initiative-cuts-single-use-plastic-water-bottle-usage-by-nearly-18-million-in-two-years> | README: the problem |
| Abu Dhabi's **Single-Use Plastic Policy** has a target to recover 50% of single-use plastic water bottles consumed in the emirate, "which amounts to 7,500 tonnes". | Environment Agency – Abu Dhabi (EAD), 6 Jun 2023: <https://www.ead.gov.ae/en/Media-Centre/News/EAD-collaborates-with-ADNOC> | README: the situation |
| EAD's results so far: **more than 470 million bags prevented, about 267 million bottles collected, and 7,386 tonnes kept out of landfill.** | Abu Dhabi Media Office, 22 Apr 2026: <https://www.mediaoffice.abudhabi/en/environment/environment-agency-abu-dhabi-reports-significant-reduction-in-plastic-consumption-across-emirate/> | README: the situation |
| **Ma Hawa** (Track 1 sponsor): its sustainability page lists "Bottled water has to come in plastic" as an old assumption. It says its range is glass and aluminium, and that it does not publish plastic-saving figures until they are measured. | Ma Hawa: <https://www.mahawa.ae/en/sustainability> | README: the situation; email to Ma Hawa ([docs/outreach/ma-hawa.md](outreach/ma-hawa.md)) |

---

## 3. The hackathon brief

These quotes come from the Tatweer Hackathon Edition 2 brief, Track 1 (Environment): [BRIEF LINK]

- Track title: "Protecting Al Dhafra's water and nature."
- One of the listed ideas: "Help visitors and residents keep beaches and campsites clean."
- "A strong entry shows: What you are protecting, what threatens it, and evidence that your solution reduces the harm."
- The rule for all tracks: "Pick one place, one group of people and one problem, build the smallest thing that genuinely helps them, and prove that it works."
- On AI: "All AI tools are encouraged".
- The track sponsor is Ma Hawa, which presents the Ma Hawa Environment Award.

Edition 2's judging criteria are not published yet. We followed last edition's rubric: [RUBRIC LINK]

---

## 4. The hot-day drinking figure

**Source:** WHO (2003), "Domestic Water Quantity, Service Level and Health" (Howard and Bartram).
Link: <https://iris.who.int/server/api/core/bitstreams/c1461987-2c3f-4e63-8f4c-7e44498e5644/content>

- **What the app uses:** 4.5 L of drinking water per person per day on a "Hot day, over 30 °C".
- **Where it is in the document** (as recorded in `src/constants.js`, checked 8 Dec 2026):
  - section 3.4 says hydration "should be a minimum of 2 litres for average adults in average conditions, rising to 4.5 litres per day under conditions typically facing the most vulnerable in tropical climates", and "higher in conditions of raised temperature and/or excessive physical activity";
  - Table 2, "Volumes of water required for hydration", gives 4.5 litres per day in the column "Manual labour in high temperatures".
- **Careful wording.** WHO does not link 4.5 L to an exact temperature, and it says needs can be higher. So the app also tells families to drink more on hot days, and "over 30 °C" is our own label.
- **Before the final submission,** a team member should open the document and confirm this quote and table against the page.

---

## 5. Things we chose NOT to say

- **"50% of camel deaths are caused by plastic."** Some websites say this. The research paper above does not. It gives a "regional mortality rate of 1%", so that is the only rate we use.
- **No festival-wide totals.** About 700,000 people visited the last festival, but nobody has published how many of them camped or how many families they were. We never multiply anything by 700,000.
- **No tonnes or kilograms from our bottle counts.** We did not find a sourced weight for one bottle, so we count bottles only.
- **No partners.** We have no agreement with Ma Hawa, Al Dhafra Municipality, the festival or any shop. We only cite their public pages.

---

## 6. Team calculations

All of these use only the prices and WHO figures above.

**Worked example: a family of 5, camping for 2 days, at 3 L of drinking water per person per day**

| Step | Maths | Result |
|---|---|---|
| Drinking water needed | 5 people × 2 days × 3 L | 30 L |
| As small bottles | 30 L ÷ 0.5 L | 60 bottles |
| Cost of small bottles | 60 × AED 0.99 | AED 59.40 |
| As jug refills | 30 L ÷ 18.9 L = 1.59, rounded up | 2 refills |
| Cost of refills | 2 × AED 11.55 | AED 23.10 |
| Saving per trip | 59.40 − 23.10 | about **60 bottles and AED 36** |
| First trip only, if the family must buy 2 empty jugs | 2 × AED 15.00 + AED 23.10 | AED 53.10, which is still less than AED 59.40 |

This covers **drinking water only**. The app's full plan also adds cooking water, washing water and a 10% reserve, so it shows more jugs. For this family on a normal winter day, with both boxes ticked, the spec gives 5 × 2 × 8 L = 80 L, plus 10% = 88 L, which is 5 jugs. Only the drinking part replaces small bottles, so only the drinking part is compared.

**Money saved per bottle avoided (used for the app's "estimated AED saved")**

Each small bottle not bought saves AED 0.99. The same half litre from a jug refill costs 11.55 × 0.5 ÷ 18.9 ≈ AED 0.31. So each bottle avoided saves about 0.99 − 0.31 ≈ **AED 0.68**.

**When small bottles are cheaper**

For 1 person on a 1-day trip, the 3 L of drinking water is 6 small bottles (6 × 0.99 = AED 5.94), but one refill costs AED 11.55. On very small trips, small bottles cost less money. The app shows this honestly. The plastic saving is still real.

**Price per litre**

| Option | Maths | Per litre |
|---|---|---|
| 500 ml bottle | 0.99 ÷ 0.5 | AED 1.98 |
| 1.5 L bottle | 1.69 ÷ 1.5 | about AED 1.13 |
| 18.9 L jug refill | 11.55 ÷ 18.9 | about AED 0.61 |

**Scale "what if" (an estimate, not a result)**

If 1,000 camping families each made one trip like the worked example in a season, they would avoid about 1,000 × 60 = **60,000 small bottles**. We picked 1,000 because it is fewer than the about 1,700 winter camps reported in Al Dhafra (a reported figure). Our real result comes from measured trips: see [evidence/README.md](../evidence/README.md).

---

## 7. How to re-check a source

1. Open the link and find the exact sentence or table we quote.
2. If the number has changed, update `src/constants.js` (value, source, link and date checked) and this page together.
3. If a page has disappeared, keep the old entry, add "page no longer available on [DATE]", and look for a new source before using the number again.
