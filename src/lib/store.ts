import { Redis } from "@upstash/redis";

export const KINDS = ["dates", "honey", "perfume", "sadu", "food", "other"] as const;
export const TOWNS = ["liwa", "madinat-zayed", "ghayathi", "ruwais", "mirfa", "sila", "delma", "other"] as const;
export type Kind = (typeof KINDS)[number];
export type Town = (typeof TOWNS)[number];

export type Maker = {
  slug: string;
  t: number;
  name: string;
  nameAr?: string;
  kind: Kind;
  town: Town;
  phone: string; // digits only, international, e.g. 9715xxxxxxxx
  line: string;
  photo?: string; // data URL
  months: boolean[]; // 12, Jan..Dec
};
export type PublicMaker = Omit<Maker, "phone"> & { phone: string; keeps: number };
export type Waiter = { id: string; t: number; phone: string; notified?: number };
export type Counts = { scans: number; keeps: number; wa: number };

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
export const storeKind = redis ? "redis" : "memory";

type Mem = {
  makers: Map<string, Maker>;
  keys: Map<string, string>;
  counts: Map<string, Counts>;
  waiters: Map<string, Waiter[]>;
};
const g = globalThis as unknown as { __bq?: Mem };
const mem: Mem = (g.__bq ??= { makers: new Map(), keys: new Map(), counts: new Map(), waiters: new Map() });

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export async function getMaker(slug: string): Promise<Maker | null> {
  if (!redis) return mem.makers.get(slug) ?? null;
  return (await redis.hget<Maker>("bq:makers", slug)) ?? null;
}
export async function listMakers(): Promise<Maker[]> {
  if (!redis) return [...mem.makers.values()];
  const all = await redis.hgetall<Record<string, Maker>>("bq:makers");
  return all ? Object.values(all) : [];
}
export async function saveMaker(m: Maker) {
  if (!redis) return void mem.makers.set(m.slug, m);
  await redis.hset("bq:makers", { [m.slug]: m });
}
export async function setKey(slug: string, key: string) {
  if (!redis) return void mem.keys.set(slug, key);
  await redis.hset("bq:keys", { [slug]: key });
}
export async function checkKey(slug: string, key: string | null) {
  if (!key) return false;
  const k = redis ? await redis.hget<string>("bq:keys", slug) : mem.keys.get(slug);
  return !!k && String(k) === key;
}

export async function getCounts(slug: string): Promise<Counts> {
  if (!redis) return mem.counts.get(slug) ?? { scans: 0, keeps: 0, wa: 0 };
  const c = await redis.hgetall<Record<string, number>>(`bq:c:${slug}`);
  return { scans: Number(c?.scans ?? 0), keeps: Number(c?.keeps ?? 0), wa: Number(c?.wa ?? 0) };
}
export async function bump(slug: string, field: keyof Counts, by = 1) {
  if (!redis) {
    const c = mem.counts.get(slug) ?? { scans: 0, keeps: 0, wa: 0 };
    c[field] = Math.max(0, c[field] + by);
    mem.counts.set(slug, c);
    return;
  }
  await redis.hincrby(`bq:c:${slug}`, field, by);
}

export async function listWaiters(slug: string): Promise<Waiter[]> {
  if (!redis) return mem.waiters.get(slug) ?? [];
  const all = await redis.hgetall<Record<string, Waiter>>(`bq:w:${slug}`);
  return all ? Object.values(all).sort((a, b) => b.t - a.t) : [];
}
export async function saveWaiter(slug: string, w: Waiter) {
  if (!redis) {
    const list = (mem.waiters.get(slug) ?? []).filter((x) => x.id !== w.id);
    mem.waiters.set(slug, [w, ...list]);
    return;
  }
  await redis.hset(`bq:w:${slug}`, { [w.id]: w });
}
export async function deleteWaiter(slug: string, id: string) {
  if (!redis) return void mem.waiters.set(slug, (mem.waiters.get(slug) ?? []).filter((x) => x.id !== id));
  await redis.hdel(`bq:w:${slug}`, id);
}

// Phone: accept 05x xxx xxxx, 5x..., +971 5x..., 00971...; any other country with + prefix.
export function normPhone(raw: unknown): string | null {
  let s = String(raw ?? "").replace(/[\s()-]/g, "");
  s = s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (/^05\d{8}$/.test(s)) return "971" + s.slice(1);
  if (/^5\d{8}$/.test(s)) return "971" + s;
  if (/^\+\d{8,15}$/.test(s)) return s.slice(1);
  if (/^971\d{8,9}$/.test(s)) return s;
  return null;
}

export function slugify(name: string) {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
  return (base || "maker") + "-" + Math.random().toString(36).slice(2, 6);
}
