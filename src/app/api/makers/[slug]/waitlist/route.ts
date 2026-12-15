import { checkKey, deleteWaiter, getMaker, listWaiters, newId, normPhone, saveWaiter } from "@/lib/store";

type Ctx = { params: Promise<{ slug: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  if (!(await getMaker(slug))) return Response.json({ error: "missing" }, { status: 404 });
  const b = await req.json().catch(() => null);
  if (!b?.consent) return Response.json({ error: "consent" }, { status: 400 });
  const phone = normPhone(b?.phone);
  if (!phone) return Response.json({ error: "phone" }, { status: 400 });
  const existing = (await listWaiters(slug)).find((w) => w.phone === phone);
  if (!existing) await saveWaiter(slug, { id: newId(), t: Date.now(), phone });
  return Response.json({ ok: true }, { status: 201 });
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
