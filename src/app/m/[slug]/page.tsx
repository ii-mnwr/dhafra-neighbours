"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Months, SeasonPill, Tile } from "@/components/Bits";
import { fill, useI18n } from "@/lib/i18n";
import { event, getKept, setKept, useJson, waLink } from "@/lib/client";
import type { Maker } from "@/lib/store";

export default function Shop() {
  const { t, lang } = useI18n();
  const slug = String(useParams().slug ?? "");
  const { data, status } = useJson<{ maker: Maker; keeps: number }>(`/api/makers/${slug}`);
  const [kept, setKeptState] = useState(false);
  const [keeps, setKeeps] = useState<number | null>(null);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [joinState, setJoinState] = useState<"idle" | "busy" | "done" | "bad" | "fail">("idle");

  useEffect(() => {
    setKeptState(getKept().some((k) => k.slug === slug));
    if (!localStorage.getItem(`bq-scan-${slug}`)) {
      localStorage.setItem(`bq-scan-${slug}`, "1");
      event(slug, "scan");
    }
  }, [slug]);
  useEffect(() => { if (data) setKeeps(data.keeps); }, [data]);

  if (status === 404)
    return (<><TopBar back="/" /><main className="wrap" style={{ paddingBlock: 40 }}><p className="lede">{t.notFound}</p></main></>);
  if (!data) return (<><TopBar back="/" /><main className="wrap" style={{ paddingBlock: 40 }} aria-busy="true" /></>);

  const m = data.maker;
  const display = lang === "ar" && m.nameAr ? m.nameAr : m.name;

  function toggleKeep() {
    const list = getKept();
    if (kept) {
      setKept(list.filter((k) => k.slug !== slug));
      setKeptState(false);
      setKeeps((n) => Math.max(0, (n ?? 1) - 1));
      event(slug, "unkeep");
    } else {
      setKept([{ slug, name: m.name, t: Date.now() }, ...list.filter((k) => k.slug !== slug)]);
      setKeptState(true);
      setKeeps((n) => (n ?? 0) + 1);
      event(slug, "keep");
    }
  }

  const msg = `${fill(t.waMsgAr, { name: m.nameAr || m.name })}\n\n${fill(t.waMsg, { name: m.name })}`;

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setJoinState("busy");
    const r = await fetch(`/api/makers/${slug}/waitlist`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone, consent }) }).catch(() => null);
    if (r?.ok) setJoinState("done");
    else if (r?.status === 400) setJoinState("bad");
    else setJoinState("fail");
  }

  return (
    <>
      <TopBar back="/" />
      <main className="wrap" style={{ paddingBlock: "20px 64px" }}>
        <Tile name={display} photo={m.photo} size="lg" />
        <p className="eyebrow" style={{ marginTop: 18 }}>{t.kinds[m.kind]} · {t.towns[m.town]}</p>
        <h1 className="h1" style={{ fontSize: "clamp(32px,8vw,48px)" }}>{display}</h1>
        {m.line && <p className="lede">{m.line}</p>}
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 14 }}>
          <SeasonPill months={m.months} />
          {keeps ? <span className="small muted">{fill(t.keeps, { n: keeps })}</span> : null}
        </div>

        <section style={{ marginTop: 18 }}>
          <Months months={m.months} />
        </section>

        <button className={`btn ${kept ? "kept" : ""}`} style={{ marginTop: 24 }} onClick={toggleKeep} aria-pressed={kept}>
          {kept ? t.kept : t.keep}
        </button>
        <p className="small muted" style={{ textAlign: "center", margin: "6px 0 0" }}>{t.keptHint}</p>
        <a className="btn wa" style={{ marginTop: 12 }} href={waLink(m.phone, msg)} target="_blank" rel="noopener" onClick={() => event(slug, "wa")}>
          {t.order}
        </a>

        <section className="sheet" style={{ padding: 18, marginTop: 24 }}>
          <h2 className="h2">{t.notify}</h2>
          {joinState === "done" ? (
            <p className="lede" role="status">{fill(t.joined, { name: display })}</p>
          ) : (
            <form onSubmit={join}>
              <p className="small muted" style={{ margin: "0 0 4px" }}>{t.notifyHint}</p>
              <label className="field" htmlFor="wp">{t.yourPhone}</label>
              <input id="wp" className="in" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" />
              <label className="small" style={{ display: "flex", gap: 10, alignItems: "flex-start", marginTop: 12 }}>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: 4, width: 18, height: 18, accentColor: "var(--date)" }} />
                {t.consent}
              </label>
              {joinState === "bad" && <p className="err" role="alert">{t.badPhone}</p>}
              {joinState === "fail" && <p className="err" role="alert">{t.failed}</p>}
              <button className="btn ghost" style={{ marginTop: 14 }} disabled={!phone.trim() || !consent || joinState === "busy"}>{t.join}</button>
            </form>
          )}
        </section>

        <p className="small" style={{ marginTop: 24 }}><Link href="/kept">{t.myKept}</Link></p>
      </main>
    </>
  );
}
