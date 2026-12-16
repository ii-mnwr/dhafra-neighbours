import { addKeepToken, bump, checkKey, getMaker, limited, removeKeepToken } from "@/lib/store";

// Visitor events: scan (first open in a browser), keep / unkeep (one per browser token), wa (WhatsApp tap),
// share (the card sent to a friend; only counted, nothing about who or to whom).
export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const busy = await limited(req, "visit");
  if (busy) return busy;
  if (!(await getMaker(slug))) return Response.json({ error: "missing" }, { status: 404 });
  const b = await req.json().catch(() => null);
  const e = String(b?.e ?? "");
  const tok = String(b?.token ?? "");
  const owner = await checkKey(slug, req.headers.get("x-edit-key"));
  if (e === "scan") {
    if (!owner) await bump(slug, "scans");
  } else if (e === "keep" || e === "unkeep") {
    if (!/^[a-z0-9]{8,40}$/.test(tok)) return Response.json({ error: "token" }, { status: 400 });
    if (e === "keep" && (await addKeepToken(slug, tok))) await bump(slug, "keeps");
    if (e === "unkeep" && (await removeKeepToken(slug, tok))) await bump(slug, "keeps", -1);
  } else if (e === "wa") {
    if (!owner) await bump(slug, "wa");
  } else if (e === "share") {
    await bump(slug, "shares");
  } else return Response.json({ error: "event" }, { status: 400 });
  return Response.json({ ok: true });
}
