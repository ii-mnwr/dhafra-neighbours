import { addFail, checkPin, clearFails, getKey, isLocked, limited, listMakers, normPhone } from "@/lib/store";
import { parsePin } from "@/lib/validate";

// Number + PIN → board link(s). Failed tries are counted per page; 5 failures lock it for 15 minutes.
export async function POST(req: Request) {
  const busy = await limited(req, "make");
  if (busy) return busy;
  const b = await req.json().catch(() => null);
  const phone = normPhone(b?.phone);
  const pin = parsePin(b?.pin);
  if (!phone || !pin) return Response.json({ error: "input" }, { status: 400 });
  const mine = (await listMakers()).filter((m) => m.phone === phone);
  if (!mine.length) return Response.json({ error: "nomatch" }, { status: 404 });
  const found: { slug: string; name: string; nameAr?: string; key: string }[] = [];
  let locked = 0;
  for (const m of mine) {
    if (await isLocked(m.slug)) { locked++; continue; }
    if (await checkPin(m.slug, pin)) {
      await clearFails(m.slug);
      const key = await getKey(m.slug);
      if (key) found.push({ slug: m.slug, name: m.name, nameAr: m.nameAr, key });
    } else await addFail(m.slug);
  }
  if (found.length) return Response.json({ pages: found });
  if (locked === mine.length) return Response.json({ error: "locked" }, { status: 429 });
  return Response.json({ error: "nomatch" }, { status: 404 });
}
