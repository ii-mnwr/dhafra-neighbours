import { checkKey, getCounts, getMaker, listWaiters, saveMaker } from "@/lib/store";
import { parseMaker } from "@/lib/validate";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const m = await getMaker(slug);
  if (!m) return Response.json({ error: "missing" }, { status: 404 });
  const counts = await getCounts(slug);
  const owner = await checkKey(slug, req.headers.get("x-edit-key"));
  const base = { maker: m, keeps: counts.keeps };
  if (!owner) return Response.json(base, { headers: { "cache-control": "no-store" } });
  return Response.json({ ...base, owner: true, counts, waiters: await listWaiters(slug) }, { headers: { "cache-control": "no-store" } });
}

export async function PUT(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  if (!(await checkKey(slug, req.headers.get("x-edit-key")))) return Response.json({ error: "key" }, { status: 401 });
  const m = await getMaker(slug);
  if (!m) return Response.json({ error: "missing" }, { status: 404 });
  const parsed = parseMaker(await req.json().catch(() => null));
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });
  const next = { ...m, ...parsed };
  await saveMaker(next);
  return Response.json({ maker: next });
}
