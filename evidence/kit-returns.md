# Kit returns: how we record lends

**No results yet.** We publish every row, good or bad, and never fill a row with made-up numbers.

## What we lend

The **Refill Camp kit**: two 18.9 L water jugs (from the water company), a hand pump, steel cups and a carry handle. Each kit has a code like `K-03` and a QR sticker with that code.

A family pays a **deposit of AED 50** when they take a kit. We give it back when the kit comes back. AED 50 is our own choice: enough that people bring the kit back, small enough for any family.

## How we record it (in the app)

Menu → **Kit library** (`#kits`), on the team phone that keeps the kit list.

1. **Add a kit.** The app gives it the next code (K-01, K-02…). Print its sticker ("Print all stickers") and stick it on the kit.
2. **Lend.** Scan the kit's sticker with the phone camera (or tap the kit in the list). Type the **family code**: the family's trip code from the app (like `RC-4F7K`) or a label like `Family 3`. **Never a name or a phone number.** The app refuses anything with 7 or more digits. Tick "Deposit taken" if they paid.
3. **When the lend ends,** scan the sticker again and pick one:
   - **Came back**: the kit is home and works.
   - **Came back broken**: the kit is home, but something needs fixing.
   - **Lost**: the kit did not come back.

   Tick "Deposit given back" if we gave the AED 50 back.
4. A broken kit that we fixed (or a lost kit that turns up) gets **"Fixed or found"**. That puts it back in use, but its lend still counts as broken or lost, because that is what happened.
5. **Copy as a table** gives one row per lend (kit, family code, out date, back date, outcome, deposit). Paste it into `kit-lends.csv` in this folder before each deadline. In the `outcome` column, `out` means the kit is not back yet.

The list is saved only on that phone (in the browser, under `refillcamp.kits`). "Delete all my data" in the menu deletes it too, so **copy the table first**.

## What "X of N came back" means

- **N** = lends that have **ended** (came back, came back broken, or lost).
- **X** = of those, lends where the kit **came back to us**, whole or broken.
- **Kits still out are not in N.** They haven't had the chance to come back yet. Counting them as "not back" would be unfair. Counting them as "back" would be dishonest. The app shows them separately as "out now".
- The app also shows how many came back broken, how many were lost, and how much deposit money we hold for kits that are still out.
- **No percentages.** With a few lends, "3 of 4" is honest, and "75%" sounds like more than it is.
- When nothing has been lent yet, the app says so. It never shows a made-up number.

## Things to know

- **The QR sticker** holds the app's own address plus the kit code, like `https://<our app link>/index.html?kit=K-03#kits`. Scanning it opens the app on that kit, ready to lend or end the lend.
- **Print stickers from the permanent app link**, not from a laptop's `localhost`. A sticker made on `localhost` only works on that laptop.
- **Scan with the phone that keeps the list.** On an iPhone, the camera opens the link in Safari. If the team uses the app from the home screen icon, Safari has a separate, empty list. Then the app says "Kit K-03 is not on this phone". Tap the kit in the Kit library list instead.
- A family that scans a sticker on their own phone just opens Refill Camp. Their phone has no kit list, so nothing about the kit changes.

## Results

**To be filled after the lends.**

- Kits made:
- Lends that ended, and how many came back (X of N):
- Came back broken, lost:
- Still out on the deadline:
- What broke or went missing, and what we changed (our opinion):
