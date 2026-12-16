// Baqi service worker: "My cards" opens without signal.
// The kept cards themselves live in localStorage; this keeps the app shell (pages, scripts, styles, fonts).
// - /api/*: network only, never cached (live counts, private boards).
// - /_next/static/*: cache first (file names carry a content hash). In dev (?dev=1) network first.
// - pages and other files: network first, falling back to the copy cached on the last visit.
const VERSION = "baqi-v2";
const DEV = new URL(self.location.href).searchParams.has("dev");
const WALLET = "/kept";

async function precache() {
  const cache = await caches.open(VERSION);
  const res = await fetch(WALLET, { cache: "no-store" });
  if (!res.ok) return;
  await cache.put(WALLET, res.clone());
  // The wallet's scripts, styles and fonts, read from its HTML and from its style sheets.
  // Script tags and the chunk lists inside the page's inline data both name /_next/static files.
  const html = await res.text();
  const urls = new Set([...html.matchAll(/\/_next\/static\/[^"'\\)\s<>]+/g)].map((m) => m[0].replace(/&amp;/g, "&")));
  for (const u of [...urls]) {
    if (!u.endsWith(".css")) continue;
    const css = await fetch(u).then((r) => (r.ok ? r.text() : "")).catch(() => "");
    for (const m of css.matchAll(/url\(\s*["']?([^)"']+)/g)) {
      const abs = new URL(m[1], new URL(u, self.location.origin));
      if (abs.origin === self.location.origin) urls.add(abs.pathname);
    }
  }
  await Promise.all([...urls].map((u) => fetch(u).then((r) => (r.ok ? cache.put(u, r) : null)).catch(() => null)));
}

self.addEventListener("install", (e) => {
  e.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  try {
    const res = await fetch(req);
    if (res.ok && res.type === "basic") cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreVary: true });
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // network only
  if (url.pathname.startsWith("/_next/webpack-hmr") || url.pathname.includes("__nextjs")) return;
  if (url.pathname.startsWith("/_next/static/") && !DEV) return e.respondWith(cacheFirst(req));
  e.respondWith(networkFirst(req));
});
