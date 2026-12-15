"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { SaduBand } from "@/components/Sadu";
import { MakerForm, emptyForm, type FormValue } from "@/components/MakerForm";
import { BoardLinkActions } from "@/components/BoardLink";
import { fill, useI18n } from "@/lib/i18n";

type Row = { name: string; nameAr?: string; town: string };
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

export default function NewMaker() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ slug: string; key: string; phone: string } | null>(null);
  const [existing, setExisting] = useState<Row[]>([]);
  useEffect(() => {
    fetch("/api/makers", { cache: "no-store" }).then((r) => r.json()).then((j) => setExisting(j.makers ?? [])).catch(() => {});
  }, []);

  async function submit(v: FormValue) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    const r = await fetch("/api/makers", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(v) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    sending.current = false;
    if (!r?.ok) return setError(t.errors[j?.error] ?? t.errors.body);
    localStorage.setItem(`bq-key-${j.slug}`, j.key);
    setDone(j);
  }

  const warn = (v: FormValue) => {
    const twin = existing.find((m) => m.town === v.town && ((v.name && norm(m.name) === norm(v.name)) || (v.nameAr && m.nameAr && norm(m.nameAr) === norm(v.nameAr))));
    if (!twin) return null;
    return (
      <p className="warn" role="status">
        {fill(t.dupWarn, { name: v.name || v.nameAr, town: t.towns[v.town as keyof typeof t.towns] })} <Link href="/recover">{t.recoverIt}</Link>
      </p>
    );
  };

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
            <BoardLinkActions link={link} phone={done.phone} />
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
        <MakerForm initial={emptyForm} busy={busy} submitLabel={busy ? t.creating : t.create} error={error} onSubmit={submit} pinRequired warn={warn} />
      </main>
    </>
  );
}
