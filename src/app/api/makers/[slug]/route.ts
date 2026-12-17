import { seasonRound } from "@/lib/season";
import { checkKey, deleteMaker, getCounts, getMaker, getOrders, listWaiters, setOrders, saveMaker, setPin } from "@/lib/store";
import { parseMaker, parsePin } from "@/lib/validate";

type Ctx = { params: Promise<{ slug: string }> };
const noStore = { "cache-control": "no-store" };

export async function GET(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const m = await getMaker(slug);
  if (!m) return Response.json({ error: "missing" }, { status: 404, headers: noStore });
  const counts = await getCounts(slug);
  const owner = await checkKey(slug, req.headers.get("x-edit-key"));
  const base = { maker: m, keeps: counts.keeps };
  if (!owner) return Response.json(base, { headers: noStore });
  return Response.json({ ...base, owner: true, counts, orders: await getOrders(slug), waiters: (await listWaiters(slug)).map((w) => ({ id: w.id, t: w.t, phone: w.phone, notified: w.notified })) }, { headers: noStore });
}

export async function PUT(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  if (!(await checkKey(slug, req.headers.get("x-edit-key")))) return Response.json({ error: "key" }, { status: 401 });
  const m = await getMaker(slug);
  if (!m) return Response.json({ error: "missing" }, { status: 404 });
  const b = await req.json().catch(() => null);
  const parsed = parseMaker(b);
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });
  if (b?.pin) {
    const pin = parsePin(b.pin);
    if (!pin) return Response.json({ error: "pin" }, { status: 400 });
    await setPin(slug, pin);
  }
  const next = { ...m, ...parsed };
  await saveMaker(next);
  // Changing the months can move this season's round to a new key: carry its orders count across, so
  // fixing a month never wipes what the family recorded.
  const was = seasonRound(m.months).key, now = seasonRound(next.months).key;
  if (was !== now) {
    const o = await getOrders(slug);
    if (o[was] && !o[now]) { await setOrders(slug, now, o[was]); await setOrders(slug, was, 0); }
  }
  return Response.json({ maker: next });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  if (!(await checkKey(slug, req.headers.get("x-edit-key")))) return Response.json({ error: "key" }, { status: 401 });
  await deleteMaker(slug);
  return Response.json({ ok: true });
}
