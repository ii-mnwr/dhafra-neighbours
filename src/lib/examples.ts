// Illustrative families for the judge page ONLY (the stall scene, the phone and the board picture).
// Baqi claims no real dataset; real families replace them in "Coming back" as soon as any exist, and
// the one number on the page is always read live. Season months: rutab Jun–Aug, sidr honey Oct–Dec.
import type { CardData } from "@/components/FamilyCard";

const M = (...m: number[]) => Array.from({ length: 12 }, (_, i) => m.includes(i));

export const EXAMPLES: (CardData & { id: string })[] = [
  { id: "ummsaeed", name: "Umm Saeed's Sidr Honey", nameAr: "عسل سدر أم سعيد", kind: "honey", town: "madinat-zayed", months: M(9, 10, 11), line: "Sidr honey from the family hives" },
  { id: "ummhamad", name: "Umm Hamad Oud", nameAr: "عود أم حمد", kind: "perfume", town: "mirfa", months: M(10, 11, 0), line: "Bukhoor and oud oil, blended at home" },
  { id: "mariam", name: "Mariam's Luqaimat", nameAr: "لقيمات مريم", kind: "food", town: "ruwais", months: M(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11), line: "Luqaimat and regag bread from her kitchen" },
  { id: "hessa", name: "Hessa's Sadu", nameAr: "سدو حصة", kind: "sadu", town: "ghayathi", months: M(1, 2), line: "Sadu cushion covers, woven to order" },
  { id: "bukhalid", name: "Bu Khalid Date Farm", nameAr: "مزرعة بو خالد للتمور", kind: "dates", town: "liwa", months: M(5, 6, 7), line: "Khenaizi and Khalas rutab from Liwa" },
];
export const ex = (id: string) => EXAMPLES.find((e) => e.id === id)!;

// The waiting list in the board picture: masked numbers, no names (the real board shows no names).
export const EXAMPLE_WAITERS = ["050 ••• 7712", "056 ••• 0934", "054 ••• 6620", "050 ••• 4471"];
