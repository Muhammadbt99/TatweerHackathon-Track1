# Testing: who tried it, what they said, what we changed

[← Back to the README](../README.md)

## 5 testers

5 testers outside our team tried the app and gave feedback:

- 1 went camping recently
- 1 camped in Al Dhafra last year
- 1 is planning a camping trip to Al Dhafra
- 2 camped in Dubai, not Al Dhafra

**Interview videos** (each tester using the app on a video call, names hidden): **[Google Drive folder](https://drive.google.com/drive/folders/1CtzPigMvbtiNAAsLZG55ET9Zba_oEufj?usp=sharing)**

### What each tester did

All 5 tests were on video calls on 13 December 2026, using the live app. This table comes from the recordings.

| Tester | Recording | Planned a trip | Counted at camp | Finished the trip and saw the result | Where they got stuck |
|---|---|---|---|---|---|
| 1 | 27 min, laptop then phone, also in Arabic | Yes | Yes, with help | Yes | On a laptop, did not see that the jug and bottle are buttons, and we had to say so. On a phone it "makes a lot more sense". Choosing a date with a mouse, and finding the way back from the sources page |
| 2 | 9 min | Yes | Yes | Yes, and made the picture to share | Could not find how to take back a wrong tap |
| 3 | 9 min | Yes | Yes | Yes | Too many numbers on screen |
| 4 | 8 min | Yes | Yes | Yes, and made the picture to share | Asked how to go back from the numbers page; said it may look complicated to a new user |
| 5 | 6 min | Yes | Yes | Yes | Found the Plan tab crowded |

**How we tested:** someone from our team was on each call and explained things.

### What each tester said

(short notes from the video transcripts, in their words where quoted)

| Tester | What they liked | What they asked for |
|---|---|---|
| 1 | The art, and that the page turns right to left in Arabic. "Really nice, very cool." "I would use it." | Sound effects ("feels very bland" without them), a clear "this is my first time" choice, taps that look more like buttons on a laptop, a back button on the sources page. Thought saving AED 4 is small for one trip (that was a small made-up trip; our family of 5 saves about AED 36). |
| 2 | The lists: "I like having some lists to tell me, hey, did you do this?" The money saved and how well the trip went. The picture to share. "It's very interactive, so it's more encouraging." | A way to undo a wrong tap, your own items on the checklist, maybe a leaderboard. Would use it on a phone, not a laptop. |
| 3 | "I really like the animations." "It's really user friendly." The packing list and its print option. "Okay, I loved it." | Move the numbers and sources out of the way into their own corner ("I'm not a big numbers person"). Add your own items to the checklist. |
| 4 | The choice for a first ever trip, night counting (a bigger night view, taken out in 2.16.0), the printable list, the picture to share: "this is actually really good." "I would use it personally." | Make it look simpler for new users, and bigger on a laptop screen. |
| 5 | "This is a good thing for people like me who haven't camped." "The design is very nice, it's very immersive." The animals in the back show the damage. | A simpler Plan tab with the sources moved lower down, and a friendly competition with other families. |

**Our choice:** no leaderboard, because we keep everything on the phone with no accounts. The undo button tester 2 looked for is on each counter.

### What we changed

| What we saw | What we changed | Version |
|---|---|---|
| Forms asked again for things the app already knew (who came, how many days, the last trip) | Finishing a trip no longer asks who came or for how many days, and a new trip fills in the last trip from the phone | 2.9.0, 2.12.0 |
| Picking the first day of the trip was fiddly (tester 1) | 7 big day buttons plus "Other date", and the weather forecast loads by itself | 2.7.3, 2.16.0 |
| Wanted a "this is my first time" choice (tester 1) | A first camping trip needs no last trip: the questions are skipped | 2.9.0, 2.16.0 |
| Wanted their own items on the checklist (testers 2 and 3) | "Add your own" on the packing list, kept for every trip | 2.14.0 |
| Too many numbers and sources on the Plan tab (testers 3 and 5) | Every number and source moved to one "How we worked it out" page, with a Back button | 2.13.0, 2.15.1 |
| "Feels very bland" without sound (tester 1) | Sounds for taps, ticks, pouring, the photo and the result, with an off switch | 2.9.0, 2.21.0 |
| The rubbish report was too long | It is much shorter and opens WhatsApp directly | 2.16.0 |

## Feedback from an outdoor company

On 19 December 2026 we sent the demo to a UAE company that runs outdoor trips and asked what they would change. They liked it and called it a good start. Their advice, in short:

| They said | In the app |
|---|---|
| Bottles are only one part of what people leave at camps. Everything has to go home | The finish screen counts all the rubbish by type, and the leaving checklist covers every bag, food waste and the fire |
| Tell people how many rubbish bags they need | Before the trip, the packing list works it out: one for each day, plus one spare. Before leaving, the app checks how many of them are in the car |
| Show what else can be reused or recycled | The packing list has steel cups and refillable jugs. A fuller reuse and recycling guide is our next idea, thanks to them |

This is one company's advice, not a partnership.

## Two gatherings

Held on Thursday 10 and Sunday 13 December 2026. Someone we know counted the small bottles at both. These are exact counts, not guesses.

| | With the app and jugs | Without the app (3 families) |
|---|---|---|
| **People** | About 12 | About 12 |
| **Small water bottles** | **4** (about 0.3 each) | **19** (about 1.6 each) |
| **Rubbish left** | Very little: only disposable spoons, forks and some disposable cups | A lot: charcoal thrown around, plates and water bottles everywhere, and 1 broken chair left behind |
| **What they said** | The app reminded them to pick everything up and showed what they still had to do | |

**Early evidence: about 78% fewer small bottles per person at the gathering with the app and jugs.** Our goal is at least 50%. We also used what was left at the gathering with the app to fix gaps in the app. The rest, about the rubbish left, is what people saw and told us. We asked the families for photos and they chose not to share any, so we publish only the numbers.

**Why we count real bottles:** Published evidence is weak: a river refill station saw 24% fewer bottles but it was "not statistically significant", and Dubai Can's "30 million bottles" is litres divided by half a litre, not a count.

## A trekking company's feedback

A UAE trekking company that runs trips in Liwa looked at the app and answered us on WhatsApp on 19 December 2026. It liked the idea, and said campers should take all of their rubbish home, not only bottles. [Its message, and what the app does about it](../JUDGES.md#what-a-trekking-company-told-us).

## Survey

50 people, with every question and total: [survey.md](survey.md).

## What we keep private

The rubbish-count sheets, the gathering notes and our outreach drafts hold names, phone numbers or places of real families, so they are kept off GitHub. Earlier versions (like the `prereg-2026-12-10` tag) had these folders while they were still empty templates. Judges can ask the team to see them.
