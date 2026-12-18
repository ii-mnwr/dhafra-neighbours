"use client";
import { useEffect, useRef, useState } from "react";
import { useTilt } from "./useTilt";
import { CRAFTS, FROND_PATH } from "@/lib/brand";
import { rangeText } from "@/lib/season";
import { AR, EN, fill, type Dict } from "@/lib/i18n";
import { nameAr as arOf, nameEn as enOf } from "@/lib/names";
import type { Kind, Town } from "@/lib/store";
import { SeasonRing } from "./SeasonRing";
import { SPRING, reducedMotion, springAnimate } from "@/lib/motion";
import { stampLines } from "@/lib/client";
import { Qr } from "./Qr";

// The family card: 350 × 221 px on screen = 85.6 × 54 mm in print. Front and back.
// It is a printed object, so it never mirrors: English name left, Arabic name right, in both languages.
export type CardData = { slug?: string; name: string; nameAr?: string; kind: Kind; town: Town; months: boolean[]; line?: string; phone?: string };

export const CARD_W = 350;
export const CARD_H = 221;

function nameSize(d: CardData) {
  const len = Math.max(d.name?.length ?? 0, d.nameAr?.length ?? 0);
  return len <= 26 ? 24 : len <= 40 ? 20 : 16; // Arabic always the same size as English
}

function Material({ kind }: { kind: Kind }) {
  const cls = CRAFTS[kind].cls;
  if (cls === "k-date")
    return (
      <svg className="mat" viewBox="0 0 350 221" aria-hidden="true">
        <path d={FROND_PATH} fill="none" stroke="#f0d6aa" strokeOpacity={0.16} strokeWidth={1.4} strokeLinecap="round" />
      </svg>
    );
  if (cls === "k-oud")
    return (
      <>
        <div className="mat frame" />
        <svg className="mat" viewBox="0 0 350 221" aria-hidden="true">
          <g fill="none" stroke="#dcbb72" strokeOpacity={0.22} strokeWidth={1.2}>
            <path d="M300 200c-30-30 20-50-6-80s14-50-10-90" />
            <path d="M318 200c-24-26 16-44-4-72s10-46-6-80" />
          </g>
        </svg>
      </>
    );
  if (cls === "k-plain") return null;
  return <div className="mat" />;
}

// Whether the bilingual season line needs two lines (two seasons, long month names). Shared with the wallet,
// whose tabs must show the whole season line.
export function seasonTwoLines(d: CardData) {
  const en = `${EN.kinds[d.kind]} · ${rangeText(d.months, EN.months, EN.rangeSep, EN.allYear, EN.askMe)}`;
  const ar = `${AR.kinds[d.kind]} · ${rangeText(d.months, AR.monthsLong, AR.rangeSep, AR.allYear, AR.askMe)}`;
  return en.length * 6.4 + ar.length * 6 + 8 > 318;
}

export function FamilyCard({
  d, width = CARD_W, t, mode = "screen", flipped = false, onFlip, qrUrl = "", listed = false, onRemind, orderHref, onOrder, closed = false, decorative = false, className, ariaLabel, tilt = false, deviceTilt = false, keptAt, stampFresh = false,
}: {
  d: CardData; width?: number; t: Dict; mode?: "screen" | "print"; flipped?: boolean; onFlip?: () => void; qrUrl?: string;
  listed?: boolean; onRemind?: () => void; orderHref?: string; onOrder?: () => void; closed?: boolean; decorative?: boolean; className?: string; ariaLabel?: string; tilt?: boolean; deviceTilt?: boolean;
  // When this copy was kept (ms). The front then carries the stamp "Kept · town · month year" in place of the town line.
  keptAt?: number; stampFresh?: boolean;
}) {
  const s = width / CARD_W;
  const craft = CRAFTS[d.kind] ?? CRAFTS.other;
  const ar = t.langCode === "en";
  // One name is enough: a family may give only Arabic or only English. Each place falls back to the other.
  const nameAr = arOf(d);
  const nameEn = enOf(d);
  const hasEn = !!d.name?.trim();
  const hasAr = !!d.nameAr?.trim();
  const shown = ar ? nameAr : nameEn;
  // The line's direction follows its first letter, so "Sidr honey / عسل سدر" keeps its slash in the middle.
  const lineAr = !!d.line && /^[^A-Za-z\u0600-\u06FF]*[\u0600-\u06FF]/.test(d.line);
  const rangeEn = rangeText(d.months, EN.months, EN.rangeSep, EN.allYear, EN.askMe);
  const rangeAr = rangeText(d.months, AR.monthsLong, AR.rangeSep, AR.allYear, AR.askMe);
  const flip = decorative || !onFlip ? undefined : onFlip;
  // A family with two seasons can need two lines for the season line; the family's own line then moves down
  // one line and gives up one line, so nothing overlaps (widths measured for Instrument Sans 600 / Plex Arabic).
  const seasEn = `${EN.kinds[d.kind]} · ${rangeEn}`;
  const seasAr = `${AR.kinds[d.kind]} · ${rangeAr}`;
  const twoLineSeason = seasonTwoLines(d);
  const aria = ariaLabel ?? fill(t.cardAria, { name: shown });
  const town = `${EN.towns[d.town]} · `;
  const liftRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  useTilt(liftRef, hostRef, tilt && !decorative, deviceTilt);
  const stamp = mode === "screen" && keptAt ? stampLines(d.town, keptAt) : null;
  const stampRef = useRef<HTMLDivElement>(null);
  // M11: the stamp strikes once, the moment the card is kept; static on every later view.
  useEffect(() => {
    if (!stampFresh || !stampRef.current) return;
    springAnimate(stampRef.current, [{ transform: "rotate(-2deg) scale(1.35)", opacity: 0 }, { transform: "rotate(-2deg) scale(1)", opacity: 1 }], SPRING.stamp, { fadeOnReduce: true });
  }, [stampFresh]);
  // M4: the season ring draws in after a flip the visitor made lands (not on first paint).
  const [draw, setDraw] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setDraw(flipped);
  }, [flipped]);

  const back =
    mode === "print" ? (
      <div className="bp">
        <div><SeasonRing months={d.months} color={craft.ring} size={96} t={EN} center="range" /></div>
        <div className="info">
          {hasEn && <div className="bn" style={{ fontSize: 22, lineHeight: "24px" }}>{d.name}</div>}
          {(hasAr || !hasEn) && <div className="lbl" lang="ar" style={{ fontFamily: "var(--f-card-ar)", fontStretch: "75%", fontWeight: 700, fontSize: 16, lineHeight: "20px", color: "#26170e", direction: "rtl", textAlign: "left" }}>{nameAr}</div>}
          <div className="val" style={{ marginTop: 4 }}>{EN.kinds[d.kind]} · {rangeEn}</div>
          {d.phone && (
            <div className="pr">WhatsApp · <span lang="ar">واتساب</span> <b className="ph">{d.phone.startsWith("971") ? "0" + d.phone.slice(3, 5) + " " + d.phone.slice(5, 8) + " " + d.phone.slice(8) : "+" + d.phone}</b></div>
          )}
        </div>
        <div className="pfoot">
          <span>{EN.scanHint} · <span lang="ar">{AR.scanHint}</span></span>
          <span style={{ whiteSpace: "nowrap" }}>baqi · <span lang="ar">باقي</span></span>
        </div>
      </div>
    ) : (
      <div className="bp" dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
        {flip && <button type="button" className="hit" aria-label={aria} onClick={flip} tabIndex={flipped ? 0 : -1} />}
        <div style={{ pointerEvents: "none" }}><SeasonRing months={d.months} color={craft.ring} size={96} t={t} /></div>
        <div className="info">
          <div className="bn">{shown}</div>
          <div className="lbl">{d.town === "other" ? t.region : `${t.towns[d.town]} · ${t.region}`}</div>
          <div className="lbl" style={{ marginTop: 4 }}>{t.seasonLbl}</div>
          <div className="val">{ar ? rangeAr : rangeEn}</div>
          <div className="lbl">{t.kinds[d.kind]}</div>
        </div>
        {!decorative && (orderHref || onRemind) ? (
          <div className="acts">
            {orderHref ? (
              <a className="wa" href={orderHref} target="_blank" rel="noopener" onClick={onOrder} tabIndex={flipped ? 0 : -1}>{t.orderShort}</a>
            ) : <span aria-hidden="true" style={{ visibility: "hidden" }} />}
            {/* On the list: plain copy on the card, not a second button (the real one sits under the card). */}
            {onRemind && (listed ? (
              <span className="on">{t.onTheList}</span>
            ) : (
              <button type="button" onClick={onRemind} tabIndex={flipped ? 0 : -1}>{t.remindMe}</button>
            ))}
          </div>
        ) : null}
      </div>
    );

  return (
    <div ref={hostRef} className={`cw ${className ?? ""}`} style={{ width, height: CARD_H * s }} aria-hidden={decorative || undefined} data-slug={d.slug}>
      <div className={`card ${craft.cls}${flipped ? " flipped" : ""}${closed ? " closed" : ""}${draw ? " ring-draw" : ""}${twoLineSeason ? " seas2" : ""}`} style={{ transform: `scale(${s})`, ["--s" as string]: s }}>
        <div className="lift" ref={liftRef}>
        <div className="in">
          <div className="f" inert={flipped || undefined} aria-hidden={flipped || undefined}>
            {flip && <button type="button" className="hit" aria-label={aria} onClick={flip} />}
            <Material kind={d.kind} />
            <div className="names" style={{ ["--nm" as string]: `${nameSize(d)}px` }}>
              {/* Only one name: it takes the whole line, on its own side. */}
              {(hasEn || !hasAr) && <div className="en" lang="en" style={hasAr ? undefined : { gridColumn: "1 / -1" }}>{nameEn}</div>}
              {hasAr && <div className="arn" lang="ar" style={hasEn ? undefined : { gridColumn: "1 / -1" }}>{nameAr}</div>}
            </div>
            <div className="seas">
              <span lang="en">{seasEn}</span>
              <span className="sa" lang="ar">{seasAr}</span>
            </div>
            {d.line && <div className={`craft${twoLineSeason ? " low" : ""}`} dir={lineAr ? "rtl" : "ltr"} lang={lineAr ? "ar" : "en"}>{d.line}</div>}
            {stamp ? (
              <div className="kmark" ref={stampRef} data-testid="stamp">
                <span lang="en">{stamp.en}</span>
                <span lang="ar">{stamp.ar}</span>
              </div>
            ) : (
              <div className="town" lang="en">{town}<span lang="ar">{AR.towns[d.town]}</span></div>
            )}
            <div className="qrt"><Qr text={qrUrl} size={64} label={`QR: ${nameEn}`} /></div>
            <div className="edge" />
          </div>
          {/* The hidden side is inert AND aria-hidden: some screen readers and test tools ignore inert alone. */}
          <div className="b" inert={!flipped || undefined} aria-hidden={!flipped || undefined}>{back}</div>
        </div>
        {tilt && <div className="sheen" aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
}

// The mini card in the wallet tray.
export function MiniCard({ d, href, isNew }: { d: CardData; href?: string; isNew?: boolean }) {
  const craft = CRAFTS[d.kind] ?? CRAFTS.other;
  const inner = (
    <>
      <div className="f"><Material kind={d.kind} /></div>
      {d.name?.trim() ? <span className="me" lang="en">{d.name}</span> : <span className="me" aria-hidden="true" />}
      {(d.nameAr?.trim() || !d.name?.trim()) && <span className="ma" lang="ar">{arOf(d)}</span>}
      <span className="edge" />
    </>
  );
  const cls = `mini ${craft.cls}${isNew ? " new" : ""}`;
  const style = { color: craft.mini };
  return href ? <a className={cls} style={style} href={href} aria-label={enOf(d)}>{inner}</a> : <div className={cls} style={style} aria-label={enOf(d)}>{inner}</div>;
}

// A swatch of the family's material, for lists.
export function Swatch({ kind }: { kind: Kind }) {
  return <div className={`sw ${CRAFTS[kind]?.cls ?? "k-plain"}`} aria-hidden="true"><div className="f"><Material kind={kind} /></div></div>;
}

// The plait counter: one strand per kept card. It replaces a number on public screens.
export function PlaitCount({ n, h = 16, label }: { n: number; h?: number; label: string }) {
  if (n <= 0) return null;
  const col = 8;
  const strands = [];
  for (let c = 0; c < n; c++) {
    const x = c * col, dyed = c % 4 === 2, w = col / 2;
    strands.push(
      <g key={c}>
        <path d={`M${x} 0h${w}l${w} 6h-${w}z`} fill={dyed ? "#7a2b1f" : c % 2 ? "#e0c58a" : "#ead39c"} stroke="#9a7b3f" strokeWidth={0.4} />
        <path d={`M${x + w} 6h${w}l-${w} 6h-${w}z`} fill={dyed ? "#5e2017" : c % 2 ? "#c4a463" : "#cfb071"} stroke="#9a7b3f" strokeWidth={0.4} />
      </g>,
    );
  }
  return (
    <svg width={n * col} height={h} viewBox={`0 0 ${n * col} 12`} preserveAspectRatio="none" role="img" aria-label={label} style={{ direction: "ltr", flex: "none" }}>
      <rect width={n * col} height={12} fill="#b8975a" />
      {strands}
    </svg>
  );
}

// M12 Keep, part 1: a khoos plait runs round the card's edge. Two strands in the family's own leaf colours,
// drawn on (760 ms, the second 90 ms behind), then they settle into the 9/6 plait. Reduced motion: a 200 ms fade.
export const PLAIT_MS = 850;
export function KeepPlait({ kind, width = CARD_W }: { kind: Kind; width?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const s = width / CARD_W;
  const w = width, h = CARD_H * s, pad = 6, sw = 5, r = 12 * s + 2.5;
  const [a, b] = (CRAFTS[kind] ?? CRAFTS.other).plait;
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (reducedMotion()) { svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }); return; }
    svg.querySelectorAll("rect").forEach((el, i) => {
      const L = el.getTotalLength();
      el.animate([{ strokeDasharray: `0 ${L}` }, { strokeDasharray: `${L} 0`, offset: 0.85 }, { strokeDasharray: "9 6" }], { duration: 760, delay: i * 90, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "both" });
    });
  }, []);
  return (
    <svg ref={ref} className="keep-plait" width={w + pad * 2} height={h + pad * 2} viewBox={`0 0 ${w + pad * 2} ${h + pad * 2}`} aria-hidden="true"
      style={{ position: "absolute", left: -pad, top: -pad, zIndex: 2, pointerEvents: "none", overflow: "visible" }}>
      {[a, b].map((c, i) => (
        <rect key={i} x={pad - sw / 2} y={pad - sw / 2} width={w + sw} height={h + sw} rx={r} fill="none" stroke={c} strokeWidth={sw} strokeDasharray="9 6" strokeDashoffset={i ? 7.5 : 0} />
      ))}
    </svg>
  );
}

// M13 Paper to phone: the printed card's face, cream card stock with the names in ink and the same QR.
// It sits over the screen card while the card lifts off the paper, then fades into the card's own colours.
export function PaperFace({ d, width = CARD_W, qrUrl }: { d: CardData; width?: number; qrUrl: string }) {
  const s = width / CARD_W;
  return (
    <div className="paper-face" aria-hidden="true" style={{ width, height: CARD_H * s }}>
      <div className="card pf-in" style={{ transform: `scale(${s})` }}>
        <div className="names" style={{ ["--nm" as string]: `${nameSize(d)}px` }}>
          {d.name?.trim() && <div className="en" lang="en">{enOf(d)}</div>}
          {(d.nameAr?.trim() || !d.name?.trim()) && <div className="arn" lang="ar">{arOf(d)}</div>}
        </div>
        <div className="seas">
          <span lang="en">{EN.kinds[d.kind]} · {rangeText(d.months, EN.months, EN.rangeSep, EN.allYear, EN.askMe)}</span>
          <span className="sa" lang="ar">{AR.kinds[d.kind]} · {rangeText(d.months, AR.monthsLong, AR.rangeSep, AR.allYear, AR.askMe)}</span>
        </div>
        <div className="town" lang="en">{EN.towns[d.town]} · <span lang="ar">{AR.towns[d.town]}</span></div>
        <div className="qrt"><Qr text={qrUrl} size={64} label="" /></div>
        <div className="edge" />
      </div>
    </div>
  );
}
