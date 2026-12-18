"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Kind, Maker, Town } from "./store";
import { season } from "./season";
import { AR, EN, fill, type Dict } from "./i18n";
import { nameAr, nameEn } from "./names";

// A kept card carries a copy of the card, so the wallet and the WhatsApp order work offline.
export type KeptItem = { slug: string; name: string; t: number; nameAr?: string; kind?: Kind; town?: Town; phone?: string; months?: boolean[]; line?: string };

export function getKept(): KeptItem[] {
  try { return JSON.parse(localStorage.getItem("bq-kept") || "[]"); } catch { return []; }
}
export function setKept(list: KeptItem[]) {
  localStorage.setItem("bq-kept", JSON.stringify(list));
  window.dispatchEvent(new Event("bq-kept"));
}
export function snapshot(m: Maker, t = Date.now()): KeptItem {
  return { slug: m.slug, name: m.name, nameAr: m.nameAr, kind: m.kind, town: m.town, phone: m.phone, months: m.months, line: m.line, t };
}

// One random token per browser per maker, so a keep is counted once and only a real keep can be undone.
export function keepToken(slug: string) {
  const k = `bq-kt-${slug}`;
  let t = localStorage.getItem(k);
  if (!t) { t = crypto.randomUUID().replace(/-/g, ""); localStorage.setItem(k, t); }
  return t;
}

export type WaitEntry = { phone: string; token: string };
export function getWait(slug: string): WaitEntry | null {
  try { return JSON.parse(localStorage.getItem(`bq-wait-${slug}`) || "null"); } catch { return null; }
}
export function setWait(slug: string, w: WaitEntry | null) {
  if (w) localStorage.setItem(`bq-wait-${slug}`, JSON.stringify(w));
  else localStorage.removeItem(`bq-wait-${slug}`);
}

export function storedKey(slug: string) {
  return localStorage.getItem(`bq-key-${slug}`);
}

export function useJson<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const load = useCallback(async () => {
    if (!url) return;
    try {
      const r = await fetch(url, { cache: "no-store" });
      setStatus(r.status);
      setData(r.ok ? await r.json() : null);
    } catch {
      setStatus(0);
    }
  }, [url]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);
  return { data, status, reload: load };
}

// The page's origin, for QR codes. Empty on the server, so the first client render matches.
const noop = () => () => {};
export function useOrigin() {
  return useSyncExternalStore(noop, () => location.origin, () => "");
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function localPhone(p: string) {
  return p.startsWith("971") ? "0" + p.slice(3, 5) + " " + p.slice(5, 8) + " " + p.slice(8) : "+" + p;
}

// The quiet form on the board list: "050 ••• 7712". The full number shows when the row is opened.
export function maskPhone(p: string) {
  const l = localPhone(p).replace(/\s/g, "");
  return `${l.slice(0, 3)} ••• ${l.slice(-4)}`;
}

// A phone number inside running text: isolated left-to-right, so it never reverses in Arabic.
export function phoneInText(p: string) {
  return "\u2066" + localPhone(p) + "\u2069";
}

export async function event(slug: string, e: "scan" | "keep" | "unkeep" | "wa" | "share", token?: string) {
  const k = storedKey(slug);
  try {
    await fetch(`/api/makers/${slug}/event`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(k ? { "x-edit-key": k } : {}) },
      body: JSON.stringify({ e, token }),
      keepalive: true,
    });
  } catch {}
}

export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

// Undo toast: runs `commit` after `ms` unless undone.
export function useUndo(ms = 6000) {
  const [toast, setToast] = useState<{ label: string; undo: () => void } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<(() => void) | null>(null);
  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    pending.current?.();
    pending.current = null;
    timer.current = null;
  }, []);
  useEffect(() => () => flush(), [flush]);
  // Closing the page or switching apps during the undo window commits at once (a removal must never be lost
  // because the page went away before the toast ran out). Commits use keepalive fetches.
  useEffect(() => {
    const now = () => { if (pending.current) { flush(); setToast(null); } };
    const vis = () => { if (document.visibilityState === "hidden") now(); };
    window.addEventListener("pagehide", now);
    document.addEventListener("visibilitychange", vis);
    return () => { window.removeEventListener("pagehide", now); document.removeEventListener("visibilitychange", vis); };
  }, [flush]);
  const schedule = useCallback((label: string, commit: () => void, revert: () => void) => {
    flush();
    pending.current = commit;
    timer.current = setTimeout(() => { pending.current?.(); pending.current = null; setToast(null); }, ms);
    setToast({
      label,
      undo: () => {
        if (timer.current) clearTimeout(timer.current);
        pending.current = null;
        revert();
        setToast(null);
      },
    });
  }, [flush, ms]);
  return { toast, schedule };
}

// The visitor's order message: Arabic first, then English, so either half reads on its own.
export function orderMessage(m: { name: string; nameAr?: string }) {
  return `${hasAr(m) ? fill(AR.waMsg, { name: nameAr(m) }) : AR.waMsgNoName}\n\n${hasEn(m) ? fill(EN.waMsg, { name: nameEn(m) }) : EN.waMsgNoName}`;
}

// Each half of a two-language message uses the family's name only when it was given in that language. A family
// with only an Arabic name gets an English half without a name (and the reverse), never a name the reader can't read.
const hasEn = (m: { name?: string }) => !!m.name?.trim();
const hasAr = (m: { nameAr?: string }) => !!m.nameAr?.trim();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// A card as wide as the phone allows, up to its true 350 px.
export function useCardWidth(max = 350, gutter = 40) {
  return useSyncExternalStore(
    (cb) => { addEventListener("resize", cb); return () => removeEventListener("resize", cb); },
    () => Math.min(max, Math.max(260, innerWidth - gutter)),
    () => max,
  );
}

// The "it's ready" message: Arabic, then English. Opens with the family's name, ends by naming its trigger.
export function readyMessage(m: Pick<Maker, "name" | "nameAr" | "kind">, extra: string) {
  // The family's own line goes into the half written in its script.
  const line = extra.trim();
  const isAr = /[\u0600-\u06FF]/.test(line);
  const xa = line && isAr ? `${line}\n` : "";
  const xe = line && !isAr ? `${line}\n` : "";
  const a = hasAr(m) ? fill(AR.readyTpl, { name: nameAr(m), ready: AR.readyKind[m.kind], extra: xa }) : fill(AR.readyTplNoName, { ready: AR.readyKind[m.kind], extra: xa });
  const e = hasEn(m) ? fill(EN.readyTpl, { name: nameEn(m), ready: EN.readyKind[m.kind], extra: xe }) : fill(EN.readyTplNoName, { ready: cap(EN.readyKind[m.kind]), extra: xe });
  return `${a}\n\n${e}`;
}


// "Season soon" (visitor message type 2): the brand book's second template. Same rules as readyMessage.
export function soonMessage(m: Pick<Maker, "name" | "nameAr" | "kind">, extra: string) {
  const line = extra.trim();
  const isAr = /[\u0600-\u06FF]/.test(line);
  const xa = line && isAr ? `${line}\n` : "";
  const xe = line && !isAr ? `${line}\n` : "";
  const a = hasAr(m) ? fill(AR.soonTpl, { name: nameAr(m), soon: AR.soonKind[m.kind], extra: xa }) : fill(AR.soonTplNoName, { soon: AR.soonKind[m.kind], extra: xa });
  const e = hasEn(m) ? fill(EN.soonTpl, { name: nameEn(m), soon: EN.soonKind[m.kind], extra: xe }) : fill(EN.soonTplNoName, { soon: cap(EN.soonKind[m.kind]), extra: xe });
  return `${a}\n\n${e}`;
}


// ---------- upgrades (Dec 2026) ----------

// The live line: one status line on a kept card, worked out when it is looked at, as an Apple Wallet pass
// updates itself. The season part is computed here from the saved months, so it works offline; the place on
// the list comes from the server when there is signal (see useListPlaces), and is left out when there is not.
export type Place = { pos?: number; sent?: boolean; gone?: string }; // gone: the token the server no longer knows
export type Live = { kind: "season" | "wait" | "sent" | "err"; text: string };
export function ordinalEn(n: number) {
  const r = new Intl.PluralRules("en", { type: "ordinal" }).select(n);
  return n + (({ one: "st", two: "nd", few: "rd" } as Record<string, string>)[r] ?? "th");
}
export function liveLine(k: { months?: boolean[] }, t: Dict, o: { listed?: boolean; place?: Place | null; closed?: boolean; now?: Date } = {}): Live {
  const { listed = false, place, closed = false, now = new Date() } = o;
  if (closed) return { kind: "err", text: t.closedChip };
  const s = season(k.months ?? Array(12).fill(false), now.getMonth());
  if (listed && place?.sent) return { kind: "sent", text: t.liveSent };
  if (listed && place?.pos) return { kind: "wait", text: fill(t.liveListed, { pos: ordinalEn(place.pos), n: place.pos }) };
  if (s.kind === "now") return { kind: "season", text: t.liveNow };
  if (s.kind === "all") return { kind: "season", text: t.liveAll };
  if (listed) return { kind: "wait", text: s.kind === "next" ? fill(t.onListChip, { m: t.months[s.month!] }) : t.onListNow };
  if (s.kind === "next") return { kind: "wait", text: fill(t.backIn, { m: t.monthsLong[s.month!] }) };
  return { kind: "wait", text: t.noMonths };
}

// The visitor's own place on each list they joined. Fetched lazily after the first paint, and again when the
// page comes back into view. No signal simply leaves the season line. If the server says this phone is no longer
// on the list (the number left from another phone, or the family removed it), the saved place is dropped
// (gone), so the wallet never shows a place that no longer exists. Never cached by the service worker.
export function useListPlaces(slugs: string[]) {
  const [places, setPlaces] = useState<Record<string, Place>>({});
  const key = slugs.join(",");
  useEffect(() => {
    let off = false;
    const run = () => {
      for (const slug of key ? key.split(",") : []) {
        const w = getWait(slug);
        if (!w?.token) continue;
        fetch(`/api/makers/${slug}/waitlist`, { cache: "no-store", headers: { "x-wait-token": w.token } })
          .then(async (r) => {
            if (off) return;
            if (r.status === 404) {
              if (getWait(slug)?.token === w.token) setWait(slug, null);
              setPlaces((p) => ({ ...p, [slug]: { gone: w.token } }));
              return;
            }
            const j: Place | null = r.ok ? await r.json() : null;
            if (!off && j && (j.pos || j.sent)) setPlaces((p) => ({ ...p, [slug]: { pos: j.pos, sent: j.sent } }));
          })
          .catch(() => {});
      }
    };
    const id = setTimeout(run, 300);
    const onShow = () => { if (document.visibilityState === "visible") run(); };
    document.addEventListener("visibilitychange", onShow);
    return () => { off = true; clearTimeout(id); document.removeEventListener("visibilitychange", onShow); };
  }, [key]);
  return places;
}

// "Kept · Liwa · Dec 2026" and «حُفظت · ليوا · ديسمبر 2026»: when the card was kept and the family's town.
// Both scripts always, like the rest of the card front. Western digits in both (brand book: numbers).
export function stampLines(town: Town, t: number) {
  const d = new Date(t);
  const y = d.getFullYear(), m = d.getMonth();
  return {
    en: fill(EN.stamp, { town: EN.towns[town] ?? EN.region, date: `${EN.months[m]} ${y}` }),
    ar: fill(AR.stamp, { town: AR.towns[town] ?? AR.region, date: `${AR.monthsLong[m]} ${y}` }),
  };
}

// "Send to a friend": WhatsApp with no number opens the contact picker. Arabic half, English half, then the link.
export function giftMessage(m: { name: string; nameAr?: string; kind?: Kind; town?: Town }, link: string) {
  const kind = m.kind ?? "other", town = m.town ?? "other";
  const a = fill(hasAr(m) ? AR.giftMsg : AR.giftMsgNoName, { name: nameAr(m), kind: AR.kinds[kind], town: AR.towns[town] });
  const e = fill(hasEn(m) ? EN.giftMsg : EN.giftMsgNoName, { name: nameEn(m), kind: EN.kinds[kind], town: EN.towns[town] });
  return `${a}\n\n${e}\n\n${link}`;
}
export function giftLink(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

// The waiting list as a vCard file, so the family can add everyone and broadcast from WhatsApp Business.
// Made on the family's own phone; nothing new is sent to the server.
export function listVcf(people: { phone: string }[], name: (i: number) => string) {
  const esc = (v: string) => v.replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, " ");
  return people
    .map((w, i) => ["BEGIN:VCARD", "VERSION:3.0", `N:${esc(name(i + 1))};;;;`, `FN:${esc(name(i + 1))}`, `TEL;TYPE=CELL:+${w.phone}`, "END:VCARD"].join("\r\n"))
    .join("\r\n") + "\r\n";
}
export function download(filename: string, body: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
