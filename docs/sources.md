# Sources

Every number in Refill Camp and in these documents comes from a source on this page, or is marked as the team's own choice or calculation. Sections 1 and 4 were read on **8 Dec 2026**, and section 2 was opened on **8 or 9 Dec 2026**.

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
| Basic cooking needs | 3–6 | 3 L, when "Cooking" is ticked in Adjust (ticked by default) | Team choice: the bottom of the range |
| Basic hygiene practices | 2–6 | 2 L, when "Washing and wudu" is ticked in Adjust (ticked by default) | Team choice: the bottom of the range |
| Total | 7.5–15 | 8 L on a normal winter day with both boxes ticked, plus any extra litres the family adds | 3 + 3 + 2 |

- **Drinking on a hot day.** When the family chooses "Hot, over 30 °C", the app uses **4.5 L** of drinking water per person per day instead of 3 L. This comes from a second WHO document; see section 4.
- **Spill and waste reserve.** WHO's Box 9.2 has a sample calculation that says: "Assume 10% wastage from spills, leaks and waste". Refill Camp adds 10% to every plan for this reason.
- **Wudu.** The app counts wudu in its 2 L "Washing and wudu" box. WHO's Table 9.2, which lists 2–5 litres per person per day for washing and drinking at mosques, is cited there as background. Families who need more can add extra litres.
- **The plan is a minimum.** The app says: "This is a minimum. Bring it all with you."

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
- Using a **500 ml bottle** as the "small bottle", because that is the size we priced.
- The **50%** line in our testable claim.
- The **"over 30 °C"** label on the hot-day option. WHO's 4.5 L figure (section 4) is not tied to an exact temperature, so the 30 °C line is ours.
- Using the 10% spill reserve from WHO's emergency sample calculation for a family camping trip.
- The **AED 60–80** for one kit is our estimate. Only the jugs are priced (2 × AED 15). The pump and cups are not priced yet.

---

## 2. Facts about the problem and the place

| What it says | Source and date | Careful with |
|---|---|---|
| **Clean-camp campaign, December 2023.** The municipality's teams told campers at the Liwa festival to make sure of «عدم ترك المخلفات بعد الانتهاء من التخييم» ("not leaving waste after camping is finished"). | Aletihad, 31 Dec 2023: <https://www.aletihad.ae/news/الإمارات/4453739/حملات-توعية-لأصحاب-المخيمات-في--مهرجان-ليوا> | We found reports for 2023 and 2025, so we don't say "every December". |
| **Clean-camp campaign, December 2025:** «نظافة مخيمك أمانة» ("Keeping your camp clean is a trust"), with field visits to camps. | Aletihad, 23 Dec 2025: <https://www.aletihad.ae/news/الرياضي/4632144/-نظافة-مخيمك-أمانة--في-مهرجان-ليوا> | We have not found a report for this season. |
| **60 people for two weeks.** A Liwa camp owner says he hired 60 people to work for two weeks to remove "piles of trash" left by earlier festival campers. | CNN, 28 Sep 2022: <https://www.cnn.com/travel/article/abu-dhabi-liwa-nights-glamping> | One owner's account of one site. |
| **1,715 winter camps visited** in the 2021–22 winter, by a municipality awareness campaign. | WAM, on Emirates News Network, 28 Feb 2022: <https://enn.ae/389487/> | They were awareness visits, not inspections. They include festival, desert **and beach** camps. |
| **Our own count of 25 news and official reports** about Al Dhafra, 2022–26: rubbish left at camps in 9, farm and livestock waste in 8, beach litter in 6. **None named bottles.** | Team hand count, 9 Dec 2026. List of the 25 reports: [LIST TO ADD] | Not a survey: it shows what gets reported, not what is on the ground. |
| **Coastal, not desert:** 2,426 plastic drink bottles among 15,569 items in UAE coastal clean-ups in 2025 (about one in six). | Ocean Conservancy, 2025–2026 report, page 23 of the PDF: <https://oceanconservancy.org/wp-content/uploads/2026/08/2026-ICC-Report_digital.pdf> | All plastic drink bottles, not only water. |
| **Coastal, not desert:** at a camping beach in Umm Al Quwain, plastic drink bottles were 380 of 3,669 items (10%) on 5 Oct 2017 and 63 of 1,572 (4%) on 4 Oct 2018. Together, about 8%. | Emirates Diving Association magazine: [Dec 2017](https://cdnm.heyzine.com/flip-book/pdf/c276bce6d86bd8b7bf05acedb2a85b47ba27adc1.pdf) and [Dec 2018](https://cdnc.heyzine.com/flip-book/pdf/8d412e5361bb17e37f0f46c05b096cab15efd7d2.pdf), page 9 in both | All plastic drink bottles, not only water. |
| **Jugs have worked once before.** A 13-person rally team at the 2019 Abu Dhabi Desert Challenge bought eight reusable 20-litre bottles, a pump and a used cooler for AED 220, and reports saving "more than 5kg of plastic waste over a six-day period". | Vendetta Racing, 8 May 2019: <https://www.vendettaracinguae.com/post/green-is-the-new-vendetta-red> | Self-reported. The three prices it lists add up to AED 225. |
| **"Refill stations are limited."** The festival tells campers to carry plenty of water. | Festival website, read 8 and 9 Dec 2026: <https://liwainternationalfestival.ae/en/plan-your-visit> | |
| **But campers praised the refill stations** at the Moreeb Dune camps. This is why our kit is aimed first at family camps away from the festival. | Aletihad, 30 Dec 2025: <https://en.aletihad.ae/news/culture/4633711/campers-say-well-organised-moreeb-dune-sites-make-for-comfor> | Last season. |
| **The next festival runs 11 Dec 2026 – 2 Jan 2027.** Its first official app lets visitors book camping spots. | Abu Dhabi Media Office (Arabic), 18 Oct 2026: <https://www.mediaoffice.abudhabi/ar/arts-culture/under-the-patronage-of-hamdan-bin-zayed-liwa-international-festival-2027-liwa-2027-to-take-place-in-al-dhafra-region/> | |
| **Ma Hawa**, the track sponsor, says it does not publish plastic-saving figures until they are measured. We follow the same rule. | Ma Hawa: <https://www.mahawa.ae/en/sustainability> | |

**We found no published count of what rubbish at any Gulf desert camp is made of.**

---

## 3. The hackathon brief

These quotes come from the Tatweer Hackathon Edition 2 brief, Track 1 (Environment): [BRIEF LINK]

- Track title: "Protecting Al Dhafra's water and nature."
- One of the listed ideas: "Help visitors and residents keep beaches and campsites clean."
- "A strong entry shows: What you are protecting, what threatens it, and evidence that your solution reduces the harm."
- The rule for all tracks: "Pick one place, one group of people and one problem, build the smallest thing that genuinely helps them, and prove that it works."
- On AI: "All AI tools are encouraged".
- The track sponsor is Ma Hawa, which presents the Ma Hawa Environment Award.

Edition 2's judging criteria are not published yet. We follow last edition's: <https://github.com/TatweerHackathon/Tatweer-Hackathon>. The quote "A simple project that is honest, tested, and well argued beats an ambitious one built on hype" is in the model submission guide (a PDF) there.

---

## 4. The hot-day drinking figure

**Source:** WHO (2003), "Domestic Water Quantity, Service Level and Health" (Howard and Bartram).
Link: <https://iris.who.int/server/api/core/bitstreams/c1461987-2c3f-4e63-8f4c-7e44498e5644/content>

- **What the app uses:** 4.5 L of drinking water per person per day when the weather is set to "Hot, over 30 °C".
- **Where it is in the document** (as recorded in `src/constants.js`, checked 8 Dec 2026):
  - section 3.4 says hydration "should be a minimum of 2 litres for average adults in average conditions, rising to 4.5 litres per day under conditions typically facing the most vulnerable in tropical climates", and "higher in conditions of raised temperature and/or excessive physical activity";
  - Table 2, "Volumes of water required for hydration", gives 4.5 litres per day in the column "Manual labour in high temperatures".
- **Careful wording.** WHO does not link 4.5 L to an exact temperature, and it says needs can be higher. So the app also tells families to drink more on hot days, and "over 30 °C" is our own label.
- **Before the final submission,** a team member should open the document and confirm this quote and table against the page.

---

## 5. Team calculations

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

If 1,000 camping families each made one trip like the worked example, they would use about 1,000 × 60 = **60,000 fewer small bottles**. We picked 1,000 because it is fewer than the 1,715 winter camps visited in 2021–22.

---

## 6. Things we chose NOT to say

- **"Bottles are the main rubbish at desert camps."** Nobody has counted, so we don't know.
- **"Our bottles would have ended up in the desert."** We count what people throw away, not litter.
- **Camels.** We dropped this argument: the research is about plastic bags and rope, not bottles.
- **No festival-wide totals.** About 700,000 people visited last season, but nobody has published how many camped.
- **No kilograms from our bottle counts.** We found no sourced weight for one bottle.
- **No partners.** We have no agreement with Ma Hawa, the municipality, the festival or any shop.

---

## 7. How to re-check a source

1. Open the link and find the exact sentence or table we quote.
2. If the number has changed, update `src/constants.js` (value, source, link and date checked) and this page together.
3. If a page has disappeared, keep the old entry, add "page no longer available on [DATE]", and look for a new source before using the number again.
