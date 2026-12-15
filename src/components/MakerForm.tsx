"use client";
import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Months } from "./Bits";

export type FormValue = { name: string; nameAr: string; kind: string; town: string; phone: string; line: string; photo?: string; months: boolean[]; pin?: string };
export const emptyForm: FormValue = { name: "", nameAr: "", kind: "", town: "liwa", phone: "", line: "", months: Array(12).fill(false) };

const KINDS = ["dates", "honey", "perfume", "sadu", "food", "other"] as const;
const TOWNS = ["liwa", "madinat-zayed", "ghayathi", "ruwais", "mirfa", "sila", "delma", "other"] as const;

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

export function MakerForm({ initial, busy, submitLabel, error, onSubmit, pinRequired, warn }: { initial: FormValue; busy: boolean; submitLabel: string; error?: string; onSubmit: (v: FormValue) => void; pinRequired?: boolean; warn?: (v: FormValue) => React.ReactNode }) {
  const { t } = useI18n();
  const [v, setV] = useState<FormValue>(initial);
  const file = useRef<HTMLInputElement>(null);
  const set = <K extends keyof FormValue>(k: K, val: FormValue[K]) => setV((p) => ({ ...p, [k]: val }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!busy) onSubmit(v); }}>
      <label className="field" htmlFor="nm">{t.name}</label>
      <input id="nm" className="in" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={60} required autoComplete="organization" />
      <label className="field" htmlFor="nmar">{t.nameAr}</label>
      <input id="nmar" className="in" value={v.nameAr} onChange={(e) => set("nameAr", e.target.value)} maxLength={60} dir="rtl" lang="ar" />

      <label className="field">{t.what}</label>
      <div className="kinds" role="group" aria-label={t.what}>
        {KINDS.map((k) => (
          <button type="button" key={k} className="opt" aria-pressed={v.kind === k} onClick={() => set("kind", k)}>{t.kinds[k]}</button>
        ))}
      </div>

      <label className="field" htmlFor="town">{t.town}</label>
      <select id="town" className="in" value={v.town} onChange={(e) => set("town", e.target.value)}>
        {TOWNS.map((k) => <option key={k} value={k}>{t.towns[k]}</option>)}
      </select>

      <label className="field" htmlFor="ph">{t.phone}</label>
      <input id="ph" className="in" value={v.phone} onChange={(e) => set("phone", e.target.value)} placeholder={t.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" required />

      <label className="field" htmlFor="ln">{t.line}</label>
      <textarea id="ln" className="in" rows={2} maxLength={140} value={v.line} onChange={(e) => set("line", e.target.value)} placeholder={t.linePh} />

      <label className="field">{t.seasonQ}</label>
      <p className="small muted" style={{ margin: "0 0 8px" }}>{t.seasonHint}</p>
      <Months months={v.months} editable onToggle={(i) => set("months", v.months.map((x, j) => (j === i ? !x : x)))} />

      <label className="field">{t.photo}</label>
      <p className="small muted" style={{ margin: "0 0 8px" }}>{t.photoHint}</p>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        {v.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={v.photo} alt="" style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 4 }} />
        )}
        <button type="button" className="chip" onClick={() => file.current?.click()}>{t.pickPhoto}</button>
        {v.photo && <button type="button" className="chip" onClick={() => set("photo", undefined)}>{t.removePhoto}</button>}
        <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) set("photo", await resize(f)); e.target.value = ""; }} />
      </div>

      <label className="field" htmlFor="pin">{pinRequired ? t.pin : t.pinNew}</label>
      <p className="small muted" style={{ margin: "0 0 8px" }}>{t.pinHint}</p>
      <input id="pin" className="in" value={v.pin ?? ""} onChange={(e) => set("pin", e.target.value.replace(/[^0-9٠-٩]/g, "").slice(0, 6))} inputMode="numeric" autoComplete="off" dir="ltr" style={{ maxWidth: 180, letterSpacing: "0.3em" }} required={pinRequired} minLength={4} maxLength={6} />

      {warn?.(v)}
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn" style={{ marginTop: 24 }} disabled={busy || !v.name.trim() || !v.kind || !v.phone.trim() || (pinRequired && (v.pin ?? "").length < 4)}>{submitLabel}</button>
    </form>
  );
}
