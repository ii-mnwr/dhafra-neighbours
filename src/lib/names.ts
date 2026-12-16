// A family needs only one name: Arabic or English. These pick the right one for each place and fall back
// to the other, so a card made with only an Arabic name (or only an English one) reads well everywhere.
type Named = { name?: string; nameAr?: string };

export const nameEn = (d: Named) => d.name?.trim() || d.nameAr?.trim() || "";
export const nameAr = (d: Named) => d.nameAr?.trim() || d.name?.trim() || "";
export const nameIn = (d: Named, lang: string) => (lang === "ar" ? nameAr(d) : nameEn(d));
