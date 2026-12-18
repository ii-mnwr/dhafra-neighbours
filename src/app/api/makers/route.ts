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
  // The PIN is optional for the maker. Left empty, the server makes a 4-digit one and returns it once,
  // so every card can still be recovered with number + PIN. A PIN that was typed must still be valid.
  const typed = String(b?.pin ?? "").trim();
  const made = typed ? null : String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, "0");
  const pin = made ?? parsePin(typed);
  if (!pin) return Response.json({ error: "pin" }, { status: 400 });
  const maker: Maker = { ...parsed, slug: await uniqueSlug(parsed.name || parsed.nameAr || ""), t: Date.now() };
  const key = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  await saveMaker(maker);
  await setKey(maker.slug, key);
  await setPin(maker.slug, pin);
  return Response.json({ slug: maker.slug, key, phone: maker.phone, ...(made ? { pin: made } : {}) }, { status: 201 });
}
