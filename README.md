# Baqi · باقي

Tatweer Hackathon Edition 2, Track 2: Community ("From visitors to opportunity").

**Live:** https://baqi-dhafra.vercel.app (placeholder until deployed)

## The problem
More than 700,000 people visited the Liwa International Festival last season, and tens of thousands visit the Liwa date festivals. They buy dates, honey, oud and sadu from Al Dhafra families, then go home. They keep the seller only through a business card or by hoping to meet them at next year's booth. The families' income arrives in lumps around festivals. Evidence with sources: [docs/evidence-visitors-makers.md](docs/evidence-visitors-makers.md).

## Who gains
- **Al Dhafra family businesses and date farms:** customers who stay with them after the season, on their own WhatsApp, with no commission.
- **Visitors:** a simple way to find the family again and to know when the rutab or the sidr honey is ready.

## How it works
1. A maker makes a free page in two minutes at `/new`: name (English and Arabic), what they sell, town, WhatsApp, one line, a photo, and the months their product is ready.
2. They print the bilingual kiosk card from their board and put it on the stall.
3. A visitor scans it and lands on the maker's page (`/m/<slug>`). One tap **Keep** saves the maker on their phone (`/kept`), with no account. **Order on WhatsApp** opens a pre-written message to the family.
4. If it is out of season, the visitor taps **Tell me when it's in season** and leaves a number with consent.
5. The maker's private board (`/m/<slug>/edit?k=…`) shows scans, keeps, WhatsApp taps and the waiting list. When the season opens they message each person in one tap and mark them as sent.

## What is real and what is not
Every number in the app comes from the database. Nothing is seeded in production.

## Run it
```bash
npm install
npm run dev            # http://localhost:3000, data kept in memory
```
For shared data set `KV_REST_API_URL` and `KV_REST_API_TOKEN` (Upstash Redis; keys are prefixed `bq:`).

Stack: Next.js 16, React 19, Upstash Redis, qrcode. Fonts: Readex Pro and Reem Kufi. Design decisions: [design/REFERENCE_LOCK.md](design/REFERENCE_LOCK.md).

The Milestone 3 prototype stays at the repo root (`index.html`, served by GitHub Pages) and in `legacy/`.
