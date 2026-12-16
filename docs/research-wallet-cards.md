# Research: how Apple Wallet designs, stacks and moves cards, and what Baqi and Moreeb should copy as principles

Date: 16 Dec 2026. Scope: Apple's own guidance (HIG, PassKit, WWDC), Wallet geometry measured from Apple's marketing images and animations, motion translated into web values, card tilt and sheen on the web, and other wallets for one line each.
Confidence tags: **CONFIRMED** means it is in Apple's text or was measured in pixels from an Apple asset. **OBSERVED** means it was seen in an Apple animation or image but not measured precisely. **INFERRED** means it is reasoned or remembered and has not been checked against a recording.

Reference grabs, kept locally (not in git): `/tmp/claude-1001/s/986815359427/scratchpad/refs/wallet-*.png|jpg`. These are the stack screenshot, the boarding pass, the Apple Card, Apple Cash, and frame sheets from apple.com/wallet's theme-park "tap" animation.

---

## 1. What Apple says (guidance)

| # | Finding | Source | Conf. |
|---|---|---|---|
| 1.1 | **The header is the only thing seen in the stack.** "Header fields … are the only field that is visible when the passes are stacked up in Wallet, so use them sparingly." The HIG says the same thing in newer words: logo, logo text and header fields "remain visible when the pass is collapsed". | [PassKit PG, Creating](https://developer.apple.com/library/archive/documentation/UserExperience/Conceptual/PassKit_PG/Creating.html) · [HIG Wallet](https://developer.apple.com/design/human-interface-guidelines/wallet) | CONFIRMED |
| 1.2 | **Field hierarchy:** logo and logo text, then header (up to 3 fields), primary (1, or 2 on boarding passes), secondary and auxiliary (up to 4 each, 5 auxiliary on boarding passes), footer ("Family", "Annual"), then back fields. Back fields can run as long as needed, and their font shrinks as the text gets longer. | PassKit PG, HIG Wallet | CONFIRMED |
| 1.3 | **The style shows at the top edge.** "Event tickets have a small cutout, coupons have a perforated edge, and so on." Pass styles are fixed by the API, and you can't add new ones. | PassKit PG | CONFIRMED |
| 1.4 | **Image slots, in pt:** logo is 50 pt tall and 50–160 pt wide, sitting top-leading. Icon is 38×38 pt and gets its rounded corners from the system. Strip is 375×144 pt (coupon and store card). Thumbnail is 60–90 × 90 pt. Event background is 343×503 pt. Poster artwork is 358×448 pt with "a material strip" over its bottom edge. The older PG gives strip sizes of 375×98 for events and 375×123 for others. | HIG Wallet (2026 tables), PassKit PG | CONFIRMED |
| 1.5 | **Three colour roles per pass:** `backgroundColor`, `foregroundColor` (field values) and `labelColor` (field labels). A background image overrides the colour. "Ensure sufficient contrast … against both solid backgrounds and background images." | PassKit PG, HIG Wallet | CONFIRMED |
| 1.6 | **Keep the front uncluttered and put the essentials in the header**, so people can see them while the pass is collapsed. Put rarely needed details on the info sheet or the back. "Make your pass instantly identifiable" through brand colour and full art. Don't bake text into images, because embedded text isn't accessible. | HIG Wallet | CONFIRMED |
| 1.7 | **Lifecycle rules:** add related passes as one group. Expired passes are hidden automatically, and a button lets people revisit them. "Always get permission before deleting passes." Change messages are only for time-critical updates. | HIG Wallet | CONFIRMED |
| 1.8 | **The Add to Apple Wallet badge is Apple's artwork and must not be imitated.** For the Apple Pay mark, Apple says not to add "shadows, glows, or reflections" and not to "flip, rotate, or animate" it. | [HIG Apple Pay](https://developer.apple.com/design/human-interface-guidelines/apple-pay) | CONFIRMED |
| 1.9 | **Springs, by Apple's numbers:** set a perceptual *duration*, then *bounce*. Bounce 0 means "smooth … most versatile" and is the default. Bounce 0.15 is "not very bouncy yet … more brisk". Bounce 0.3 is "noticeable bounciness". Above about 0.4 is "too exaggerated for a UI element". Retargeting keeps the current velocity, and springs can start from the velocity of a gesture. | [WWDC23 Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/) | CONFIRMED |
| 1.10 | **Fluid-interface rules** (local skill `apple-design`, from WWDC18 *Designing Fluid Interfaces*): respond on pointer-down, make every motion interruptible from its current value, hand the release velocity to the spring, add bounce only after a gesture that carried momentum, and use a cross-fade instead of travel when reduced motion is on. | `/home/munawwar/.claude/skills/apple-design/SKILL.md` | CONFIRMED (skill) |
| 1.11 | **Apple Card's colour is information, not decoration.** The card in Wallet starts white and its colours follow spending categories: orange for food and drink, green for travel, and so on. A forum post gives the full mapping, but it is not on an Apple page. The physical titanium card does not change. | [MacRumors hands-on](https://www.macrumors.com/2019/08/13/hands-on-with-apple-card/) · [creditcards.com](https://www.creditcards.com/card-advice/apple-card-colors/) | CONFIRMED (colour by category) / INFERRED (exact mapping) |
| 1.12 | **The tilt sheen belongs to Apple Cash, not Apple Card.** The iridescent sheen that follows the gyroscope is on the Apple Cash card. Open-source re-creations: [Shiny](https://github.com/efremidze/Shiny) (MIT; a radial gradient of gray, red, green, blue and gray at scale 2) and [jtrivedi/Apple-Cash-Animation](https://awesome.ecosyste.ms/projects/github.com%2Fjtrivedi%2FApple-Cash-Animation). I found no Apple source that says Apple Card reacts to tilt. | as linked | OBSERVED (Cash sheen) / INFERRED (Card has none) |
| 1.13 | **History lesson:** the iOS 6 Passbook paper-shredder delete animation was dropped in iOS 7. Literal skeuomorphic destruction aged badly, and Wallet now deletes quietly after confirmation. | [Cult of Mac](https://www.cultofmac.com/news/ios-7-passbook-ditches-forstalls-dumb-paper-shredder-animation) · [Apple support: remove passes](https://support.apple.com/en-gb/102544) | CONFIRMED |

## 2. Measured from Apple's own images

Assets: `https://www.apple.com/v/wallet/j/images/overview/add_a_card_static__kbx0t44j272a_large_2x.jpg` (the stack) and `boarding_pass__f5z923n6wtay_large_2x.png`, both from [apple.com/wallet](https://www.apple.com/wallet/). Saved as `scratchpad/refs/wallet-add_a_card_static…jpg` and `wallet-boarding_pass…png`.

| # | Measurement | Value | Conf. |
|---|---|---|---|
| 2.1 | Card aspect ratio | 607 × 381 px, which is **1.59 : 1**. That is ISO ID-1, the bank-card shape (85.60 × 53.98 mm = 1.586). | CONFIRMED (measured) |
| 2.2 | **Peek per stacked card** | Card tops sit at y = 242, 334, 427, 519 and 610, so each card shows **~92 px = 24% of its height**. At iPhone scale that is about 54 pt. The peek is exactly one header band: logo on the leading side, one value (balance, "DEBIT CARD") on the trailing side. | CONFIRMED (measured) |
| 2.3 | Stack order | The front-most, fully visible card is at the **bottom** of the stack, and every card above it shows only its header. The stack hangs from the top under the title, with empty canvas below. | CONFIRMED (image) |
| 2.4 | Side margin | The card inset is ~32 px from the screen edge in a ~668 px screen, about **16–20 pt**. | CONFIRMED (measured, ±2 px) |
| 2.5 | Corner radius | About 20–24 px on a 607 px card, so **≈3.5–3.8% of card width**. This matches ID-1's physical 3.18 mm radius (3.7%). | CONFIRMED (measured; JPEG edge ±3 px) |
| 2.6 | Shadow at rest | **Almost none.** Within 2 px of the bottom edge the colour returns to the background (#F2F3F8). Stacked cards are separated by their own artwork edges, not by drop shadows. | CONFIRMED (measured) |
| 2.7 | Shadow when isolated | The single boarding pass in marketing art has a soft, wide, low-opacity shadow, roughly 40–60 px blur at 2x with no hard edge. | OBSERVED |
| 2.8 | Boarding pass shape | 760 × 1057 px (≈1 : 1.39, a tall pass). Corner radius ≈ 24 px (3.2% of width). **Side notches are semicircles about 23 px across and 11 px deep (1.5% of width), placed 30% down** at the line between the route block and the passenger block. There is no dashed perforation line and no tear: the notch alone says "ticket". | CONFIRMED (measured) |
| 2.9 | Contactless pass "tap" success (theme-park anim, 736×1296, 30 fps, 5 s) | The card **does not move**. At ~2.55 s the glyph under the card changes from "Hold Near Reader" (phone icon) to "Done" (check in the **same circle**). The card art darkens over about 650 ms, and then a sparkle effect plays **on the card art itself** for about 1.8 s. Success happens on the object; nothing flies in. | OBSERVED (frame sheet `wallet-themeparks-sheet.png`) |

## 3. Motion: Apple's behaviour translated into web values

Apple publishes no spring values for Wallet. The behaviour below comes from the app, recalled from use and **not measured from a recording** (INFERRED). The web values come from Apple's WWDC23 bounce scale and our `motion-rules` skill.

| # | Wallet behaviour | Why it works | Web translation | Conf. |
|---|---|---|---|---|
| 3.1 | **Tap a card:** it rises to the top slot. The others slide down and collapse into a thin deck at the bottom of the screen, a few px of each edge showing. Pass details appear below the risen card. | Object identity: the same card travels, and nothing fades out and back in. The deck at the bottom tells you "the rest are still here, tap to go back". | Shared-layout move (Motion `layout`/`layoutId`, or FLIP with WAAPI). Spring `{duration: 0.5, bounce: 0.15}` for the risen card. Deck cards use `{duration: 0.45, bounce: 0}`, staggered 20 ms each. | INFERRED |
| 3.2 | **Tap the deck or swipe down:** everything returns to the peek stack. | Reversible, and the spring retargets mid-flight. | Same springs, interruptible. Never use CSS keyframes here. | INFERRED |
| 3.3 | **Long-press and drag** reorders the card. It lifts, and the neighbours shift to make room. | Lift gives direct manipulation. Neighbours moving shows where the card will land. | Hold for 350–450 ms, then scale 1.03 with the lifted shadow. Neighbours spring `{duration: 0.3, bounce: 0}`. On release, hand the release velocity to the spring with bounce 0.15. | INFERRED |
| 3.4 | **Add a card:** the new card enters from below and settles into the stack. | Arrival with physical direction. The stack makes room in the same frame. | `y: 110% → slot` spring `{duration: 0.55, bounce: 0.15}`. The cards above shift by one peek with the same spring. | INFERRED |
| 3.5 | **Remove a card:** confirm first, then it leaves and the stack closes the gap. No shredder (§1.13). | Quiet, permission-first deletion. | Exit 200–250 ms with `cubic-bezier(0.32,0.72,0,1)` downward plus opacity. Gap closes with spring `{0.35, 0}`. Show an undo toast for 5 s. | CONFIRMED (permission rule) / INFERRED (motion) |
| 3.6 | Pay or tap success (§2.9) | Success is drawn on the object. The status glyph morphs inside the same circle. | Check draw: `stroke-dashoffset` over 300–400 ms, ease-out. A one-time effect on the card face, under 2 s. | OBSERVED |
| 3.7 | Reduced motion | Apple swaps travel for a cross-fade. | `@media (prefers-reduced-motion: reduce)` and `<MotionConfig reducedMotion="user">`: card rise becomes a 200 ms opacity cross-fade, flip becomes a cross-fade, tilt and sheen are off, the stamp appears in place with a 150 ms fade. | CONFIRMED (skill §14 / motion-rules §8) |

## 4. 3D tilt and sheen on the web

| # | Finding | Source | Conf. |
|---|---|---|---|
| 4.1 | **iOS needs explicit permission for motion.** `DeviceOrientationEvent.requestPermission()` needs transient user activation (a tap) and a secure context (HTTPS). It resolves `"granted"` or `"denied"`, and rejects with `NotAllowedError` if it is called without a gesture. Feature-detect with `typeof …requestPermission === "function"`. | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static) | CONFIRMED |
| 4.2 | **vanilla-tilt.js (MIT) defaults:** max 15°, perspective 1000, speed 300 ms, easing `cubic-bezier(.03,.98,.52,.99)`, gyroscope on with ±45° range and 10 calibration samples, optional glare. **15° is too much for a calm product.** Use it only as a reference for the maths. | [github.com/micku7zu/vanilla-tilt.js](https://github.com/micku7zu/vanilla-tilt.js) | CONFIRMED |
| 4.3 | **pokemon-cards-css (GPL-3.0, do not copy code into Baqi):** the glare is two radial gradients driven by pointer CSS variables, with blend modes and filters. The same author's newer [hover-tilt](https://hover-tilt.simey.me/) is a Svelte and Web Component; its licence wasn't stated on the page I read. | [repo index](https://awesome.ecosyste.ms/projects/github.com%2Fsimeydotme%2Fpokemon-cards-css) · [deepwiki glare](https://deepwiki.com/simeydotme/pokemon-cards-css/3.3-shine-and-glare-effects) | CONFIRMED (licence) / OBSERVED (technique) |
| 4.4 | **Shiny (MIT, iOS):** a radial iridescent gradient whose centre follows the gyroscope. It shows that the Apple Cash look is "a light source moving across the card", not the card rotating much. | [github.com/efremidze/Shiny](https://github.com/efremidze/Shiny) | CONFIRMED |
| 4.5 | **When not to tilt:** reduced motion is on; the card is in the collapsed stack (tilt only the open card); the battery or low-power state is unknown (stop listeners on `visibilitychange` and when the card is off-screen through IntersectionObserver); a screen reader is focused on the card; continuous slow loops (motion-rules flags oscillations near 0.2 Hz). | skills + INFERRED | INFERRED |

## 5. Other card products (only where they solve something Apple doesn't)

- **Google Wallet (M3 Expressive, 2025–26):** on tap-to-pay the card "jumps up before settling back down". A later redesign moved passes to full-screen with key details visible without opening them, so the overview shows more than a peek strip can. [9to5Google](https://9to5google.com/2025/08/14/google-wallet-m3-expressive-animation/) · [Android Authority](https://www.androidauthority.com/google-wallet-pass-redesign-3653076) · CONFIRMED (reports).
- **Samsung Wallet / One UI** (already in our playbook, `inspo/playbook/brands.md` §3): motion lasts 100–500 ms, uses the curve `cubic-bezier(0.22,0.25,0,1)`, and exits use ease-in. CONFIRMED (One UI docs).
- **Revolut, Monzo, Curve:** I could not verify specific card-motion behaviour from primary sources in this pass, so nothing is claimed for them.

---

## 6. Spec list for Baqi and Moreeb (principles, not a clone)

### 6.1 Card geometry (Baqi family card)
- **Aspect ratio:** 1.586 (ID-1). `aspect-ratio: 85.6 / 54`. It reads as "a card you keep".
- **Width:** `min(100vw - 2*18px, 380px)`.
- **Corner radius:** 3.7% of width, so `border-radius: calc(var(--card-w) * 0.037)` (≈13 px at 350 px). Inner chips and the season ring container use radius = card radius − inset.
- **Peek height:** **24% of card height** (≈52 px at 350 px wide), set with `--peek: calc(var(--card-h) * 0.24)`. The peek shows exactly: maker mark (leading), maker or product name, and **one** trailing value (for example the season "Rutab · now"). Nothing else may depend on being seen in the stack.
- **Fields:** header (≤2 items, visible when stacked) → primary (product + maker) → secondary (village, family) → back (season ring, story, contact). Text stays real text and never sits inside images (HIG 1.6).
- **Colour roles per card:** `--card-bg`, `--card-fg` (values) and `--card-label` (labels at ~70% opacity). Each family owns its `--card-bg`, and the contrast check covers both the solid colour and any art.

### 6.2 Shadow stack
- **At rest in the stack:** `box-shadow: 0 0 0 0.5px rgb(0 0 0 / .10), 0 1px 1px rgb(0 0 0 / .06)`. This is a hairline only; the card art separates the cards (measured 2.6).
- **Open or lifted:** `0 0 0 0.5px rgb(0 0 0 / .08), 0 2px 6px rgb(0 0 0 / .08), 0 18px 40px -12px rgb(0 0 0 / .28)`.
- **Dragging:** the lifted shadow with the 40 px blur grown to 56 px. Animate a pseudo-element's opacity between the two shadows; never transition `box-shadow` itself.

### 6.3 Z-order rules
1. The front card (fully visible) is at the **bottom** of the stack and is the highest in z-order.
2. A newly Kept card becomes the front card, so you see what you just kept. *(Our choice: Apple places new cards by type. INFERRED.)*
3. An opened card goes to the top slot with the highest z. The rest form a bottom deck in their original order, each showing 6–8 px, at most 4 visible and the rest hidden under them.
4. While dragging, the dragged card is above everything. The neighbours keep their order.
5. Expired or out-of-season cards are not deleted: they move to a "Past seasons" shelf at the end (HIG 1.7).

### 6.4 The key motions (Motion library `type: "spring"`; durations are perceptual)
| # | Motion | Value | Reduced motion |
|---|---|---|---|
| M1 | Press on any card | scale 0.98 on `pointerdown`, 100 ms ease-out; release 150 ms | none |
| M2 | Open card (rise to top) | `{duration: .5, bounce: .15}`; deck cards `{.45, 0}` stagger 20 ms | 200 ms cross-fade |
| M3 | Close (back to peek stack) | `{duration: .45, bounce: 0}`, interruptible, from the current value | 200 ms cross-fade |
| M4 | Flip to season ring | `rotateY 0→180°`, `perspective: 1100px` on the parent, `{duration: .6, bounce: .12}`, `backface-visibility: hidden`. The ring draws *after* the flip lands (stroke 400 ms ease-out, `cubic-bezier(.23,1,.32,1)`) | cross-fade front/back 200 ms; ring shown drawn |
| M5 | **Keep** (from the maker page) | The same card element travels (shared `layoutId`) from the page into the wallet slot, `{duration: .55, bounce: .1}`. The existing stack shifts down one peek in the same frame. A light haptic where available (`navigator.vibrate(8)` on Android; iOS has none). The "Keep" label changes to "Kept ✓" in place, with the check drawn in 300 ms. | 150 ms fade-out at the source, 200 ms fade-in in the wallet; label still changes |
| M6 | New card arrives while the wallet is open | from `y: 110%`, `{duration: .55, bounce: .15}` | fade 200 ms |
| M7 | Reorder | hold 400 ms → scale 1.03 + lifted shadow (150 ms); neighbours `{.3, 0}`; drop keeps the release velocity with bounce .15 | no scale; neighbours swap with 150 ms fade |
| M8 | Remove | confirm sheet → exit 220 ms `cubic-bezier(.32,.72,0,1)` down 24 px + opacity; gap closes `{.35, 0}`; Undo toast 5 s | opacity only |
| M9 | Tilt and sheen (open card only) | see 6.5 | off |
| M10 | Season "now" change | colour and opacity only, 200 ms ease (never a spring for colour) | same |

### 6.5 Tilt and sheen recipe
- **Scope:** only the open card. The stack never tilts.
- **Pointer (desktop and touch drag on the card):** rotateX and rotateY clamped to **±6°**, `perspective: 1000px` on the parent, smoothed with `useSpring({stiffness: 150, damping: 20})` and never raw pointer values. Return to 0 on leave with `{duration: .5, bounce: 0}`.
- **Sheen:** an `::after` layer with `radial-gradient(circle at var(--lx) var(--ly), rgb(255 255 255 / .35), transparent 45%)` and `mix-blend-mode: soft-light`, opacity 0 → .6 while active. A sadu or oud card can use a warm-gold stop instead of white. The light moves more than the card does (the lesson from Shiny).
- **DeviceOrientation (phone):** off by default. A small "Let the card catch the light" toggle in the card back's menu calls `requestPermission()` from that tap. Map `gamma`/`beta` clamped to ±20° → ±6°, apply a low-pass filter (α = 0.15), and calibrate to the first 10 samples so the "rest" angle is however the person holds the phone.
- **Performance:** animate only `transform` and `opacity`. CSS variables update in one rAF. Remove listeners on `visibilitychange`, when IntersectionObserver reports off-screen, and when the card closes.
- **Off when:** `prefers-reduced-motion`, permission denied, a screen reader focused on the card, or the card is in the stack.

### 6.6 Moreeb Clean: plot pass and rubber stamp
- **Pass shape:** a tall pass, ratio ≈ 1 : 1.39, radius 3.2% of width. **Two semicircle side notches**, Ø ≈ 3% of width (≈11 px at 360), placed at the divider between "plot and date" (top ~30%) and "team and tasks". Use a CSS `mask` with two radial-gradients so the background shows through. No dashed tear line (Apple's restraint, 2.8).
- **Stamp (success on the object, 2.9):**
  1. Anticipation: the stamp graphic appears at scale 1.25 and opacity 0, at −8° rotation, 90 ms ease-out to opacity 1. This is the hover above the paper.
  2. Strike: scale 1.25 → 0.96 in 120 ms `cubic-bezier(.5,0,.75,0)`. The impact is the one place ease-in is right, because the stamp is accelerating into the paper.
  3. Settle: 0.96 → 1 with spring `{duration: .3, bounce: .2}`. At the same moment the **pass** dips 2 px in Y and recovers (`{.25, 0}`), so the paper takes the hit.
  4. Ink: the stamp's ink texture goes from 0.85 to 1 opacity with a 1 px blur clearing over 200 ms. Keep the rotation at a fixed small random angle (−6°…+4°) seeded by plot ID, so it is stable on reload.
  5. Status: the pass header's label changes from "Open" to "Cleaned · 14:20" as a colour and text change only, 200 ms.
  6. Reduced motion: the stamp fades in place over 150 ms with no scale and no pass dip.
  - Optional sound: one soft "thock" under 120 ms, only if the app already has sound enabled.

### 6.7 Don't copy (Apple's exact visuals and trademarks)
- The **Add to Apple Wallet badge**, the Apple Pay mark or button, the Wallet app icon, and the words "Apple Wallet" or "Apple Pay" in our UI.
- **SF Pro and Apple's exact large-title "Wallet" header.** Use our own type (HIG: "Don't mimic Apple typography").
- **The Apple Cash iridescent rainbow sheen** and **Apple Card's white-to-category gradient**. These are recognisable product signatures. Our sheen is a single warm light, and the season ring is our "colour that carries information".
- **The Wallet grey canvas (#F2F3F8) with a black title.** Use Baqi's own ground.
- **Apple's exact bottom-deck look** (the thin edge slivers in the same proportions). Keep the principle of a deck at the bottom, but give it our own spacing (6–8 px) and texture.
- **The boarding-pass template layout** (SJC ✈ DAL big codes). Moreeb's pass uses its own field hierarchy; only the notch idea is borrowed.
- **Skeuomorphic gimmicks** Apple itself dropped: the shredder and paper tears.

## 7. Three options the findings suggest

- **A. "True wallet":** the peek stack with M2/M3 rise and deck. Keep is a shared-element flight into the stack (M5). The flip is on demand. Calm, familiar, and the most Apple-like *behaviour*.
- **B. "Shelf, then hand":** the overview is a vertical shelf of full-height cards, scrolling with scroll-snap (Google's "show more without opening"). Tapping lifts a card into the hand with tilt and sheen. Keep lands the card on the shelf with M6. It holds more information at a glance but is less of a "wallet".
- **C. "Season-first stack":** a peek stack ordered by **what is in season now**. The peek's trailing value is the season ring as a tiny arc, and the card in season rises to the front on open. This is the most Baqi-specific option: the stack order itself is information, the way Apple Card's colour is.

Recommendation: **A for the structure, plus C's ordering rule.** The stack is sorted by season with a manual reorder override (M7).
