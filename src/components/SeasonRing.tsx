import { rangeText, season } from "@/lib/season";
import { fill, type Dict } from "@/lib/i18n";
import { ringFill, RING_SURFACES } from "@/lib/brand";

// Twelve segments, one per month, clockwise from January at the top, like a clock. Never mirrored.
// Filled segments are the family's months in their material colour; the dot marks this month.
export function SeasonRing({ months, color, size, t, labels = false, center = "status", tone = "paper" }: {
  months: boolean[]; color: string; size: number; t: Dict; labels?: boolean; center?: "status" | "range" | "none"; tone?: "paper" | "ground";
}) {
  const now = new Date().getMonth();
  const c = size / 2, pad = labels ? 24 : 2, R = c - pad, w = labels ? 20 : Math.max(8, size * 0.12), r = R - w;
  const P = (a: number, rr: number) => [+(c + rr * Math.cos(a)).toFixed(2), +(c + rr * Math.sin(a)).toFixed(2)]; // rounded: server and client must agree
  // Track and filled colours per surface. On a ground they follow the theme through CSS variables.
  const off = tone === "paper" ? RING_SURFACES.paper.track : "var(--ring-track)";
  const fillStyle = tone === "paper"
    ? { fill: ringFill(color, "paper") }
    : ({ fill: "var(--ring-fill)", ["--rf-sabkha" as string]: ringFill(color, "sabkha"), ["--rf-mudbrick" as string]: ringFill(color, "mudbrick") } as React.CSSProperties);
  const fg = tone === "paper" ? "#26170e" : "var(--ring-tx)";
  const mu = tone === "paper" ? "#6b5644" : "var(--ring-mu)";
  const ar = t.langCode === "en"; // the Arabic dictionary's switch points to English
  const ff = ar ? "var(--f-text-ar)" : "var(--f-text)";
  const range = rangeText(months, t.monthsLong, t.rangeSep, t.allYear, t.askMe);
  const segs = [];
  for (let i = 0; i < 12; i++) {
    const a0 = ((-90 + i * 30 + 1.6) * Math.PI) / 180, a1 = ((-90 + (i + 1) * 30 - 1.6) * Math.PI) / 180;
    const [x0, y0] = P(a0, R), [x1, y1] = P(a1, R), [x2, y2] = P(a1, r), [x3, y3] = P(a0, r);
    const d = `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 0 0 ${x3} ${y3}Z`;
    // Filled months carry an ink edge; empty months a faint one, so the track reads on every ground.
    segs.push(months[i]
      ? <path key={i} d={d} className="ring-fill ring-seg" style={{ ...fillStyle, ["--i" as string]: i } as React.CSSProperties} stroke="#26170e" strokeWidth={1} strokeOpacity={0.9} />
      : <path key={i} d={d} style={{ fill: off }} stroke="#26170e" strokeWidth={0.75} strokeOpacity={tone === "paper" ? 0.15 : 0.3} />);
    if (labels) {
      const [lx, ly] = P(((-90 + i * 30 + 15) * Math.PI) / 180, R + 12);
      // Month initials in English; Western digits in Arabic, where several months share a first letter.
      segs.push(<text key={`l${i}`} x={lx} y={ly + 4} textAnchor="middle" style={{ fontFamily: "var(--f-text)", fontSize: 12, fontWeight: i === now ? 700 : 500, fill: i === now ? fg : mu }}>{ar ? i + 1 : t.months[i][0]}</text>);
    }
  }
  const [mx, my] = P(((-90 + now * 30 + 15) * Math.PI) / 180, r - 6);
  let mid = null;
  if (center === "status") {
    const s = season(months, now);
    const big = s.kind === "all" ? t.ringAll : s.kind === "now" ? t.ringNow : s.kind === "next" ? t.months[s.month!] : t.ringNone;
    const sm = s.kind === "all" ? t.ringAllSub : s.kind === "now" ? t.ringNowSub : s.kind === "next" ? t.ringBack : t.ringNoneSub;
    const up = s.kind === "next";
    mid = (
      <>
        <text x={c} y={up ? c + 14 : c + 2} textAnchor="middle" style={{ fontFamily: ff, fontWeight: 700, fontSize: ar ? 15 : 15, fill: fg }}>{big}</text>
        <text x={c} y={up ? c - 6 : c + 18} textAnchor="middle" style={{ fontFamily: ff, fontSize: ar ? 12 : 11, fill: mu }}>{sm}</text>
      </>
    );
  } else if (center === "range") {
    const short = rangeText(months, t.months, t.rangeSep, t.allYear, t.askMe);
    mid = (
      <>
        <text x={c} y={c + 2} textAnchor="middle" style={{ fontFamily: ff, fontWeight: 700, fontSize: Math.max(11, Math.min(labels ? 20 : 13, Math.floor((2 * r - 12) / (short.length * 0.56)))), fill: fg }}>{short}</text>
        <text x={c} y={c + (labels ? 22 : 16)} textAnchor="middle" style={{ fontFamily: ff, fontSize: 12, fill: mu }}>{t.ringRangeSub}</text>
      </>
    );
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={fill(t.ringAria, { r: range })} style={{ direction: "ltr" }}>
      {segs}
      <circle cx={mx} cy={my} r={3} style={{ fill: fg }} />
      {mid}
    </svg>
  );
}
