"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Kind, Maker, Town } from "./store";
import { AR, EN, fill } from "./i18n";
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

export async function event(slug: string, e: "scan" | "keep" | "unkeep" | "wa", token?: string) {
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
  return `${fill(AR.waMsg, { name: nameAr(m) })}\n\n${fill(EN.waMsg, { name: nameEn(m) })}`;
}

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
  return `${fill(AR.readyTpl, { name: nameAr(m), ready: AR.readyKind[m.kind], extra: xa })}\n\n${fill(EN.readyTpl, { name: nameEn(m), ready: EN.readyKind[m.kind], extra: xe })}`;
}


// "Season soon" (visitor message type 2): the brand book's second template. Same rules as readyMessage.
export function soonMessage(m: Pick<Maker, "name" | "nameAr" | "kind">, extra: string) {
  const line = extra.trim();
  const isAr = /[\u0600-\u06FF]/.test(line);
  const xa = line && isAr ? `${line}\n` : "";
  const xe = line && !isAr ? `${line}\n` : "";
  return `${fill(AR.soonTpl, { name: nameAr(m), soon: AR.soonKind[m.kind], extra: xa })}\n\n${fill(EN.soonTpl, { name: nameEn(m), soon: EN.soonKind[m.kind], extra: xe })}`;
}
