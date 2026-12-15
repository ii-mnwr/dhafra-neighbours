"use client";
import { useCallback, useEffect, useState } from "react";

export type KeptItem = { slug: string; name: string; t: number };

export function getKept(): KeptItem[] {
  try { return JSON.parse(localStorage.getItem("bq-kept") || "[]"); } catch { return []; }
}
export function setKept(list: KeptItem[]) {
  localStorage.setItem("bq-kept", JSON.stringify(list));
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
      if (r.ok) setData(await r.json());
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

export async function event(slug: string, e: "scan" | "keep" | "unkeep" | "wa") {
  try {
    await fetch(`/api/makers/${slug}/event`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ e }), keepalive: true });
  } catch {}
}
