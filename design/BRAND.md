# Baqi brand: developer summary

This is the short version of the brand book for people who build Baqi. The full book, with 15 chapters, live contrast tables and specimens, is [design/brand-book.html](brand-book.html) (v1.0, 16 Dec 2026). The binding philosophy is [design/PHILOSOPHY.md](PHILOSOPHY.md). The tokens live in `src/app/globals.css`, the card in `src/components/FamilyCard.tsx`, and the materials in `src/lib/brand.ts`.

This file replaces `design/REFERENCE_LOCK.md` for Baqi. That older file still describes the Readex/sadu look and Moreeb.

## The seven rules (chapter 0)
1. **Colour is a material.** Every token names its material. Status uses only the four signal tokens, never an item colour.
2. **The family's name, not ours.** On a card, the family's name is at least twice the height of our mark. "Baqi" never appears on a card front.
3. **Speak only when the season speaks.** Every message names its trigger. Visitors get at most two message types. A public screen shows at most one number.
4. **One nuqta.** Spacing, radius and type steps are multiples of 4 px. Every pattern either carries data or is the family's own material.
5. **Two scripts.** Arabic is one optical step larger (×1.125 at text sizes, ×1.2 at display sizes), with a line height of about 1.7. It is never letter-spaced, set in italics or set in capitals.
6. **Leave it as you found it.** Kept cards and the WhatsApp order work offline. No account. Nobody sees a name they do not need.
7. **The humblest moment.** Visitor targets are at least 44 px, with AA contrast, and the printed card must read in greyscale.

## Grounds: two themes
**Sabkha is the default light theme, used by day. Mud brick is the dark theme, used after sundown.**

The app picks the ground from the real sunrise and sunset at Liwa (23.12 N, 53.77 E, UTC+4), using NOAA's short solar formula in `src/lib/ground.ts`. There is no API and no library. The system dark-mode setting is ignored. One compact button cycles **Auto (follows the sun) → Day → Sundown → Auto**; a fixed choice is stored in `bq-ground`, Auto removes it. The browser's `theme-color` follows the ground. To fix a default for everyone, change `DEFAULT_GROUND` in `src/lib/ground.ts`, which is the one place it is set.

The date-brown Khalas ground (#21140c) is no longer an app theme. It stays in the brand book as a print and reserve colour.

| Token | Sabkha (day) | Mud brick (sundown) | Role | Material |
|---|---|---|---|---|
| `--g` | #e8e5de | #b8926a | page ground | Sabkha: the salt crust of Sabkha Matti. Mud brick: Liwa fort mud brick, lamplit |
| `--g2` | #dcd8cf | #c6a37c | panels | Sabkha: salt crust in shade. Mud brick: the lamplit face of the wall |
| `--g3` | #f1eee8 | #d0b08a | trays, inputs | Sabkha: fresh salt. Mud brick: fresh mud plaster |
| `--mat` | strokes #dfdbd2 | strokes #ad8761 | palm-mat texture | khoos palm mat laid on the ground |
| `--line` | ink at 16% | ink at 22% | decorative rules only | a dibs wash |
| `--edge` | #7d6b5a | #4e3522 | 3:1 control edges | Sabkha: a wet salt edge. Mud brick: a palm beam in the wall |
| `--tx` | #26170e | #26170e | text | dibs (date syrup) |
| `--tx-2` | #3d2e22 | #26170e | long reading text | thinned dibs |
| `--tx-mu` | #5e4d3e | #3d2a1c | quiet text | dibs thinned with water |
| `--accent-tx` | #8a3f1c | #26170e | accent text | Sabkha: dallah copper in shade. Mud brick: ink only |
| `--btn` / `--btn-tx` | ink / paper | ink / paper | primary buttons | dibs on card stock |
| `--err-tx` | #a3291f | #5a1410 | error text | madder |
| signals | #1d6b5f · #55606b · #2d5a88 · #c0392b | #0f4a40 · #333c45 · #1c3d63 · #7a1a12 | status chips, with white text | Sabkha: palm after rain, crust in shade, the Gulf, madder. Mud brick: the same, deepened |

Rules:
- **Straw (#e7d09d) and copper (#a9562b) are never text on either ground.** Copper text is allowed on paper only (4.69:1).
- **The family card colours never change between themes.** Cards are objects; only the ground changes.
- **On mud brick, every card has a 1 px ink keyline at 25% and a deeper shadow,** and the khoos plait edge sits below. The honey card measures only 1.06:1 against mud brick, so it relies on these. Paper panels (the board) carry a visible edge and shadow on both grounds.

### Contrast, measured (WCAG 2.2; AA is 4.5 for text and 3.0 for UI)
| Pair | Sabkha | Mud brick |
|---|---|---|
| Ink text on ground | 13.78 | 6.07 |
| Quiet text on ground | 6.40 | 4.76 |
| Quiet text on panel (`--g2`) | 5.66 | 5.78 |
| Quiet text on input (`--g3`) | 6.96 | 6.63 |
| Accent text on ground | 5.94 (copper, dark) | 6.07 (ink) |
| Error text on ground | 5.77 | 4.77 |
| Control edge on ground / input (UI) | 4.05 / 4.40 | 3.96 / 5.53 |
| Paper text on ink button | 15.69 | 15.69 |
| White on signal chips | 5.44 to 7.17 | 10.13 to 11.21 |
| Signal chip against the ground (UI) | 5.03 to 5.10 | 3.55 to 3.93 |
| Straw on ground (never used as text) | n/a | 1.89 |
| Copper on ground (never used as text) | 4.12 | 1.82 |
| Honey card against the ground | n/a | 1.06 (keyline + shadow + plait) |

### Fixed materials (the same on both grounds)
| Token | Hex | Material |
|---|---|---|
| straw | #e7d09d | khoos, dried palm leaf |
| straw, old | #c9a865 | older khoos at the edge of the mat |
| ink | #26170e | dibs, date syrup |
| ink, quiet | #6b5644 | dibs, thinned (on paper) |
| paper | #f8f3ea | uncoated card stock (the board, card backs) |
| rule | #e3d8c6 | a fold in the card |
| copper | #a9562b | the copper of the dallah: rules and figures; text on paper only |
| plait dye | #7a2b1f | the dyed strand in Liwa khoos |

### Family materials: one per craft (`src/lib/brand.ts`)
| Craft (kind) | Card | Name text | Texture | Material |
|---|---|---|---|---|
| honey | #d58f27 | #26170e (6.43) | honeycomb lines | sidr honey held to daylight |
| dates | #4a2414 | #f3e2c4 (10.61) | palm frond lines | Khalas date flesh |
| sadu | #eee4d2 | #231812 (13.76) | sadu band | undyed wool, madder red, goat-hair black |
| perfume | #16110e | #dcbb72 (10.17) | gold frame and smoke | oud smoke and the gold of the oil |
| food | #9e432a | #fff3e6 (5.84) | sesame | luqaimat glazed with date syrup |
| other | #5c4a3a | #f6ecdc (7.19) | none | palm trunk: the plain card for a new craft |

To add a craft, follow chapter 3 of the book: photograph the material in daylight, take its mid-tone, adjust only the lightness until the name passes 4.5:1, and add a row here with the material named.

## Type (decision A, chapter 4), loaded with `next/font`
| Role | Latin | Arabic |
|---|---|---|
| Display | Fraunces 600 (opsz) | Markazi Text 600 |
| Text | Instrument Sans 400/600/700 | IBM Plex Sans Arabic 400/600/700 |
| Card names | Archivo, width 72%, 750 | Noto Sans Arabic, width 75%, 700, the **same size** as the English |

- **Scale:** 12/16 · 14/20 · 16/24 · 20/28, then display at 24/32 · 32/40 · 40/48 · 52/56. Arabic is 14/24 · 16/28 · 18/32 · 22/36 and 28/40 · 38/48 · 48/60 · 62/72. Use the classes `.t12 .t14 .t16 .t20 .d24 .d32 .d40 .d52`; `:lang(ar)` resizes them.
- **Numbers:** Western digits (0–9) for all data in both languages. Phone numbers are always LTR and isolated (`<bdi class="ph">`).
- Functional text is never below 11 px.

## Wordmark and icon (chapter 2)
- The main lockup is **Baqi · باقي**: Fraunces, a middle dot, then Markazi one step larger, on one baseline (`<Wordmark/>`). It never mirrors.
- Clear space is 4 nuqta. The minimum size is 88 px side by side, or 40 px for the Arabic only.
- The **two-card icon** is only the favicon and app icon (`src/app/icon.svg`, `apple-icon.png`), at 16 to 48 px. It never sits beside the wordmark and never goes on a card.

## The family card (chapter 6): `FamilyCard`
- 85.6 × 54 mm, drawn at 350 × 221 px and scaled. It never mirrors: the English name is on the left and the Arabic on the right, in both languages.
- **Front:** both names (24 px; 20 or 16 px for long names, always equal in both scripts), the season line in both scripts, the family's own line, the town, an 18 mm QR, and the **khoos plait edge**. The plait is 3 n tall along the bottom only, with strands 1 n wide on a 2 n column and one strand in four dyed #7a2b1f.
- **Back (screen):** the season ring, then the name, town, season and craft, then *Order on WhatsApp* and *Remind me* / *On the list*.
- **Back (print):** the ring with its months, both names, the WhatsApp number, a scan hint, and "baqi · باقي" small at the end.
- **Season ring:** 12 segments clockwise from January at the top, never mirrored. Filled segments are the family's months in their material colour, and a dot marks this month.
  - Filled months keep **3:1 against both the track and the ground** on every surface. `ringFill()` in `src/lib/brand.ts` deepens the material with ink only as far as that needs, and every filled segment has a 1 px ink edge.
  - Tracks: card back #e6dccb (a fold of card), Sabkha #d1ccc5 (salt in shade), mud brick #dbc7b0 (fresh lime plaster). Each has a faint ink edge so it reads on the ground.

| Surface | Craft | Filled | vs ground | vs track |
|---|---|---|---|---|
| paper | honey | #a96b19 | 4.09 | 3.22 |
| paper | dates | #5a2c16 | 10.88 | 8.56 |
| paper | sadu | #9e2a22 | 7.00 | 5.51 |
| paper | perfume | #8a6a2a | 4.71 | 3.70 |
| paper | food | #9e432a | 5.97 | 4.70 |
| paper | other | #5c4a3a | 7.87 | 6.20 |
| paper | track #e6dccb vs ground | | 1.27 | ink edge vs track 12.77, vs ground 16.22 |
| sabkha | honey | #9b6118 | 4.06 | 3.20 |
| sabkha | dates | #5a2c16 | 9.24 | 7.28 |
| sabkha | sadu | #9e2a22 | 5.94 | 4.68 |
| sabkha | perfume | #8a6a2a | 4.00 | 3.15 |
| sabkha | food | #9e432a | 5.07 | 4.00 |
| sabkha | other | #5c4a3a | 6.69 | 5.27 |
| sabkha | track #d1ccc5 vs ground | | 1.27 | ink edge vs track 10.86, vs ground 13.78 |
| mudbrick | honey | #684113 | 3.13 | 5.44 |
| mudbrick | dates | #5a2c16 | 4.07 | 7.09 |
| mudbrick | sadu | #8c271f | 3.03 | 5.28 |
| mudbrick | perfume | #5d451d | 3.15 | 5.49 |
| mudbrick | food | #7a3622 | 3.09 | 5.39 |
| mudbrick | other | #594738 | 3.09 | 5.37 |
| mudbrick | track #dbc7b0 vs ground | | 1.74 | ink edge vs track 10.57, vs ground 6.07 |
- **Motion** (`src/lib/motion.ts`, `src/lib/spring.ts`, `src/components/useTilt.ts`; spec in `docs/research-wallet-cards.md` §6.4). Springs run as CSS `linear()` easings through the Web Animations API, on transform and opacity only.

| Motion | Spring or curve | Reduced motion |
|---|---|---|
| Press any card (M1) | scale 0.98, 100 ms in, 150 ms release | none |
| Card rises to the front (M2) | 0.5 s, bounce 0.15; above the deck while it moves | 200 ms fade |
| Rest of the deck settles (M3) | 0.45 s, bounce 0, 20 ms stagger | end state |
| Flip (M4) | rotateY, perspective 1100 px, 0.6 s, bounce 0.12; the ring's months then draw in clockwise (400 ms, 24 ms apart, from 480 ms) | back fades in over 200 ms; ring already drawn |
| Keep (M5) | the same card flies on an arc into the tray, 0.55 s, bounce 0.1; the mini card and the plait strand arrive at 70% of the run; a new card is the wallet's front card | no flight; the "Kept" chip fades in |
| Remove / Undo (M8) | drops 24 px and fades, 220 ms `cubic-bezier(.32,.72,0,1)`; the gap closes at 0.35 s, bounce 0; Undo returns the card the same way | opacity only |
| Tilt and sheen (M9) | open or front card only; ±6°, spring stiffness 150 / damping 20; one warm radial light that moves more than the card; phones only after "Let the card catch the light", HTTPS, calibrated, α 0.15 | off |
| Season change (M10) | chip and ring colours crossfade, 200 ms ease | same |
| Kept stamp (M11) | "Kept · town · month year" in both scripts, struck in the card's own ink in place of the town line; scale 1.35 → 1 on a spring (0.35 s, bounce 0.2) once, before the card leaves for the tray (M12); static afterwards | 200 ms fade |
| Keep plait (M12) | on Keep: two khoos strands in the family's own leaf colours (`CRAFTS[kind].plait`) draw round the card's edge, 760 ms `cubic-bezier(.77,0,.175,1)`, the second 90 ms behind, settling into a 9/6 plait; the stamp (M11) strikes at 850 ms; the card flies (M5) at 1.15 s. About 1.7 s, once per keep | the plait fades in, the stamp fades in, no flight |
| Paper to phone (M13) | first open of a card from its printed QR (`?src=qr`, once per card per phone, `bq-paper-<slug>`): the card starts as the printed card tilted on the stall (rotateX 35°, rotateZ −6°, cream card stock), lifts and flattens in 650 ms on the drawer curve `cubic-bezier(.32,.72,0,1)` while the paper fades into the card's colours; then Keep and the actions fade up | the paper cross-fades into the card in place, 200 ms |

  The wallet keeps the concept's peek (104 px plus a chip strip) and our layered shadows. We do not use Apple's 24% peek or near-zero shadow.
- **Print:** an A4 sheet of 10, at `/m/[slug]/print`, with crop marks and the back columns swapped for long-edge duplex. It must read in greyscale.

## Icons (chapter 9)
24 px grid, 1.5 px stroke, round joins, no fills. An icon always sits next to a word. Only Back and Next mirror in Arabic. The order button uses a plain chat bubble, never WhatsApp's logo.

## Voice and messages (chapter 10)
- Use plain words: keep, card, list, ready, season, family. Never use: deals, exclusive, don't miss out, we miss you, or exclamation marks.
- WhatsApp formatting is `*bold*` and `_italic_` only. Every message opens with the family's name and ends by naming its trigger.
- Visitors get the two message types the book allows: *It's ready* (`readyTpl`, which marks the person as sent) and *Season soon* (`soonTpl`, sent about a week before, which marks nobody). The board-link message goes to the family only.
- Arabic sign-off is still open: see [docs/arabic-review.md](../docs/arabic-review.md).
