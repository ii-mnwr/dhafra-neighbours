import { Redis } from "@upstash/redis";
import { createHash } from "node:crypto";

export const KINDS = ["dates", "honey", "perfume", "sadu", "food", "other"] as const;
export const TOWNS = ["liwa", "mezairaa", "madinat-zayed", "ghayathi", "ruwais", "mirfa", "sila", "delma", "other"] as const;
export type Kind = (typeof KINDS)[number];
export type Town = (typeof TOWNS)[number];

export type Maker = {
  slug: string;
  t: number;
  name: string; // English name; may be empty when the family gave only the Arabic one
  nameAr?: string;
  kind: Kind;
  town: Town;
  phone: string; // digits only, international, e.g. 9715xxxxxxxx
  line: string;
  photo?: string; // data URL
  months: boolean[]; // 12, Jan..Dec
};
// tokens: one per browser that joined with this number; any of them can leave the list.
export type Waiter = { id: string; t: number; phone: string; token?: string; tokens?: string[]; notified?: number };
export type Counts = { scans: number; keeps: number; wa: number; shares: number };
// Orders the family says came in through Baqi, one count per season round ("2026-10" = the run that began in Oct 2026).
export type Orders = Record<string, number>;

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
export const storeKind = redis ? "redis" : "memory";

type Mem = {
  makers: Map<string, Maker>;
  keys: Map<string, string>;
  pins: Map<string, string>;
  counts: Map<string, Counts>;
  waiters: Map<string, Waiter[]>;
  keepTokens: Map<string, Set<string>>;
  orders?: Map<string, Orders>;
  fails: Map<string, { n: number; until: number }>;
  rate?: Map<string, { n: number; until: number }>;
};
const g = globalThis as unknown as { __bq2?: Mem };
const mem: Mem = (g.__bq2 ??= {
  makers: new Map(),
  keys: new Map(),
  pins: new Map(),
  counts: new Map(),
  waiters: new Map(),
  keepTokens: new Map(),
  fails: new Map(),
});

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
export async function deleteMaker(slug: string) {
  if (!redis) {
    for (const k of ["makers", "keys", "pins", "counts", "waiters", "keepTokens", "fails"] as const) mem[k].delete(slug);
    mem.orders?.delete(slug);
    return;
  }
  await Promise.all([
    redis.hdel("bq:makers", slug),
    redis.hdel("bq:keys", slug),
    redis.hdel("bq:pins", slug),
    redis.del(`bq:c:${slug}`, `bq:w:${slug}`, `bq:kt:${slug}`, `bq:f:${slug}`, `bq:o:${slug}`),
  ]);
}

export async function setKey(slug: string, key: string) {
  if (!redis) return void mem.keys.set(slug, key);
  await redis.hset("bq:keys", { [slug]: key });
}
export async function getKey(slug: string): Promise<string | null> {
  const k = redis ? await redis.hget<string>("bq:keys", slug) : mem.keys.get(slug);
  return k ? String(k) : null;
}
export async function checkKey(slug: string, key: string | null) {
  if (!key) return false;
  const k = await getKey(slug);
  return !!k && k === key;
}

// Recovery PIN, stored as a salted hash.
const hashPin = (slug: string, pin: string) => createHash("sha256").update(`baqi:${slug}:${pin}`).digest("hex");
export async function setPin(slug: string, pin: string) {
  const h = hashPin(slug, pin);
  if (!redis) return void mem.pins.set(slug, h);
  await redis.hset("bq:pins", { [slug]: h });
}
export async function checkPin(slug: string, pin: string) {
  const h = redis ? await redis.hget<string>("bq:pins", slug) : mem.pins.get(slug);
  return !!h && String(h) === hashPin(slug, pin);
}

// Failed recovery tries: lock 15 minutes after 5.
const LOCK_MS = 15 * 60 * 1000;
export async function isLocked(slug: string) {
  if (!redis) {
    const f = mem.fails.get(slug);
    return !!f && f.n >= 5 && f.until > Date.now();
  }
  return Number((await redis.get<number>(`bq:f:${slug}`)) ?? 0) >= 5;
}
export async function addFail(slug: string) {
  if (!redis) {
    const f = mem.fails.get(slug);
    const fresh = !f || f.until < Date.now();
    mem.fails.set(slug, { n: fresh ? 1 : f!.n + 1, until: Date.now() + LOCK_MS });
    return;
  }
  const n = await redis.incr(`bq:f:${slug}`);
  if (n === 1 || n === 5) await redis.pexpire(`bq:f:${slug}`, LOCK_MS);
}
export async function clearFails(slug: string) {
  if (!redis) return void mem.fails.delete(slug);
  await redis.del(`bq:f:${slug}`);
}

// Light rate limit on public writes, per IP and bucket, in a fixed 10-minute window. Works for both stores.
// Buckets: "make" (new cards, recovery tries) is tight; "visit" (scans, keeps, WhatsApp taps, the season list)
// is looser, because a festival crowd on one mobile network can share an IP.
export const RATE = { make: 30, visit: 240 } as const;
const RATE_MS = 10 * 60 * 1000;
export async function rateOk(ip: string, bucket: keyof typeof RATE) {
  const limit = RATE[bucket];
  const k = `${bucket}:${ip}`;
  if (!redis) {
    const r = (mem.rate ??= new Map());
    const now = Date.now();
    if (r.size > 5000) for (const [key, v] of r) if (v.until < now) r.delete(key);
    const cur = r.get(k);
    const next = !cur || cur.until < now ? { n: 1, until: now + RATE_MS } : { n: cur.n + 1, until: cur.until };
    r.set(k, next);
    return next.n <= limit;
  }
  const n = await redis.incr(`bq:rl:${k}`);
  if (n === 1) await redis.pexpire(`bq:rl:${k}`, RATE_MS);
  return n <= limit;
}
export function clientIp(req: Request) {
  const h = req.headers;
  return (h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "local").trim().slice(0, 64);
}
// Returns a 429 response when this IP has written too often, or null to go on.
export async function limited(req: Request, bucket: keyof typeof RATE) {
  if (await rateOk(clientIp(req), bucket)) return null;
  return Response.json({ error: "busy" }, { status: 429, headers: { "retry-after": "600" } });
}

export async function getCounts(slug: string): Promise<Counts> {
  if (!redis) return { scans: 0, keeps: 0, wa: 0, shares: 0, ...mem.counts.get(slug) };
  const c = await redis.hgetall<Record<string, number>>(`bq:c:${slug}`);
  return { scans: Number(c?.scans ?? 0), keeps: Number(c?.keeps ?? 0), wa: Number(c?.wa ?? 0), shares: Number(c?.shares ?? 0) };
}
export async function bump(slug: string, field: keyof Counts, by = 1) {
  if (!redis) {
    const c = { scans: 0, keeps: 0, wa: 0, shares: 0, ...mem.counts.get(slug) };
    c[field] = Math.max(0, c[field] + by);
    mem.counts.set(slug, c);
    return;
  }
  await redis.hincrby(`bq:c:${slug}`, field, by);
}

export async function getOrders(slug: string): Promise<Orders> {
  if (!redis) return { ...mem.orders?.get(slug) };
  const o = await redis.hgetall<Record<string, number>>(`bq:o:${slug}`);
  return Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k, Number(v) || 0]));
}
export async function setOrders(slug: string, round: string, n: number) {
  if (!redis) {
    const o = (mem.orders ??= new Map());
    o.set(slug, { ...o.get(slug), [round]: n });
    return;
  }
  await redis.hset(`bq:o:${slug}`, { [round]: n });
}
export const sumOrders = (o: Orders) => Object.values(o).reduce((a, n) => a + n, 0);

// One keep per browser token. Returns true if the set changed.
export async function addKeepToken(slug: string, tok: string) {
  if (!redis) {
    const s = mem.keepTokens.get(slug) ?? new Set<string>();
    mem.keepTokens.set(slug, s);
    if (s.has(tok)) return false;
    s.add(tok);
    return true;
  }
  return (await redis.sadd(`bq:kt:${slug}`, tok)) === 1;
}
export async function removeKeepToken(slug: string, tok: string) {
  if (!redis) return mem.keepTokens.get(slug)?.delete(tok) ?? false;
  return (await redis.srem(`bq:kt:${slug}`, tok)) === 1;
}

export async function listWaiters(slug: string): Promise<Waiter[]> {
  // Oldest first: the same order as a visitor's place on the list, so the family messages the
  // person who joined first, first.
  const byJoin = (a: Waiter, b: Waiter) => a.t - b.t || a.id.localeCompare(b.id);
  if (!redis) return [...(mem.waiters.get(slug) ?? [])].sort(byJoin);
  const all = await redis.hgetall<Record<string, Waiter>>(`bq:w:${slug}`);
  return all ? Object.values(all).sort(byJoin) : [];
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

// Phone numbers. UAE mobiles: 05XXXXXXXX, 5XXXXXXXX, +9715XXXXXXXX, 009715XXXXXXXX, +971 0 5XXXXXXXX.
// Other countries only with an explicit + (or 00) and 8–14 digits. Returns digits only, e.g. 971501234567.
export function normPhone(raw: unknown): string | null {
  let s = String(raw ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  s = s.replace(/[\s().\-–]/g, "");
  let plus = false;
  if (s.startsWith("+")) { plus = true; s = s.slice(1); }
  else if (s.startsWith("00")) { plus = true; s = s.slice(2); }
  if (!/^\d+$/.test(s)) return null;
  if (!plus) {
    if (/^05\d{8}$/.test(s)) return "971" + s.slice(1);
    if (/^5\d{8}$/.test(s)) return "971" + s;
    if (/^9715\d{8}$/.test(s)) return s;
    if (/^97105\d{8}$/.test(s)) return "971" + s.slice(4);
    return null;
  }
  if (s.startsWith("971")) {
    if (s.startsWith("9710")) s = "971" + s.slice(4);
    return /^9715\d{8}$/.test(s) ? s : null;
  }
  return /^\d{8,14}$/.test(s) && !s.startsWith("0") ? s : null;
}

// Display as a UAE local number where possible.
export function localPhone(p: string) {
  return p.startsWith("971") ? "0" + p.slice(3) : "+" + p;
}

// Arabic letters to plain Latin, so a family with only an Arabic name still gets a readable link
// (عسل أم سعيد -> asl-am-said-x7k2). Rough on purpose: it is only a link, never shown as the name.
const AR_LATIN: Record<string, string> = {
  ا: "a", أ: "a", إ: "i", آ: "a", ٱ: "a", ء: "", ؤ: "u", ئ: "i", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh",
  د: "d", ذ: "dh", ر: "r", ز: "z", س: "s", ش: "sh", ص: "s", ض: "d", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f",
  ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", ة: "a", و: "w", ي: "y", ى: "a", "پ": "p", "چ": "ch", "گ": "g", "ڤ": "v",
};
export function slugify(name: string) {
  const latin = name.replace(/[\u064B-\u0652\u0640]/g, "").replace(/[\u0621-\u06FF]/g, (c) => AR_LATIN[c] ?? "");
  const base = latin
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24)
    .replace(/-$/, "");
  return (base || "maker") + "-" + Math.random().toString(36).slice(2, 6);
}

// A slug no other family has: tries a few random endings before giving up.
export async function uniqueSlug(name: string) {
  for (let i = 0; i < 8; i++) {
    const s = slugify(name);
    if (/^[a-z0-9-]{3,40}$/.test(s) && !(await getMaker(s))) return s;
  }
  return "maker-" + newId();
}
