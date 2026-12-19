"use client";
import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useOrigin } from "@/lib/client";
import type { Kind, Town } from "@/lib/store";
import { FamilyCard } from "./FamilyCard";
import { Icon } from "./Icons";

export type FormValue = { name: string; nameAr: string; kind: string; town: string; phone: string; line: string; photo?: string; months: boolean[]; pin?: string };
export const emptyForm: FormValue = { name: "", nameAr: "", kind: "", town: "liwa", phone: "", line: "", months: Array(12).fill(false) };

const KINDS = ["honey", "dates", "sadu", "perfume", "food", "other"] as const;
const TOWNS = ["liwa", "mezairaa", "madinat-zayed", "ghayathi", "ruwais", "mirfa", "sila", "delma", "other"] as const;

async function resize(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  let q = 0.82;
  let out = c.toDataURL("image/jpeg", q);
  while (out.length > 150_000 && q > 0.4) { q -= 0.1; out = c.toDataURL("image/jpeg", q); }
  return out;
}

// The card builds as the family types: name, craft, town and months go straight onto the preview.
// Only what a card needs is open: one name, craft, months, town and WhatsApp. The other-language name, the line,
// the photo and the recovery PIN fold under "More (optional)". On a new card an empty PIN is made by the server.
export function MakerForm({ initial, busy, submitLabel, error, onSubmit, isNew, warn, onCancel, top = 64 }: {
  initial: FormValue; busy: boolean; submitLabel: string; error?: string; onSubmit: (v: FormValue) => void; isNew?: boolean;
  warn?: (v: FormValue) => React.ReactNode; onCancel?: () => void; top?: number;
}) {
  const { t, lang } = useI18n();
  const origin = useOrigin();
  const [v, setV] = useState<FormValue>(initial);
  const file = useRef<HTMLInputElement>(null);
  const ar = lang === "ar";
  // Open from the start when the card already uses a folded field (editing a card with a line or a photo).
  const [more, setMore] = useState(() => !!(initial.line || initial.photo || (ar ? initial.name : initial.nameAr)));
  const set = <K extends keyof FormValue>(k: K, val: FormValue[K]) => setV((p) => ({ ...p, [k]: val }));
  // One name is enough, Arabic or English. When the button is grey, say what is still missing.
  const missing = [
    v.name.trim().length < 2 && v.nameAr.trim().length < 2 ? t.needName : null,
    !v.kind ? t.needCraft : null,
    !v.phone.trim() ? t.needPhone : null,
    // The PIN is optional, but a half-typed one (1 to 3 digits) would be refused, so say so.
    (v.pin ?? "").length > 0 && (v.pin ?? "").length < 4 ? t.needPin : null,
  ].filter((x): x is string => !!x);
  const ready = !busy && missing.length === 0;
  const nameArInput = <input id="nmar" className="inp" value={v.nameAr} onChange={(e) => set("nameAr", e.target.value)} maxLength={60} dir="rtl" lang="ar" autoComplete="organization" aria-describedby="nmhint" />;
  const nameEnInput = <input id="nm" className="inp" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={60} dir="ltr" lang="en" aria-describedby="nmhint" />;
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ready) onSubmit(v); }} noValidate>
      <div className="prev" style={{ top }} aria-label={t.previewName}>
        <FamilyCard
          d={{ name: v.name.trim() || (v.nameAr.trim() ? "" : t.previewName), nameAr: v.nameAr.trim() || (v.name.trim() ? "" : t.previewNameAr), kind: (v.kind || "other") as Kind, town: v.town as Town, months: v.months, line: v.line }}
          width={244} t={t} qrUrl={origin} decorative
        />
      </div>

      <label className="fl" htmlFor={ar ? "nmar" : "nm"}>{ar ? t.nameAr : t.name}</label>
      <p className="hint" id="nmhint">{t.oneNameHint}</p>
      {ar ? nameArInput : nameEnInput}

      <div className="fl" id="craftL">{t.craft}</div>
      <div className="opts" role="group" aria-labelledby="craftL">
        {KINDS.map((k) => (
          <button type="button" key={k} className="opt" aria-pressed={v.kind === k} onClick={() => set("kind", k)}>{t.kinds[k]}</button>
        ))}
      </div>

      <div className="fl" id="monL">{t.monthsQ}</div>
      <p className="hint">{t.monthsHint}</p>
      <div className="mgrid" role="group" aria-labelledby="monL">
        {t.months.map((m, i) => (
          <button type="button" key={i} className="opt" aria-pressed={v.months[i]} aria-label={t.monthsLong[i]} onClick={() => set("months", v.months.map((x, j) => (j === i ? !x : x)))}>{m}</button>
        ))}
      </div>

      <div className="fl" id="townL">{t.town}</div>
      <div className="opts" role="group" aria-labelledby="townL">
        {TOWNS.map((k) => (
          <button type="button" key={k} className="opt" aria-pressed={v.town === k} onClick={() => set("town", k)}>{t.towns[k]}</button>
        ))}
      </div>

      <label className="fl" htmlFor="ph">{t.phone}</label>
      <input id="ph" className="inp" value={v.phone} onChange={(e) => set("phone", e.target.value)} placeholder={t.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" required />
      <p className="hint">{t.phonePublic}</p>

      <button type="button" className="btn o w more-btn" aria-expanded={more} aria-controls="more" data-testid="more" onClick={() => setMore((x) => !x)}>
        {t.moreOpt}<Icon name="more" size={18} />
      </button>
      {more && (
        <div className="more-body" id="more">
          <label className="fl" htmlFor={ar ? "nm" : "nmar"}>{ar ? t.name : t.nameAr}</label>
          {ar ? nameEnInput : nameArInput}

          <label className="fl" htmlFor="ln">{t.line}</label>
          <textarea id="ln" className="inp" rows={2} maxLength={140} value={v.line} onChange={(e) => set("line", e.target.value)} placeholder={t.linePh} dir="auto" />

          <div className="fl">{t.photo}</div>
          <p className="hint">{t.photoHint}</p>
          <div className="row" style={{ flexWrap: "wrap" }}>
            {v.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.photo} alt="" style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 8 }} />
            )}
            <button type="button" className="btn o s44" onClick={() => file.current?.click()}>{t.pickPhoto}</button>
            {v.photo && <button type="button" className="btn q" onClick={() => set("photo", undefined)}>{t.removePhoto}</button>}
            <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) set("photo", await resize(f)); e.target.value = ""; }} />
          </div>

          <label className="fl" htmlFor="pin">{isNew ? t.pin : t.pinNew}</label>
          <p className="hint">{isNew ? t.pinAuto : t.pinHint}</p>
          <input id="pin" className="inp pin" value={v.pin ?? ""} onChange={(e) => set("pin", e.target.value.replace(/[^0-9٠-٩]/g, "").slice(0, 6))} inputMode="numeric" autoComplete="off" dir="ltr" minLength={4} maxLength={6} />
        </div>
      )}

      {warn?.(v)}
      {error && <p className="err-msg" role="alert">{error}</p>}
      <div className="foot-bar">
        <div className="stackv">
          <button className="btn w" disabled={!ready} aria-describedby={!busy && missing.length ? "missing" : undefined}>{submitLabel}</button>
          {!busy && missing.length > 0 && <p className="t12 mu" id="missing" aria-live="polite" data-testid="missing" style={{ margin: 0 }}>{t.stillNeeded} {missing.join(t.listSep)}</p>}
          {onCancel && <button type="button" className="btn q w" onClick={onCancel}>{t.cancel}</button>}
        </div>
      </div>
    </form>
  );
}
