"use client";
import Link from "next/link";
import { nameIn } from "@/lib/names";
import { useEffect, useRef, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { MakerForm, emptyForm, type FormValue } from "@/components/MakerForm";
import { BoardLinkActions } from "@/components/BoardLink";
import { FamilyCard } from "@/components/FamilyCard";
import { fill, useI18n } from "@/lib/i18n";
import { useOrigin } from "@/lib/client";
import type { Maker } from "@/lib/store";

type Row = { name: string; nameAr?: string; town: string };
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

export default function NewMaker() {
  const { t, lang, toggleLang } = useI18n();
  const origin = useOrigin();
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ slug: string; key: string; phone: string; pin?: string; maker: Maker } | null>(null);
  const [existing, setExisting] = useState<Row[]>([]);
  const asked = useRef(false);

  useEffect(() => {
    fetch("/api/makers", { cache: "no-store" }).then((r) => r.json()).then((j) => setExisting(j.makers ?? [])).catch(() => {});
  }, []);
  // Arabic first: a family who has not picked a language gets the Arabic form, with English one tap away,
  // unless the phone itself is set to English.
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    if (!localStorage.getItem("bq-lang") && lang === "en" && !/^en\b/i.test(navigator.language)) toggleLang();
  }, [lang, toggleLang]);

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
    const m = await fetch(`/api/makers/${j.slug}`, { cache: "no-store" }).then((x) => x.json()).catch(() => null);
    setDone({ ...j, maker: m?.maker });
    scrollTo({ top: 0 });
  }

  const warn = (v: FormValue) => {
    const twin = existing.find((m) => m.town === v.town && ((v.name && m.name && norm(m.name) === norm(v.name)) || (v.nameAr && m.nameAr && norm(m.nameAr) === norm(v.nameAr))));
    if (!twin) return null;
    return (
      <p className="warn" role="status">
        {fill(t.dupWarn, { name: v.name || v.nameAr, town: t.towns[v.town as keyof typeof t.towns] })} <Link href="/recover">{t.recoverIt}</Link>
      </p>
    );
  };

  if (done) {
    const link = `${origin}/m/${done.slug}/edit?k=${done.key}&l=${lang}`;
    const name = done.maker ? nameIn(done.maker, lang) : "";
    return (
      <>
        <TopBar />
        <main className="wrap page">
          <h1 className="d32 mt8">{t.doneTitle}</h1>
          {done.maker && (
            <div className="row mt16" style={{ justifyContent: "center" }}>
              <FamilyCard d={done.maker} width={Math.min(350, 320)} t={t} qrUrl={`${origin}/m/${done.slug}`} decorative />
            </div>
          )}
          <p className="t16 tx2 mt16">{t.doneBody}</p>
          <p className="linkbox mt12" data-testid="board-link">{link}</p>
          {done.pin && (
            <div className="mt16" data-testid="pin-made">
              <p className="fl" style={{ marginTop: 0 }}>{t.pinMade}</p>
              <p className="pin-made"><bdi dir="ltr">{done.pin}</bdi></p>
              <p className="hint">{t.pinMadeHint}</p>
            </div>
          )}
          <div className="mt12"><BoardLinkActions link={link} phone={done.phone} name={name} /></div>
          <p className="t14 tx2 mt20" data-testid="done-next">{t.doneNext}</p>
          <Link className="btn w mt12" href={`/m/${done.slug}/edit?k=${done.key}`}>{t.openBoard}</Link>
          <Link className="btn q w mt8 acc" href={`/m/${done.slug}/print`}>{t.printLink}</Link>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar back={{ href: "/", label: t.back }} hideLang />
      <main className="wrap" style={{ paddingTop: 4 }}>
        {/* As in the concept: the title, with the language switch beside it. */}
        <div className="row between mt8">
          <h1 className="d32">{t.newTitle}</h1>
          <button type="button" className="btn o s44" onClick={toggleLang} lang={t.langCode}>{t.lang}</button>
        </div>
        <p className="t14 tx2 mt8" data-testid="new-what">{t.newWhat}</p>
        <MakerForm initial={emptyForm} busy={busy} submitLabel={busy ? t.making : t.make} error={error} onSubmit={submit} isNew warn={warn} />
      </main>
    </>
  );
}
