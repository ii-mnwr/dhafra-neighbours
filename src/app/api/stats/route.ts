import { getCounts, listMakers, storeKind } from "@/lib/store";

export async function GET() {
  const makers = await listMakers();
  const counts = await Promise.all(makers.map((m) => getCounts(m.slug)));
  const sum = (k: "scans" | "keeps" | "wa") => counts.reduce((a, c) => a + c[k], 0);
  return Response.json(
    { makers: makers.length, keeps: sum("keeps"), scans: sum("scans"), wa: sum("wa"), store: storeKind },
    { headers: { "cache-control": "no-store" } },
  );
}
