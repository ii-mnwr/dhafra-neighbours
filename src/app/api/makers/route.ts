import { getCounts, limited, listMakers, saveMaker, setKey, setPin, uniqueSlug, type Maker } from "@/lib/store";
import { parseMaker, parsePin } from "@/lib/validate";

export async function GET() {
  const makers = await listMakers();
  const withCounts = await Promise.all(
    makers.map(async (m) => ({ slug: m.slug, name: m.name, nameAr: m.nameAr, kind: m.kind, town: m.town, months: m.months, keeps: (await getCounts(m.slug)).keeps, t: m.t })),
  );
  withCounts.sort((a, b) => b.keeps - a.keeps || b.t - a.t);
  return Response.json({ makers: withCounts }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const busy = await limited(req, "make");
  if (busy) return busy;
  const b = await req.json().catch(() => null);
  const parsed = parseMaker(b);
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });
  const pin = parsePin(b?.pin);
  if (!pin) return Response.json({ error: "pin" }, { status: 400 });
  const maker: Maker = { ...parsed, slug: await uniqueSlug(parsed.name || parsed.nameAr || ""), t: Date.now() };
  const key = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  await saveMaker(maker);
  await setKey(maker.slug, key);
  await setPin(maker.slug, pin);
  return Response.json({ slug: maker.slug, key, phone: maker.phone }, { status: 201 });
}
