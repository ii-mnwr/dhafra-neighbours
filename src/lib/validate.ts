import { KINDS, TOWNS, normPhone, type Maker } from "./store";

export function parsePin(raw: unknown): string | null {
  const s = String(raw ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).trim();
  return /^\d{4,6}$/.test(s) ? s : null;
}

export function parseMaker(b: Record<string, unknown> | null): Omit<Maker, "slug" | "t"> | string {
  if (!b) return "body";
  // One name is enough: Arabic or English (an elderly maker may only write Arabic).
  const name = String(b.name ?? "").trim().slice(0, 60);
  const nameAr = String(b.nameAr ?? "").trim().slice(0, 60) || undefined;
  if (name.length < 2 && (nameAr?.length ?? 0) < 2) return "name";
  const phone = normPhone(b.phone);
  if (!phone) return "phone";
  const kind = (KINDS as readonly string[]).includes(String(b.kind)) ? (b.kind as Maker["kind"]) : null;
  if (!kind) return "kind";
  const town = (TOWNS as readonly string[]).includes(String(b.town)) ? (b.town as Maker["town"]) : "other";
  const months = Array.isArray(b.months) ? Array.from({ length: 12 }, (_, i) => !!(b.months as unknown[])[i]) : Array(12).fill(false);
  let photo: string | undefined;
  if (typeof b.photo === "string" && b.photo) {
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(b.photo) || b.photo.length > 160_000) return "photo";
    photo = b.photo;
  }
  return { name, nameAr, kind, town, phone, line: String(b.line ?? "").trim().slice(0, 140), photo, months };
}

