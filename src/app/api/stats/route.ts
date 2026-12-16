import { getCounts, getOrders, listMakers, storeKind, sumOrders } from "@/lib/store";

export async function GET() {
  const makers = await listMakers();
  const counts = await Promise.all(makers.map((m) => getCounts(m.slug)));
  const orders = await Promise.all(makers.map((m) => getOrders(m.slug)));
  const sum = (k: "scans" | "keeps" | "wa" | "shares") => counts.reduce((a, c) => a + c[k], 0);
  return Response.json(
    { makers: makers.length, keeps: sum("keeps"), scans: sum("scans"), wa: sum("wa"), shares: sum("shares"), orders: orders.reduce((a, o) => a + sumOrders(o), 0), store: storeKind },
    { headers: { "cache-control": "no-store" } },
  );
}
