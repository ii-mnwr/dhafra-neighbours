"use client";
import Link from "next/link";
import { useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Icon } from "@/components/Icons";
import { useI18n } from "@/lib/i18n";
import { nameIn } from "@/lib/names";

export default function Recover() {
  const { t, lang } = useI18n();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [pages, setPages] = useState<{ slug: string; name: string; nameAr?: string; key: string }[] | null>(null);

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
      <TopBar back={{ href: "/", label: t.back }} />
      <main className="wrap page">
        <h1 className="d32 mt8">{t.recoverTitle}</h1>
        <p className="t14 b6 mt8" data-testid="recover-what">{t.recoverWhat}</p>
        {pages ? (
          <div className="stackv mt16">
            {pages.map((p) => (
              <Link key={p.slug} className="btn w" href={`/m/${p.slug}/edit?k=${p.key}`}>{nameIn(p, lang)}<Icon name="next" size={18} /></Link>
            ))}
          </div>
        ) : (
          <form onSubmit={go} noValidate>
            <p className="t16 tx2 mt4">{t.recoverLede}</p>
            <label className="fl" htmlFor="rp">{t.phone}</label>
            <input id="rp" className="inp" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" />
            <label className="fl" htmlFor="rpin">{t.recoverPin}</label>
            <p className="hint">{t.recoverPinWhere}</p>
            <input id="rpin" className="inp pin" value={pin} onChange={(e) => setPin(e.target.value.replace(/[^0-9٠-٩]/g, "").slice(0, 6))} inputMode="numeric" autoComplete="off" dir="ltr" />
            {err && <p className="err-msg" role="alert">{err}</p>}
            <button className="btn w mt20" disabled={busy || !phone.trim() || pin.length < 4}>{t.recoverBtn}</button>
          </form>
        )}
      </main>
    </>
  );
}
