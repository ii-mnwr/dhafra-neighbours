"use client";
import Link from "next/link";
import { nameIn } from "@/lib/names";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { SPRING, reducedMotion, springAnimate } from "@/lib/motion";
import { TopBar, Toast } from "@/components/TopBar";
import { FamilyCard, MiniCard, PlaitCount, seasonTwoLines, type CardData } from "@/components/FamilyCard";
import { Chip, Icon } from "@/components/Icons";
import { bySoonest, byRecent } from "@/lib/season";
import { fill, plural, useI18n, type Dict } from "@/lib/i18n";
import { event, getKept, getWait, giftLink, giftMessage, keepToken, liveLine, orderMessage, setKept, snapshot, useCardWidth, useListPlaces, useOrigin, useUndo, waLink, type KeptItem, type Place } from "@/lib/client";
import type { Maker } from "@/lib/store";

// The concept's 104 px peek ≈ the header (92 px, to just under the season line) + the gap; two season lines: 108 px.
const CHIP_ROW = 28; // plus a strip for the status chip, so it never covers a name or the season line
// A card under another shows only its header (names + the whole season line), cut cleanly as a tab.
const tabOf = (k: KeptItem) => (seasonTwoLines(asCard(k)) ? 108 : 92); // season line ends at 88 / 104
const GAP = 20;

function asCard(k: KeptItem): CardData {
  return { slug: k.slug, name: k.name, nameAr: k.nameAr, kind: k.kind ?? "other", town: k.town ?? "other", months: k.months ?? Array(12).fill(false), line: k.line, phone: k.phone };
}

// The live line on each kept card: season, or the visitor's own place on the list, worked out now.
function statusChip(k: KeptItem, closed: boolean, t: Dict, place?: Place) {
  const l = liveLine(k, t, { listed: !!getWait(k.slug), place, closed });
  return <Chip kind={l.kind}>{l.text}</Chip>;
}

export default function Kept() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const origin = useOrigin();
  const width = useCardWidth();
  const s = width / 350;
  const [items, setItems] = useState<KeptItem[] | null>(null);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<"season" | "recent">("season");
  const [front, setFront] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(true); // as in the concept: the soonest card opens on its back
  const { toast, schedule } = useUndo();
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelH, setPanelH] = useState(140);
  const places = useListPlaces((items ?? []).filter((k) => getWait(k.slug)).map((k) => k.slug));

  useEffect(() => {
    const list = getKept();
    /* eslint-disable react-hooks/set-state-in-effect */
    setItems(list);
    // A card kept a moment ago is the front card, showing its face.
    const fresh = localStorage.getItem("bq-front");
    if (fresh && list.some((k) => k.slug === fresh)) { setFront(fresh); setFlipped(false); }
    localStorage.removeItem("bq-front");
    /* eslint-enable react-hooks/set-state-in-effect */
    // Refresh each saved card from the server; a 404 means the family has closed their page.
    list.forEach(async (k) => {
      const r = await fetch(`/api/makers/${k.slug}`, { cache: "no-store" }).catch(() => null);
      if (r?.status === 404) return setClosed((p) => new Set(p).add(k.slug));
      const j: { maker?: Maker } | null = r?.ok ? await r.json() : null;
      if (!j?.maker) return;
      const cur = getKept();
      const i = cur.findIndex((x) => x.slug === k.slug);
      if (i < 0) return;
      cur[i] = snapshot(j.maker, cur[i].t);
      setKept(cur);
      setItems(cur);
    });
  }, []);

  const ordered = useMemo(() => {
    if (!items) return [];
    const base = sort === "season" ? bySoonest(items) : byRecent(items);
    const f = front && base.find((x) => x.slug === front);
    return f ? [f, ...base.filter((x) => x !== f)] : base;
  }, [items, sort, front]);

  // FLIP: remember where every card was, then spring each one from there to its new place.
  const tops = useRef<Record<string, number>>({});
  const motion = useRef<{ kind: "open" | "gap" | "return" | "none"; slug?: string }>({ kind: "none" });
  const stackRef = useRef<HTMLDivElement>(null);

  function bringForward(slug: string) {
    motion.current = { kind: "open", slug };
    setFront(slug);
    setFlipped(false);
  }

  function remove(k: KeptItem) {
    // M8: the card drops out of the deck (220 ms), then the gap closes on a spring. Undo brings it back the same way.
    const slot = stackRef.current?.querySelector<HTMLElement>(`.slot[data-slug="${CSS.escape(k.slug)}"]`);
    if (slot && !reducedMotion()) {
      const a = slot.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(24px)", opacity: 0 }], { duration: 220, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" });
      a.onfinish = () => { commitRemove(k); a.cancel(); };
      return;
    }
    commitRemove(k);
  }

  function commitRemove(k: KeptItem) {
    motion.current = { kind: "gap" };
    const before = getKept();
    const next = before.filter((x) => x.slug !== k.slug);
    setKept(next);
    setItems(next);
    setFlipped(false);
    const wasClosed = closed.has(k.slug);
    schedule(
      fill(t.removed, { name: nameIn(k, lang) }),
      () => { if (!wasClosed) event(k.slug, "unkeep", keepToken(k.slug)); },
      () => { motion.current = { kind: "return", slug: k.slug }; setKept(before); setItems(before); setFront(k.slug); },
    );
  }

  const top = ordered[0];
  // The front card's own actions sit right under it, inside the stack, so they can never be read as
  // belonging to the card at the bottom. Their height is measured; the other cards start below them.
  const PANEL_AT = 221 * s + 12;
  // Slot tops: the front card, its actions, a gap, then each tab (its header + 8 px) and a strip for the next card's chip.
  const slotTops = ordered.reduce<number[]>((acc, k, i) => {
    if (i === 0) acc.push(0);
    else if (i === 1) acc.push(PANEL_AT + panelH + GAP + CHIP_ROW);
    else acc.push(acc[i - 1] + (tabOf(ordered[i - 1]) + 12) * s + CHIP_ROW);
    return acc;
  }, []);
  const h = ordered.length ? (ordered.length > 1 ? slotTops[slotTops.length - 1] + 221 * s : PANEL_AT + panelH) : 0;

  // Runs after every render on purpose (text, language and width all change the height); it only sets
  // state when the height really changed, so it settles after one pass.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (el && el.offsetHeight !== panelH) setPanelH(el.offsetHeight);
  });

  useLayoutEffect(() => {
    const host = stackRef.current;
    if (!host) return;
    const m = motion.current;
    motion.current = { kind: "none" };
    const slots = [...host.querySelectorAll<HTMLElement>(".slot")];
    const prev = tops.current;
    const next: Record<string, number> = {};
    slots.forEach((el) => { next[el.dataset.slug!] = el.offsetTop; });
    tops.current = next;
    if (m.kind === "none") return;
    let k = 0;
    for (const el of slots) {
      const slug = el.dataset.slug!;
      if (m.kind === "return" && slug === m.slug) {
        springAnimate(el, [{ transform: "translateY(24px)", opacity: 0 }, { transform: "none", opacity: 1 }], SPRING.close, { fadeOnReduce: true });
        continue;
      }
      const from = prev[slug];
      if (from == null || from === next[slug]) continue;
      const dy = from - next[slug];
      if (m.kind === "open" && slug === m.slug) {
        // M2: the tapped card rises above the deck to the front.
        el.style.zIndex = "60";
        const a = springAnimate(el, [{ transform: `translateY(${dy}px)` }, { transform: "none" }], SPRING.open, { fadeOnReduce: true });
        if (a) a.onfinish = () => { el.style.zIndex = ""; }; else el.style.zIndex = "";
      } else {
        // M3: the rest settle without bounce, 20 ms apart. After a removal the gap closes (M8).
        springAnimate(el, [{ transform: `translateY(${dy}px)` }, { transform: "none" }], m.kind === "gap" ? SPRING.gap : SPRING.close, { delay: m.kind === "open" ? 20 * k++ : 0 });
      }
    }
  }, [ordered, s]);

  return (
    <>
      <TopBar back={{ href: "/", label: t.back }} />
      <main className="wrap kept-page" style={{ paddingTop: 4 }}>
        <div className="row between mt4">
          <h1 className="d32">{t.myCards}</h1>
          <PlaitCount n={items?.length ?? 0} h={16} label={plural(t, t.keptCount, items?.length ?? 0)} />
        </div>
        <p className="t12 mu">{t.walletWhat}</p>

        {items && items.length === 0 && (
          <div className="box mt24">
            <p className="t16">{t.walletEmpty}</p>
            <Link className="btn o w mt16" href="/">{t.navHow}</Link>
          </div>
        )}

        {ordered.length > 0 && (
          <>
            <div className="seg mt12" role="group" aria-label={t.sortLabel}>
              <button type="button" aria-pressed={sort === "season"} onClick={() => { setSort("season"); setFront(null); setFlipped(true); }}>{t.sortSeason}</button>
              <button type="button" aria-pressed={sort === "recent"} onClick={() => { setSort("recent"); setFront(null); setFlipped(false); }}>{t.sortRecent}</button>
            </div>

            <div ref={stackRef} className="stack mt20" style={{ height: h }} data-testid="wallet">
              {ordered.map((k, i) => {
                const isTop = i === 0;
                const isClosed = closed.has(k.slug);
                const tab = !isTop && i < ordered.length - 1;
                const top = slotTops[i];
                const TAB = tabOf(k);
                const d = asCard(k);
                const name = nameIn(k, lang);
                return (
                  <div key={k.slug} className="slot" style={{ top, zIndex: i }} data-slug={k.slug}>
                    {/* A card with another card below it shows only its header, as a tab, so the next card's
                        status chip sits on the ground between them and never covers any card. */}
                    <div style={tab ? { clipPath: `inset(-40px 0 ${(221 - TAB) * s}px 0 round 0 0 ${12 * s}px ${12 * s}px)` } : undefined}>
                    <FamilyCard
                      d={d} width={width} t={t} qrUrl={`${origin}/m/${k.slug}`} closed={isClosed}
                      flipped={isTop && flipped}
                      tilt={isTop}
                      onFlip={isTop ? () => setFlipped((f) => !f) : () => bringForward(k.slug)}
                      ariaLabel={isTop ? undefined : fill(t.forwardAria, { name })}
                      orderHref={!isClosed && k.phone ? waLink(k.phone, orderMessage(k)) : undefined}
                      onOrder={() => event(k.slug, "wa")}
                      onRemind={isClosed ? undefined : () => router.push(`/m/${k.slug}#remind`)}
                      listed={!!getWait(k.slug)}
                      keptAt={k.t}
                    />
                    </div>
                    {tab && <span className="tab-edge" style={{ height: TAB * s, width, borderRadius: 12 * s }} aria-hidden="true" />}
                    {!isTop && <span className="peek-chip" data-testid="live">{statusChip(k, isClosed, t, places[k.slug])}</span>}
                  </div>
                );
              })}
            {top && (
              <div ref={panelRef} className="front-actions" style={{ top: PANEL_AT }} data-testid="front-actions">
                {closed.has(top.slug) ? (
                  <div className="box" role="status">
                    <Chip kind="err">{t.closedChip}</Chip>
                    <p className="t14 tx2 mt8">{t.closed}</p>
                  </div>
                ) : (
                  <>
                    <div className="live" data-testid="live-top">{statusChip(top, false, t, places[top.slug])}</div>
                    <div className="row mt4" style={{ flexWrap: "wrap", gap: 4 }}>
                      <Link className="btn q" href={`/m/${top.slug}`}>{t.openPage}<Icon name="next" size={16} /></Link>
                      <a className="btn q" href={giftLink(giftMessage(top, `${origin}/m/${top.slug}`))} target="_blank" rel="noopener" onClick={() => event(top.slug, "share")} data-testid="gift"><Icon name="send" size={16} />{t.gift}</a>
                    </div>
                  </>
                )}
                <button type="button" className="btn o w mt12" onClick={() => remove(top)}>{t.removeCard}</button>
              </div>
            )}

            </div>

            <div className="tray" style={{ marginInline: -20 }}>
              <div className="th"><span>{t.myCards}</span><PlaitCount n={ordered.length} h={12} label={plural(t, t.keptCount, ordered.length)} /></div>
              <div className="minis">
                {ordered.map((k) => (
                  <button key={k.slug} type="button" onClick={() => { bringForward(k.slug); scrollTo({ top: 0 }); }} style={{ padding: 0, borderRadius: 4 }} aria-label={fill(t.forwardAria, { name: nameIn(k, lang) })}>
                    <MiniCard d={asCard(k)} />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
      <Toast toast={toast} undoLabel={t.undo} />
    </>
  );
}
