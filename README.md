# Baqi · باقي

Tatweer Hackathon Edition 2, Track 2: Community ("From visitors to opportunity").

**Live:** https://baqi-dhafra.vercel.app

## Try it in two minutes
1. On a phone, open https://baqi-dhafra.vercel.app/new and make a card for a pretend family (Arabic first; English is one tap away). Keep the private board link it gives you.
2. Open the card's own page (`/m/<slug>`), as a visitor scanning it at the stall would, and tap **Keep this card**. It goes into **My cards** (`/kept`) with a live line and the Kept stamp.
3. If the craft is out of season, tap **Remind me when it's ready** and join the list.
4. Back on the board, tap **It's ready: message N** to see the WhatsApp message each person gets.

The live database is real and starts empty: please delete your test card from its board afterwards, or run it locally (below) to test freely.

## The problem
More than 700,000 people visited the Liwa International Festival last season, and tens of thousands visit the Liwa date festivals. They buy dates, honey, oud and sadu from Al Dhafra families, then go home. They keep the seller only through a business card or by hoping to meet them at next year's booth. The families' income arrives in lumps around festivals. Evidence with sources: [docs/evidence-visitors-makers.md](docs/evidence-visitors-makers.md).

## Who gains
- **Al Dhafra family businesses and date farms:** customers who stay with them after the season, on their own WhatsApp, with no commission.
- **Visitors:** a simple way to find the family again and to know when the rutab or the sidr honey is ready.

## How it works
1. A family makes its card in two minutes at `/new` (Arabic first, English one tap away): name in Arabic or English (one is enough), craft, months, town, WhatsApp, and a recovery PIN. The card builds as they type.
2. They print an A4 sheet of 10 cards (front and back, crop marks) from their board at `/m/<slug>/print` and hand them out at the stall.
3. A visitor scans the card and lands on the same card on screen (`/m/<slug>`). One tap **Keep this card** puts it in their wallet (`/kept`), with no account; the card is saved on the phone and works offline. Each kept card carries a stamp ("Kept · Liwa · 14 Dec") and one live line: *In season now · order on WhatsApp*, *Back in February* or *You're on the list · 4th*. **Order on WhatsApp** opens a pre-written message to the family, **Send to a friend** passes the card on, and **Save to my contacts** adds the family's number so their broadcast reaches the visitor.
4. Out of season, the visitor taps **Remind me when it's ready** (in season: *Remind me next season*; all-year makers: *Tell me about the next batch*) and leaves a number with consent. One number holds one place per family; joining again from another phone keeps the same place.
5. The maker's private board (`/m/<slug>/edit?k=…`) shows scans, keeps, WhatsApp taps and the waiting list. When the season opens they tap **It's ready: message N** and send one bilingual WhatsApp message to each person, in the order they joined, which marks them as sent (a *Season soon* note can go out a week before). After a send the list header reads "4 on your list · 3 waiting, 1 sent", and an orders counter appears ("orders through Baqi this season", seen only by the family). The list can also be saved as a contacts file (.vcf) for a WhatsApp Business broadcast.

## Impact estimate (an estimate, not a result)
No family has used Baqi yet, so this is arithmetic on the pilot targets plus one assumption: 20 families × 15 kept cards = 300 visitors a family can reach again. If 1 in 5 of them orders when the "ready" message comes (assumed, not measured), that is 300 × 1/5 = 60 repeat orders in the first season round, about 3 per family, on the family's own WhatsApp with no commission. Each family's real count is set against a baseline taken before any card is handed out (past buyers who reached it again last season). Workings and the 1-in-10 and 1-in-3 cases: [docs/pilot.md](docs/pilot.md#impact-estimate-an-estimate-not-a-result).

## Pilot plan
Families at the Tatweer kiosk exhibition in Mezaira'a (25–27 December; the 30 kiosk families come from across the UAE), then the Liwa date festival stalls next summer, with targets for cards made and kept: [docs/pilot.md](docs/pilot.md).

## What is real and what is not
Every number in the app comes from the database. Nothing is seeded in production. The landing page illustrates the idea with five made-up families (the stall scene, the phone and the board picture, from `src/lib/examples.ts`); they are illustrations with no label on the page, never stored or counted, and no number on the page comes from them. *Coming back* swaps them for real families as soon as any exist, and the one number (cards kept) is read live from `/api/stats`, with an honest empty state when it is zero.

## Run it
```bash
npm install
# Local dev with the in-memory store. .env.local holds the production Redis keys and Next loads it
# itself, so `env -u` is NOT enough: set the variables to EMPTY strings, then check /api/stats says "memory".
KV_REST_API_URL= KV_REST_API_TOKEN= UPSTASH_REDIS_REST_URL= UPSTASH_REDIS_REST_TOKEN= npx next dev -p 4741
```
For shared data set `KV_REST_API_URL` and `KV_REST_API_TOKEN` (Upstash Redis; keys are prefixed `bq:`).

Stack: Next.js 16, React 19, Upstash Redis, qrcode. Design: [design/PHILOSOPHY.md](design/PHILOSOPHY.md) (binding), [design/BRAND.md](design/BRAND.md) (developer summary) and the full brand book [design/brand-book.html](design/brand-book.html). Fonts: Fraunces, Markazi Text, Instrument Sans, IBM Plex Sans Arabic, Archivo and Noto Sans Arabic (all OFL, via next/font). Arabic copy awaiting a fluent reader: [docs/arabic-review.md](docs/arabic-review.md).

The Milestone 3 prototype stays at the repo root (`index.html`, served by GitHub Pages) and in `legacy/`.
