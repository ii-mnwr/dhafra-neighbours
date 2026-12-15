"use client";
import Link from "next/link";
import { useState } from "react";
import { TopBar } from "@/components/TopBar";
import { SaduBand } from "@/components/Sadu";
import { MakerForm, emptyForm, type FormValue } from "@/components/MakerForm";
import { useI18n } from "@/lib/i18n";

export default function NewMaker() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ slug: string; key: string } | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit(v: FormValue) {
    setBusy(true);
    setError("");
    const r = await fetch("/api/makers", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(v) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok) return setError(t.errors[j?.error] ?? t.errors.body);
    localStorage.setItem(`bq-key-${j.slug}`, j.key);
    setDone(j);
  }

  if (done) {
    const link = `${location.origin}/m/${done.slug}/edit?k=${done.key}`;
    return (
      <>
        <TopBar back="/" />
        <main className="wrap" style={{ paddingBlock: "28px 64px" }}>
          <section className="sheet done-card">
            <div style={{ display: "flex", justifyContent: "center" }}><SaduBand blocks={3} filled={3} cell={5} tone="date" /></div>
            <h1 className="h1" style={{ fontSize: 36 }}>{t.createdTitle}</h1>
            <p className="lede">{t.keepLink}</p>
            <p className="small" dir="ltr" style={{ wordBreak: "break-all", background: "var(--bg)", padding: 10, borderRadius: 4, border: "1px solid var(--line)" }}>{link}</p>
            <button className="btn ghost" onClick={async () => { await navigator.clipboard?.writeText(link); setCopied(true); }}>{copied ? t.copied : t.copy}</button>
            <Link className="btn" style={{ marginTop: 10 }} href={`/m/${done.slug}/edit?k=${done.key}`}>{t.openBoard}</Link>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar back="/" />
      <main className="wrap" style={{ paddingBlock: "24px 64px" }}>
        <h1 className="h1" style={{ fontSize: "clamp(30px,7vw,44px)" }}>{t.newTitle}</h1>
        <p className="lede">{t.newLede}</p>
        <MakerForm initial={emptyForm} busy={busy} submitLabel={busy ? t.creating : t.create} error={error} onSubmit={submit} />
      </main>
    </>
  );
}
