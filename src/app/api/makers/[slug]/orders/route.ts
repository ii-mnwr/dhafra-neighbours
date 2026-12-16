import { checkKey, getMaker, getOrders, setOrders } from "@/lib/store";

// The family's own count of orders that came in through Baqi, per season round. Board key only.
export async function PUT(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!(await checkKey(slug, req.headers.get("x-edit-key")))) return Response.json({ error: "key" }, { status: 401 });
  if (!(await getMaker(slug))) return Response.json({ error: "missing" }, { status: 404 });
  const b = await req.json().catch(() => null);
  const round = String(b?.round ?? "");
  const n = Number(b?.n);
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(round)) return Response.json({ error: "round" }, { status: 400 });
  if (!Number.isInteger(n) || n < 0 || n > 99) return Response.json({ error: "n" }, { status: 400 });
  await setOrders(slug, round, n);
  return Response.json({ orders: await getOrders(slug) });
}
