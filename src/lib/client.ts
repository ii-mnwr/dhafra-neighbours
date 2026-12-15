"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type KeptItem = { slug: string; name: string; t: number };

export function getKept(): KeptItem[] {
  try { return JSON.parse(localStorage.getItem("bq-kept") || "[]"); } catch { return []; }
}
export function setKept(list: KeptItem[]) {
  localStorage.setItem("bq-kept", JSON.stringify(list));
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

export function useJson<T>(url: string | null, headers?: Record<string, string>) {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const key = headers ? JSON.stringify(headers) : "";
  const load = useCallback(async () => {
    if (!url) return;
    try {
      const r = await fetch(url, { cache: "no-store", headers: key ? JSON.parse(key) : undefined });
      setStatus(r.status);
      setData(r.ok ? await r.json() : null);
    } catch {
      setStatus(0);
    }
  }, [url, key]);
  useEffect(() => { load(); }, [load]);
  return { data, status, reload: load };
}

// Season helpers. months: 12 booleans, Jan..Dec.
export function seasonState(months: boolean[]) {
  const now = new Date().getMonth();
  const on = months.filter(Boolean).length;
  if (on === 12) return { kind: "all" as const };
  if (on === 0) return { kind: "none" as const };
  if (months[now]) return { kind: "now" as const };
  for (let i = 1; i < 12; i++) if (months[(now + i) % 12]) return { kind: "next" as const, month: (now + i) % 12 };
  return { kind: "none" as const };
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function localPhone(p: string) {
  return p.startsWith("971") ? "0" + p.slice(3) : "+" + p;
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
