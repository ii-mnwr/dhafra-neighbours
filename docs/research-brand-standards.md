# Brand standards research for Baqi · باقي

Collected 16 Dec 2026, to feed the Baqi brand book. Every claim carries a source and a confidence tag:
**CONFIRMED** (read in the source itself or measured), **OBSERVED** (seen in a search snippet, summary or secondary write-up, not the full source), **INFERRED** (our reasoning; not stated by a source).

Scope: what a professional brand book contains, how Gulf and Arab brands handle two scripts, free Arabic+Latin type, how craft brands show makers, and the accessibility floor. The current Baqi look (date-brown surface, khoos straw and copper, craft-made cards with a palm-leaf plait edge, Fraunces / Instrument Sans / condensed Archivo, Noto Kufi Arabic / IBM Plex Sans Arabic) is treated as fixed; this file is about how to write it down and where it is weak.

---

## 1. What a standard brand book contains

### 1.1 Model brand books that are actually public

| Brand | What is public | URL | What to copy | Confidence |
|---|---|---|---|---|
| Mailchimp | Content Style Guide: Voice and Tone, Writing about People, Accessibility, Translation, Word list. Splits a fixed **voice** from a **tone** that changes with the reader's emotional state. CC BY-NC 4.0. | https://styleguide.mailchimp.com/voice-and-tone/ | The voice/tone split and "write for the reader's state" (a visitor at a stall vs a returning customer in March). Also its "Writing for Translation" chapter. | CONFIRMED (page read) |
| Toast | Public brand site: pillars, logo, colour (Toast Orange), typography (Effra), photography, iconography, scene and mosaic illustrations, voice and tone ("warm, bold, and helpful"). Photo rule: do not tint photographs into the brand palette. | https://brand.toasttab.com , https://brand.toasttab.com/brand-elements/photography , https://brand.toasttab.com/toast-voice-tone | Closest model in kind: a platform serving small food businesses, warm voice, separate photography page with "don't" rules. | OBSERVED (site blocks automated fetch; structure from search index) |
| Monzo | Public Tone of Voice / writing principles. | https://monzo.com/tone-of-voice/ | Plain-words writing rules with before/after examples. | OBSERVED |
| NYU Abu Dhabi | Full PDF brand guidelines, bilingual: logo and lockups, clear space and minimum size, colour, Arabesque pattern, typography with separate **print** and **online** Arabic fonts, a **free fallback** Arabic font for staff, art direction, photography, video, Instagram, merchandise, design review process. Misuse rules include "DO NOT remove the Arabic text" and "DO NOT distort or remove the Arabic text, or redraw the logo". | https://nyuad.nyu.edu/content/dam/nyuad/news/documents/nyuad-brand-guidelines.pdf | Best compact model for a bilingual UAE identity: one book, both scripts, print vs screen fonts named, a free fallback for non-designers (Baqi's families will be the "non-designers"). | CONFIRMED (PDF read) |
| Government of Abu Dhabi | Brand guidelines 2024 (EN) with sections incl. "Primary Typeface English" (p.29), "Primary Typeface Arabic" (p.30), "Logo Placement and Sizing Bi-Lingual", ink stamps, verbal language. | https://www.abudhabi.gov.ae/-/media/sites/adgov/brand-pdf/adg-guidelines-2024-final-en-updated.ashx , hub: https://abudhabi.gov.ae/en/brand-resources | Local reference for bilingual lockup placement and for treating "verbal language" as part of the brand. | OBSERVED (TOC from search index; the 10 MB PDF did not finish downloading) |
| Dubai Design System (Digital Dubai) | Public web design system. One bilingual family (Dubai Font) for Arabic and English; Minor Third (1.2) scale; 4 px baseline; body 16 px desktop/mobile, 18 px large desktop; body "never reduced below 14px"; lines ≤ 80 characters; restates WCAG 4.5:1 / 3:1 and 1.4.12 text spacing. | https://designsystem.dubai.ae/foundations/typography | The numeric type-scale table format; a regional precedent for one family covering both scripts. | CONFIRMED (page read) |
| Careem (Further, 2023) | Rebrand: "a bespoke English and Arabic typeface", bolder logo, upturned "e"s, tone "bold and confident, but also humble and grounded". Brand site exists at brand.careem.com but content is not publicly readable. | https://further.group/work/careem , https://brand.careem.com | Concept embedded into both scripts at once, not Arabic added later. | CONFIRMED (agency page read); brand site NOT REACHED |
| Louvre Abu Dhabi (Apeloig; type by Kristyan Sarkis, Latin by Peter Bilak, TPTQ) | Custom bilingual typeface for identity, signage and museography; the Arabic was deliberately given its own personality rather than being a copy of the Latin. | https://www.designboom.com/design/louvre-abu-dhabi-logo-by-studio-philippe-apeloig-01-24-2014/ , https://tptq-arabic.com/blog/a_custom_typeface_for_the_louvre_abu_dhabi | Pairing by shared spirit, not shape cloning; Arabic is not a translation layer. | OBSERVED |

Not found as published guidelines: Airbnb, Uber (brand.uber.com is JS-only, not read), Wise (wise.design reported as removed from public access), Spotify (only partner/developer logo rules: https://developer.spotify.com/documentation/design), Expo 2020 Dubai (only a 2017 participant logo guide surfaced, no type rules), Talabat, noon, Etsy, Faire. Third-party "brand guidelines" pages (madegooddesigns.com, deck galleries, "DESIGN.md inspired by …") are fan reconstructions; do not treat as sources.

### 1.2 Standard chapter set (synthesis)
Across NYUAD, Toast, Mailchimp, Dubai DS and the ADG TOC the recurring chapters are (CONFIRMED as present in at least one of these; the ordering is INFERRED):

1. Purpose and positioning (why, for whom, promise; Toast "pillars")
2. Logo: construction, lockups, clear space, minimum size, colourways, misuse (NYUAD "CLEAR SPACE AND MINIMUM SIZE", "INCORRECT" pages)
3. Colour: roles, ratios, screen values (hex/RGB), print values (CMYK; Pantone where spot ink is used), accessible pairs
4. Typography: families per script, hierarchy and scale, print vs screen, free fallbacks
5. Voice and tone, per language
6. Photography / art direction, with do/don't
7. Iconography
8. Pattern / texture (NYUAD "Arabesque pattern")
9. Layout and grid
10. Motion (newer books; Dubai DS lists it under foundations)
11. Applications (merchandise, Instagram, signage, stationery)
12. Governance: who approves, how to request files (NYUAD "Design reviews", "How to request")

---

## 2. Bilingual Arabic–Latin standards

### 2.1 Pairing rules
- **Khatt Foundation "Typographic Matchmaking" brief** (Huda Smitshuijzen AbiFarès): the Arabic and its Latin partner should "have the same visual size at the same point size"; share "the same 'look and feel' … stem weight, color, letter contrast and stroke endings"; two weights minimum (regular for text, bold for headings), and "excluding Italics which are not a common convention in Arabic typesetting". https://www.khtt.net/en/page/1714/the-design-brief — CONFIRMED (page read).
- **x-height is not the matching key.** In the Fedra Arabic project the Arabic kept the Latin baseline, ascender and descender, but defined two middle heights that differ from the Latin x-height; what transferred was the character of the curves. https://khtt.net/en/id/1714 — OBSERVED. No source gives a numeric Arabic/Latin x-height ratio. Practical rule (INFERRED): match by eye at the size you use, adjusting the Arabic `font-size` (or CSS `size-adjust` in `@font-face`) so the Arabic tooth/bowl height sits visually level with the Latin x-height, and check texture (grey value) in a mixed line.
- **Louvre Abu Dhabi** gave the Arabic its own personality; matching spirit, not shapes. OBSERVED (sources above).
- **Do not track Arabic.** Letters join, so Latin-style letter-spacing breaks the script; W3C issues ask that tracking not break cursive scripts, and Readex Pro's designers note Arabic spacing needed "much more manual attention" than Latin. https://www.w3.org/International/track/issues/354 , https://material.io/blog/readex-pro-legibility-arabic-type-design — OBSERVED. Consequence for Baqi: any `letter-spacing` on Latin caps/condensed names must be reset to 0 for `:lang(ar)`.
- **No italic, no all-caps in Arabic.** Emphasis by weight or colour. (Khatt brief, CONFIRMED for italics; caps is inherent to the script.)

### 2.2 RTL mirroring
- Material: an RTL layout is the mirror of the LTR one across layout, text and graphics; back/forward arrows flip; objects that look the same everywhere (keyboards, headsets) do not. https://m2.material.io/go/design-bidirectionality , https://m1.material.io/usability/bidirectionality.html — OBSERVED.
- Clocks / time icons do not mirror (Adobe Spectrum). https://spectrum.adobe.com/page/bi-directionality — OBSERVED.
- Systems disagree on checkmarks and media controls (Spectrum: don't mirror checkmarks; Wikimedia Codex: mirror checks and media). https://doc.wikimedia.org/codex/main/style-guide/bidirectionality.html — OBSERVED. Baqi decision needed; recommend Spectrum/Microsoft (do not mirror check or play) (INFERRED).
- Microsoft: media fast-forward/rewind keep orientation. https://learn.microsoft.com/en-us/globalization/input/mirroring — OBSERVED.
- For Baqi specifically (INFERRED): the plait edge and the craft texture should NOT mirror (a physical object); the "next" chevron and progress direction SHOULD; the WhatsApp glyph never mirrors (brand mark).

### 2.3 Numerals
- W3C ALREQ: digit usage differs by region; Western digits predominate in the Maghreb, Arabic-Indic digits are used in most of the Middle East "sometimes along with" Western ones. https://www.w3.org/TR/alreq/ — CONFIRMED (read: "the numeral digits used in the two regions and their formatting are vastly different").
- UAE uses both. https://en.wikipedia.org/wiki/Eastern_Arabic_numerals — OBSERVED. No official UAE Arabic-content rule found (NOT REACHED: Arabic edition of the government.ae style guide; English edition: https://government.ae/-/media/Documents-2022/English-Style-Guide-November-2022.pdf).
- Recommendation (INFERRED): Western digits (0–9) in both languages for prices, phone numbers, dates and quantities, because UAE phone numbers, prices on stall boards and WhatsApp numbers are written that way and digits must be copyable into WhatsApp. Arabic-Indic digits only as a decorative choice on print (e.g., a season year), never for data. Write it down in the book as a rule, with `font-variant-numeric: lining-nums tabular-nums` for prices.

### 2.4 Bilingual logo lockups
- No universal rule for which language leads. Patterns found: mark top-right on Arabic/bilingual and top-left on English applications; side-by-side as primary bilingual lockup with stacked as alternate (Ras Al Khaimah); Aramex: one adapted (not translated) Arabic logotype that is the only permitted Arabic version. https://raktda.com/wp-content/uploads/2022/11/RAK-Brand-Guidelines_Abridged-Compressed-1.pdf.zip , https://www.aramex.com/content/uploads/109/200/37045/ARMX_GL_logos.pdf — OBSERVED.
- NYUAD forbids dropping the Arabic from the logo. CONFIRMED (PDF).
- For Baqi (INFERRED): "Baqi · باقي" already reads as a pair. Define three lockups: (a) horizontal bilingual, Arabic on the right, Latin on the left, separated by the middle dot, optically centred on a shared baseline; (b) stacked, Arabic over Latin; (c) Arabic-only for Arabic-only surfaces. Never English-only on Emirati-facing print. Arabic wordmark should be drawn, not typed, so the ي tail and the dot rhythm are fixed.

### 2.5 Free (OFL) Arabic + Latin families
All verified against Google Fonts metadata (https://fonts.google.com/metadata/fonts) for weights, axes, designers and that the family ships both Arabic and Latin — CONFIRMED. Strength/weakness judgements are INFERRED unless noted.

| Family | Style | Weights / axes | Designers | Body | Display | Honest note |
|---|---|---|---|---|---|---|
| IBM Plex Sans Arabic | Sans (neo-Kufi/Naskh hybrid) | 100–700 static | Abbink, Bold Monday, Apelian, Morcos | Strong | OK | Very legible, neutral, "corporate" if used alone. Current Baqi body face: keep. |
| Noto Sans Arabic | Naskh-based sans | 100–900, **wdth 62.5–100** | Google | Strong | Good | Only free Arabic with a real **width axis**: pairs with condensed Archivo (wdth 62–125) for card names. |
| Noto Kufi Arabic | Geometric Kufi | 100–900 | Google | Weak at small sizes | Strong on signage | Square and rigid; the "look and feel" gap vs soft, wonky Fraunces is large. Good for stall signs and numbers. |
| Noto Naskh Arabic | Naskh | 400–700 | Google | Very strong for reading | Modest | Traditional book feel; safe long-form Arabic. |
| Markazi Text | Naskh text serif | 400–700 wght | Izadpanah, Runge, Fiona Ross | Strong | Strong | Warm, calligraphic contrast; best free Arabic match for Fraunces's soft serif "colour". |
| Amiri | Classical Naskh (Bulaq) | 400/700 + italic | Khaled Hosny | Good for literary text | Strong for quotes | Elegant but formal; tall vertical metrics need line-height care in UI. |
| Readex Pro | Sans, legibility-tuned | 160–700, HEXP | Chahine, Jockin et al. | Strong | OK | Designed bilingual from the start (Lexend lineage); good for low-literacy/readers with dyslexia per its write-up (https://material.io/blog/readex-pro-legibility-arabic-type-design, OBSERVED). Geometric, less craft warmth. |
| Alexandria | Geometric sans | 100–900 | Mohamed Gaber, Julieta Ulanovsky | Good | Good | Bilingual by design; modern-urban, not craft. |
| Almarai | Sans | 300/400/700/800 | Boutros | Good (Arabic) | OK | Arabic-first; Latin is secondary. Very common in Gulf apps (looks generic). |
| Tajawal | Sans | 200–900 | Boutros, Soulaf Khalifeh | Good | OK | Same caveat; widely used, low distinctiveness. |
| Rubik | Rounded sans | 300–900 + italic | Hubert & Fischer; Arabic by Omaima Dajani | Good | Good | Friendly, soft corners; could suit "home food" warmth but drifts playful. |
| Vazirmatn | Sans | 100–900 | Saber Rastikerdar | Good | OK | Persian-oriented design; Latin is Roboto-derived. Fine but not Gulf-rooted. |
| Reem Kufi | Geometric Kufi display | 400–700 | Hosny, Orozco | No | Strong headings | Fatimid-Kufi flavour; good for a festival headline. |
| Kufam | Kufi display with italics | 400–900 | Original Type, Wael Morcos | Weak | Strong | Distinctive; italic Latin exists, Arabic italic is a slant (use sparingly). |
| Lalezar | Heavy display | 400 only | Borna Izadpanah | No | Posters only | One weight; loud. |
| Aref Ruqaa | Ruqaa calligraphic | 400/700 | Abdullah Aref, Hosny (Latin from Zapf) | No | Accent only | Handwritten-note feel; good for a "from the family" signature line, never UI. |
| Baloo Bhaijaan 2 | Rounded display | 400–800 | Ek Type | Weak | Playful | Childlike for a heritage craft brand. |
| Cairo / El Messiri / Changa / Lemonada | Sans/display | various | Gaber, Tunni | Mixed | Mixed | Cairo is the default of many MENA sites (generic). |

---

## 3. Craft and heritage brands: how they show makers and materials

| Brand | What they do | URL | Fit for Baqi | Confidence |
|---|---|---|---|---|
| Irthi Contemporary Crafts Council (Sharjah) | Feb 2026 new identity: typographic logo "combines precision and simplicity", framed as heritage roots meeting innovation; mission stays "empowering craftswomen". Pairs Bedouin craftswomen with designers and shows work at London Design Fair, Milan, Design Miami. | https://sharjah24.ae/en/Articles/2026/02/25/mm04 , https://www.dezeen.com/2019/10/02/irthi-contemporary-crafts-council-bedouin-women-craft/amp/ , https://designmiami.com/galleries/irthi-contemporary-crafts-council | Restrained typographic mark; let the craft carry colour. Present makers as authors with names, not as "local women". | OBSERVED (no colour/type specifics published) |
| Sougha (Khalifa Fund) | Founded 2009 in Ghayathi (Al Dhafra); khous, woven palm, sadu, talli; sells heritage products made by local artisans; present at Al Dhafra and date festivals. | https://www.thenationalnews.com/business/khalifa-fund-throws-a-lifeline-to-traditional-emirati-crafts-1.406319 , https://visitabudhabi.ae/en/plan-your-trip/what-to-buy-and-souvenirs/sougha , https://abudhabiweek.ae/traditions-in-threads | Same region and crafts as Baqi; a natural partner, and a reason not to imitate its look. | OBSERVED |
| ASATEER (Khalifa Fund supported) | Luxury artisanal gifts brand from RAK/Abu Dhabi, Emirati craft made contemporary. | https://www.zawya.com/en/press-release/companies-news/khalifa-funds-asateer-supported-project-wins-emirati-traditional-crafts-award-xit9dv8f | Shows the "heritage luxury" ceiling; Baqi should stay homelier. | OBSERVED |
| Toast | Photography rule: never tint photographs to the brand palette; illustration carries the brand. | https://brand.toasttab.com/brand-elements/photography | Makers' own phone photos stay true-colour; brand colour lives in frame, plait edge and type. | OBSERVED |
| Mailchimp "Writing about People" | Name people as they name themselves; avoid defining people by a trait. | https://styleguide.mailchimp.com/ | Use the family's chosen name (e.g., "Umm Saeed's sidr honey"), with their consent. | CONFIRMED (chapter listed); content INFERRED from general knowledge |
| Photo ethics (UNC Global, Photography Ethics Centre, Bond) | Consent before the photo; represent people with dignity; explain where the image will appear. | https://globalphoto.unc.edu/ethical-guidelines/ , https://www.photoethics.org/What-We-Do , https://www.bond.org.uk/wp-content/uploads/2022/03/bond-ethical-guidelines-for-collection-and-use-of-content.pdf | Bake into the book: hands-and-craft photography by default; faces only with explicit consent; many Emirati women prefer not to be photographed (INFERRED, cultural norm), so the card system must look complete with no portrait. | OBSERVED |

Not found: Etsy and Faire publish no public brand book (Etsy has seller-photography help in its handbook: https://etsy.com/seller-handbook/subtopic/getting-started ; Faire only interviews: https://www.playbook.com/blog/faire-brand-story/). Hermès-style heritage storytelling not researched in primary sources.

---

## 4. Accessibility floor to bake in

| Rule | Source | Confidence |
|---|---|---|
| Text contrast ≥ 4.5:1; large text ≥ 3:1 (WCAG 2.2 SC 1.4.3, AA) | https://www.w3.org/TR/WCAG22/#contrast-minimum | CONFIRMED |
| UI components and meaningful graphics ≥ 3:1 against adjacent colours (SC 1.4.11) | https://www.w3.org/TR/WCAG22/#non-text-contrast | CONFIRMED |
| Pointer targets ≥ 24×24 CSS px or spaced so 24 px circles don't overlap (SC 2.5.8, new in 2.2) | https://www.w3.org/TR/WCAG22/#target-size-minimum | CONFIRMED |
| Survive line-height 1.5×, paragraph spacing 2×, letter-spacing 0.12×, word-spacing 0.16× (SC 1.4.12) | https://www.w3.org/TR/WCAG22/#text-spacing | CONFIRMED |
| Arabic body size: no W3C/WCAG Arabic minimum exists. Dubai DS uses one 16 px body for both scripts and never below 14 px. Studies and practitioners suggest Arabic needs equal or slightly larger size than Latin. | https://designsystem.dubai.ae/foundations/typography , https://hackernoon.com/design-arabic-websites-with-consistent-fonts-optimal-sizes-and-culturally-aligned-images | CONFIRMED (Dubai DS) / OBSERVED (others) |

Baqi rules (INFERRED from the above): Arabic body 17–18 px when Latin body is 16 px (Plex Sans Arabic reads small); Arabic line-height 1.7–1.8 vs Latin 1.5; nothing interactive under 44×44 px on the visitor card (WCAG floor is 24, but the user is outdoors, one-handed, at a festival); copper and straw on date-brown must be checked: copper is likely below 4.5:1 for body text on the dark surface and should be limited to large text, rules and icons (verify with a contrast checker before writing the colour page). Printed card: minimum 8 pt Latin / 9 pt Arabic, no reversed-out hairline Arabic (INFERRED, print practice).

WhatsApp messages have no custom fonts or colours; only `*bold*`, `_italic_`, `~strike~`, ```` ```mono``` ```` and newer lists/quotes. https://whatsapp.com/faq/en/general/26000002 — OBSERVED. So the WhatsApp chapter of the brand book is a copy-and-structure chapter (greeting, family name, product, season, one link), in both languages, not a visual one.

---

## 5. Recommended table of contents for the Baqi brand book (INFERRED synthesis)

0. How to use this book (who it's for: us, the families, a print shop; one-page "the rules that matter")
1. Why Baqi exists: promise, audience (families, visitors), what Baqi is not
2. Name and wordmark: Baqi · باقي; meaning; bilingual lockups (horizontal, stacked, Arabic-only), construction, clear space, minimum size (print mm, screen px), colourways, misuse
3. Colour: date-brown, khoos straw, copper, neutrals; roles and ratios; contrast pairs table (pass/fail); hex, RGB, CMYK for the print shop; dark surface only vs light variant
4. Typography: roles (display, text, card name, numerals) per script; pairing table; scale (px and pt); Arabic size and line-height offsets; no tracking/italic/caps in Arabic; free fallbacks; numerals rule
5. Bilingual and RTL: language order, mirroring table (mirror / never mirror), mixed-direction lines, phone numbers and prices
6. The family card system: anatomy, craft textures per trade (dates, sidr honey, oud, sadu, home food), plait edge, how a family's card differs, empty/no-photo state
7. Pattern and texture: plait edge construction, sadu-derived motifs, rules for respectful use (not costume)
8. Photography: hands and materials first, consent, true colour, no faces without consent, phone-shot guide for families
9. Iconography: line weight, corner, mirrored set
10. Voice and tone: EN and AR written separately (Arabic not translated), Emirati-friendly MSA, greetings, seasonal messages, words we use / avoid
11. Motion: the one or two signature moves, durations, reduced-motion
12. Accessibility: WCAG 2.2 AA, targets, sizes, outdoor reading
13. Applications: printed card (front/back, QR, bleed, stock), stall sign and table tent, WhatsApp message templates, phone card screen, social post and story, festival banner
14. Governance: files, who approves, versioning

## 6. Top 3 model books to imitate in structure
1. **NYU Abu Dhabi brand guidelines**: compact, bilingual, print-vs-screen fonts, free fallback, explicit Arabic misuse rules. Model for chapters 2–4 and 8.
2. **Toast brand site**: small-business platform, warm voice, photography do/don't, illustration as carrier. Model for 6–8 and 13.
3. **Mailchimp Content Style Guide**: voice vs tone, writing about people, writing for translation. Model for chapter 10 (do EN and AR as two parallel guides).
Numeric type-scale format: borrow from the **Dubai Design System**.

## 7. Font pairing shortlist

**A. Keep the look, fix the match (recommended).**
Display: Fraunces ↔ **Markazi Text** (both warm, contrasted serifs; Khatt "same colour and contrast" rule). Text: Instrument Sans ↔ **IBM Plex Sans Arabic** (keep). Card names: Archivo condensed (wdth ~62–75) ↔ **Noto Sans Arabic condensed** (wdth 62.5–75), the only free Arabic with a matching width axis. Keep Noto Kufi Arabic only for stall signage and big numerals.
Why: today's Noto Kufi headings are square and rigid next to soft Fraunces; Markazi closes that gap without changing the first look.

**B. Fewest files, safest reading.**
Arabic: IBM Plex Sans Arabic for everything (weights 300–700), Noto Kufi Arabic for card names. Latin unchanged.
Why: one Arabic family, lowest risk; weaker voice, Arabic headings read "corporate".

**C. Designed-together bilingual body.**
**Readex Pro** for UI text in both scripts (Latin and Arabic drawn as one system, legibility-tuned), Fraunces ↔ Markazi Text for headings.
Why: best mixed-line evenness and outdoor reading; costs some of Instrument Sans's character.

Check before committing: render a mixed line ("Umm Saeed's sidr honey · عسل سدر أم سعيد") at 16/18 px on the date-brown surface and on the printed card at 9 pt; compare grey value and apparent size.
