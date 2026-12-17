// Season helpers, shared by the card, the ring and the wallet. Pure: no React, no browser.
// months: 12 booleans, January first. Each maker enters their own months.

export type SeasonKind = "now" | "all" | "next" | "none";
export type Season = { kind: SeasonKind; month?: number; until: number };

export function season(months: boolean[], now = new Date().getMonth()): Season {
  const on = months.filter(Boolean).length;
  if (on === 12) return { kind: "all", until: 0 };
  if (on === 0) return { kind: "none", until: 99 };
  if (months[now]) return { kind: "now", until: 0 };
  for (let d = 1; d < 12; d++) {
    const m = (now + d) % 12;
    if (months[m]) return { kind: "next", month: m, until: d };
  }
  return { kind: "none", until: 99 };
}

// Months as runs, wrapping across the new year: Nov, Dec, Jan -> [[10, 0]].
export function runs(months: boolean[]): [number, number][] {
  const on = months.filter(Boolean).length;
  if (on === 0 || on === 12) return [];
  let start = 0;
  while (months[start]) start++; // first gap, so a run that wraps the year stays whole
  const out: [number, number][] = [];
  for (let k = 1; k <= 12; k++) {
    const i = (start + k) % 12;
    if (!months[i]) continue;
    const last = out[out.length - 1];
    if (last && last[1] === (i + 11) % 12) last[1] = i;
    else out.push([i, i]);
  }
  return out;
}

export function rangeText(months: boolean[], names: string[], sep: string, all: string, none: string) {
  const on = months.filter(Boolean).length;
  if (on === 12) return all;
  if (on === 0) return none;
  // word joiners keep a range like "Oct–Dec" on one line
  return runs(months).map(([a, b]) => (a === b ? names[a] : `${names[a]}\u2060–\u2060${names[b]}`)).join(sep);
}

// Soonest season first: in season now, then all year, then by months until the next season starts,
// then makers with no months set. Ties: the most recently kept first.
export function bySoonest<T extends { months?: boolean[]; t: number }>(items: T[], now = new Date().getMonth()): T[] {
  const rank = (x: T) => {
    if (!x.months) return [3, 99];
    const s = season(x.months, now);
    return s.kind === "now" ? [0, 0] : s.kind === "all" ? [1, 0] : s.kind === "next" ? [2, s.until] : [3, 99];
  };
  return items
    .map((x) => ({ x, r: rank(x) }))
    .sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || b.x.t - a.x.t)
    .map((o) => o.x);
}

export function byRecent<T extends { t: number }>(items: T[]): T[] {
  return items.slice().sort((a, b) => b.t - a.t);
}

// Months in words, for sentences: "October to December", "من أكتوبر إلى ديسمبر".
export function rangeWords(months: boolean[], names: string[], to: string, and: string, all: string, none: string) {
  const on = months.filter(Boolean).length;
  if (on === 12) return all;
  if (on === 0) return none;
  return runs(months).map(([a, b]) => (a === b ? names[a] : to.replace("{a}", names[a]).replace("{b}", names[b]))).join(and);
}

// The season round a count belongs to, as "YYYY-MM": the month the run began. In season: the run we are in.
// A month before a run starts (the "season soon" message goes out then): that coming run. Otherwise the
// run that ended most recently, so a family can still add the last orders after the season closes.
// All year, or no months set: the calendar year ("YYYY-01").
export type Round = { key: string; month: number; year: number };
export function seasonRound(months: boolean[], now = new Date()): Round {
  const at = (year: number, month: number): Round => ({ key: `${year}-${String(month + 1).padStart(2, "0")}`, month, year });
  const on = months.filter(Boolean).length;
  const y = now.getFullYear(), m = now.getMonth();
  if (on === 0 || on === 12) return at(y, 0);
  // Walk back from (year, month) to the first month of its run.
  const startOf = (year: number, month: number) => {
    for (let i = 0; i < 11 && months[(month + 11) % 12]; i++) { month = (month + 11) % 12; if (month === 11) year--; }
    return at(year, month);
  };
  if (months[m]) return startOf(y, m);
  if (months[(m + 1) % 12]) return m === 11 ? at(y + 1, 0) : at(y, m + 1);
  // Out of season: the round is the NEXT run (a Feb–Mar card in December is the coming February, not the last
  // one), so orders taken before the season count for that season.
  for (let d = 2; d < 12; d++) {
    const mo = (m + d) % 12;
    if (months[mo]) return at(mo < m ? y + 1 : y, mo);
  }
  return at(y, 0);
}
