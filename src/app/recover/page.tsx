"use client";
import Link from "next/link";
import { useState } from "react";
import { TopBar } from "@/components/TopBar";
import { useI18n } from "@/lib/i18n";

export default function Recover() {
  const { t } = useI18n();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [pages, setPages] = useState<{ slug: string; name: string; key: string }[] | null>(null);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    const r = await fetch("/api/recover", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone, pin }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (r?.ok) {
      j.pages.forEach((p: { slug: string; key: string }) => localStorage.setItem(`bq-key-${p.slug}`, p.key));
      return setPages(j.pages);
    }
    setErr(r?.status === 429 ? t.recoverLocked : r?.status === 400 ? t.recoverBad : t.recoverNoMatch);
  }

  return (
    <>
      <TopBar back="/" />
      <main className="wrap" style={{ paddingBlock: "24px 64px" }}>
        <h1 className="h1" style={{ fontSize: "clamp(30px,7vw,44px)" }}>{t.recoverTitle}</h1>
        {pages ? (
          <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
            {pages.map((p) => (
              <Link key={p.slug} className="btn" href={`/m/${p.slug}/edit?k=${p.key}`}>{p.name}</Link>
            ))}
          </div>
        ) : (
          <form onSubmit={go}>
            <p className="lede">{t.recoverLede}</p>
            <label className="field" htmlFor="rp">{t.phone}</label>
            <input id="rp" className="in" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" />
            <label className="field" htmlFor="rpin">{t.pin}</label>
            <input id="rpin" className="in" value={pin} onChange={(e) => setPin(e.target.value.replace(/[^0-9٠-٩]/g, "").slice(0, 6))} inputMode="numeric" autoComplete="off" dir="ltr" style={{ maxWidth: 180, letterSpacing: "0.3em" }} />
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn" style={{ marginTop: 20 }} disabled={busy || !phone.trim() || pin.length < 4}>{t.recoverBtn}</button>
          </form>
        )}
      </main>
    </>
  );
}
