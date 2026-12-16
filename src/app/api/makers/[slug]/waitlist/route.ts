import { checkKey, deleteWaiter, getMaker, limited, listWaiters, newId, normPhone, saveWaiter } from "@/lib/store";

type Ctx = { params: Promise<{ slug: string }> };

// A visitor's own place on the list, found by the token their browser got when joining (sent as a header, so
// it stays out of URLs and logs). Returns only that: the place among people not yet messaged, or that the
// family has messaged them. Nothing about anyone else, not even how long the list is.
export async function GET(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const tok = req.headers.get("x-wait-token") ?? "";
  const noStore = { "cache-control": "no-store" };
  if (!/^[a-f0-9]{8,40}$/.test(tok)) return Response.json({ error: "token" }, { status: 400, headers: noStore });
  const all = await listWaiters(slug);
  const tokensOf = (w: (typeof all)[number]) => w.tokens ?? (w.token ? [w.token] : []);
  const me = all.find((w) => tokensOf(w).includes(tok));
  if (!me) return Response.json({ error: "missing" }, { status: 404, headers: noStore });
  if (me.notified) return Response.json({ sent: true }, { headers: noStore });
  const queue = all.filter((w) => !w.notified).sort((a, b) => a.t - b.t || a.id.localeCompare(b.id));
  return Response.json({ pos: queue.findIndex((w) => w.id === me.id) + 1 }, { headers: noStore });
}

// Visitor joins. Returns a token the visitor keeps to leave the list later.
export async function POST(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const busy = await limited(req, "visit");
  if (busy) return busy;
  if (!(await getMaker(slug))) return Response.json({ error: "missing" }, { status: 404 });
  const b = await req.json().catch(() => null);
  if (!b?.consent) return Response.json({ error: "consent" }, { status: 400 });
  const phone = normPhone(b?.phone);
  if (!phone) return Response.json({ error: "phone" }, { status: 400 });
  const token = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  const existing = (await listWaiters(slug)).find((w) => w.phone === phone);
  // Joining again (another phone, or after leaving) adds a token; earlier browsers can still leave.
  if (existing) {
    const tokens = [...(existing.tokens ?? (existing.token ? [existing.token] : [])), token].slice(-10);
    await saveWaiter(slug, { ...existing, token: undefined, tokens, notified: undefined });
  }
  else await saveWaiter(slug, { id: newId(), t: Date.now(), phone, tokens: [token] });
  return Response.json({ ok: true, phone, token }, { status: 201 });
}

// Visitor leaves: needs the number and the token from joining.
export async function DELETE(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const busy = await limited(req, "visit");
  if (busy) return busy;
  const b = await req.json().catch(() => null);
  const phone = normPhone(b?.phone);
  const w = (await listWaiters(slug)).find((x) => x.phone === phone);
  const valid = w && typeof b?.token === "string" && (w.tokens ?? (w.token ? [w.token] : [])).includes(b.token);
  if (!w || !valid) return Response.json({ error: "missing" }, { status: 404 });
  await deleteWaiter(slug, w.id);
  return Response.json({ ok: true });
}

// Owner: mark notified / un-notify / remove.
export async function PATCH(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  if (!(await checkKey(slug, req.headers.get("x-edit-key")))) return Response.json({ error: "key" }, { status: 401 });
  const b = await req.json().catch(() => null);
  const w = (await listWaiters(slug)).find((x) => x.id === b?.id);
  if (!w) return Response.json({ error: "missing" }, { status: 404 });
  if (b?.remove) {
    await deleteWaiter(slug, w.id);
    return Response.json({ ok: true });
  }
  await saveWaiter(slug, { ...w, notified: b?.notified ? Date.now() : undefined });
  return Response.json({ ok: true });
}
