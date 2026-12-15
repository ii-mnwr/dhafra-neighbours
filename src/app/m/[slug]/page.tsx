"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Months, SeasonPill, Tile } from "@/components/Bits";
import { AR, EN, fill, useI18n } from "@/lib/i18n";
import { event, getKept, getWait, keepToken, localPhone, setKept, setWait, storedKey, useJson, waLink, type WaitEntry } from "@/lib/client";
import type { Maker } from "@/lib/store";

export default function Shop() {
  const { t, lang } = useI18n();
  const slug = String(useParams().slug ?? "");
  const { data, status } = useJson<{ maker: Maker; keeps: number }>(`/api/makers/${slug}`);
  const [kept, setKeptState] = useState(false);
  const [keeps, setKeeps] = useState<number | null>(null);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [joinState, setJoinState] = useState<"idle" | "busy" | "bad" | "fail">("idle");
  const [wait, setWaitState] = useState<WaitEntry | null>(null);

  useEffect(() => {
    setKeptState(getKept().some((k) => k.slug === slug));
    setWaitState(getWait(slug));
    // The maker's own browser (it holds the edit key) does not count as a scan; the server checks the key.
    if (!localStorage.getItem(`bq-scan-${slug}`)) {
      if (!storedKey(slug)) localStorage.setItem(`bq-scan-${slug}`, "1");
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
    const tok = keepToken(slug);
    if (kept) {
      setKept(list.filter((k) => k.slug !== slug));
      setKeptState(false);
      setKeeps((n) => Math.max(0, (n ?? 1) - 1));
      event(slug, "unkeep", tok);
    } else {
      setKept([{ slug, name: m.name, t: Date.now() }, ...list.filter((k) => k.slug !== slug)]);
      setKeptState(true);
      setKeeps((n) => (n ?? 0) + 1);
      event(slug, "keep", tok);
    }
  }

  const msg = `${fill(AR.waMsgAr, { name: m.nameAr || m.name })}\n\n${fill(EN.waMsg, { name: m.name })}`;

  async function join(e: React.FormEvent) {
    e.preventDefault();
    if (joinState === "busy") return;
    setJoinState("busy");
    const r = await fetch(`/api/makers/${slug}/waitlist`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone, consent }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (r?.ok) {
      const w = { phone: j.phone, token: j.token };
      setWait(slug, w);
      setWaitState(w);
      setJoinState("idle");
      setPhone("");
    } else setJoinState(r?.status === 400 ? "bad" : "fail");
  }
  async function leave() {
    if (!wait) return;
    const r = await fetch(`/api/makers/${slug}/waitlist`, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify(wait) }).catch(() => null);
    if (r && (r.ok || r.status === 404)) {
      setWait(slug, null);
      setWaitState(null);
    } else setJoinState("fail");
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
          {wait ? (
            <>
              <p className="lede" role="status"><span>{t.onList}</span><bdi dir="ltr">({localPhone(wait.phone)})</bdi></p>
              {joinState === "fail" && <p className="err" role="alert">{t.failed}</p>}
              <button className="btn ghost" style={{ marginTop: 12 }} onClick={leave}>{t.leaveList}</button>
            </>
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

        <p className="small" style={{ marginTop: 24, display: "flex", gap: 16, flexWrap: "wrap" }}>
          <Link href="/kept">{t.myKept}</Link>
          <Link href="/recover" className="muted">{t.lostLink}</Link>
        </p>
      </main>
    </>
  );
}
