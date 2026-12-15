import { bump, getMaker } from "@/lib/store";

// Visitor events: scan (page opened from a new browser), keep / unkeep, wa (WhatsApp tap).
export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!(await getMaker(slug))) return Response.json({ error: "missing" }, { status: 404 });
  const b = await req.json().catch(() => null);
  const e = String(b?.e ?? "");
  if (e === "scan") await bump(slug, "scans");
  else if (e === "keep") await bump(slug, "keeps");
  else if (e === "unkeep") await bump(slug, "keeps", -1);
  else if (e === "wa") await bump(slug, "wa");
  else return Response.json({ error: "event" }, { status: 400 });
  return Response.json({ ok: true });
}
