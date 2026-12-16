"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TopBar, Toast } from "@/components/TopBar";
import { FamilyCard, MiniCard, PlaitCount } from "@/components/FamilyCard";
import { SeasonRing } from "@/components/SeasonRing";
import { Chip, Icon } from "@/components/Icons";
import { CRAFTS } from "@/lib/brand";
import { rangeText, season } from "@/lib/season";
import { fill, useI18n } from "@/lib/i18n";
import { event, orderMessage, getKept, getWait, keepToken, localPhone, setKept, setWait, snapshot, storedKey, useCardWidth, useJson, useOrigin, useReducedMotion, useUndo, waLink, type KeptItem, type WaitEntry } from "@/lib/client";
import type { Maker } from "@/lib/store";

export default function Shop() {
  const { t, lang } = useI18n();
  const slug = String(useParams().slug ?? "");
  const origin = useOrigin();
  const width = useCardWidth();
  const reduced = useReducedMotion();
  const { data, status } = useJson<{ maker: Maker }>(`/api/makers/${slug}`);
  const [kept, setKeptState] = useState(false);
  const [list, setList] = useState<KeptItem[]>([]);
  const [fresh, setFresh] = useState(false);
  const [flying, setFlying] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [joinState, setJoinState] = useState<"idle" | "busy" | "bad" | "fail">("idle");
  const [wait, setWaitState] = useState<WaitEntry | null>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const remindRef = useRef<HTMLElement>(null);
  const { toast, schedule } = useUndo();

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const l = getKept();
    setList(l);
    setKeptState(l.some((k) => k.slug === slug));
    setWaitState(getWait(slug));
    /* eslint-enable react-hooks/set-state-in-effect */
    // The family's own browser (it holds the board key) does not count as a scan; the server checks the key.
    if (!localStorage.getItem(`bq-scan-${slug}`)) {
      if (!storedKey(slug)) localStorage.setItem(`bq-scan-${slug}`, "1");
      event(slug, "scan");
    }
  }, [slug]);

  // Keep the saved copy of the card up to date, so the wallet works offline with today's months.
  useEffect(() => {
    if (!data?.maker) return;
    const l = getKept();
    const i = l.findIndex((k) => k.slug === slug);
    if (i >= 0) { l[i] = snapshot(data.maker, l[i].t); setKept(l); }
  }, [data, slug]);

  if (status === 404 || status === 0)
    return (<><TopBar /><main className="wrap page"><p className="t20 mt24">{t.notFound}</p><Link className="btn o w mt24" href="/kept">{t.myCards}</Link></main></>);
  if (!data) return (<><TopBar /><main className="wrap page" aria-busy="true" /></>);

  const m = data.maker;
  const shown = lang === "ar" && m.nameAr ? m.nameAr : m.name;
  const s = season(m.months);
  const range = rangeText(m.months, t.monthsLong, t.rangeSep, t.allYear, t.askMe);
  const head = s.kind === "now" ? t.inSeasonNow : s.kind === "all" ? t.allYearNow : s.kind === "next" ? fill(t.backIn, { m: t.monthsLong[s.month!] }) : t.noMonths;
  const order = waLink(m.phone, orderMessage(m));

  function toggleKeep() {
    const l = getKept();
    const tok = keepToken(slug);
    if (kept) {
      const next = l.filter((k) => k.slug !== slug);
      setKept(next); setList(next); setKeptState(false); setFresh(false);
      event(slug, "unkeep", tok);
      return;
    }
    const next = [snapshot(m), ...l.filter((k) => k.slug !== slug)];
    setKept(next);
    event(slug, "keep", tok);
    if (reduced) { setList(next); setKeptState(true); setFresh(true); return; }
    // Keep · 400 ms: the card shrinks into the tray, then the plait gains a strand.
    setFlipped(false);
    setFlying(true);
    setTimeout(() => {
      setList(next); setKeptState(true); setFresh(true);
      setFlying(false);
    }, 420);
  }

  async function join(e: React.FormEvent) {
    e.preventDefault();
    if (joinState === "busy") return;
    setJoinState("busy");
    const r = await fetch(`/api/makers/${slug}/waitlist`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone, consent }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (r?.ok) {
      const w = { phone: j.phone, token: j.token };
      setWait(slug, w); setWaitState(w); setJoinState("idle"); setPhone("");
    } else setJoinState(r?.status === 400 ? "bad" : "fail");
  }

  function leave() {
    if (!wait) return;
    const w = wait;
    setWaitState(null);
    setConsent(false);
    schedule(
      t.leftList,
      () => {
        fetch(`/api/makers/${slug}/waitlist`, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify(w), keepalive: true }).catch(() => {});
        setWait(slug, null);
      },
      () => setWaitState(w),
    );
  }

  function remind() {
    remindRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    if (!wait) setTimeout(() => phoneRef.current?.focus({ preventScroll: true }), reduced ? 0 : 400);
  }

  const nextM = s.kind === "next" ? t.months[s.month!] : null;

  return (
    <>
      <TopBar />
      <main className="wrap shop" style={{ paddingTop: 16 }}>
        <div className="row between" style={{ minHeight: 24 }}>
          <p className="t14 mu">{fill("{town} · {r}", { town: t.towns[m.town], r: t.region })}</p>
          {kept && <span className="fade"><Chip kind="sent">{t.keptChip}</Chip></span>}
        </div>
        <div style={{ position: "relative", marginTop: 12, display: "flex", justifyContent: "center" }}>
          <div className={`flyer${flying ? " gone" : ""}`}>
            <FamilyCard d={m} width={width} t={t} qrUrl={`${origin}/m/${slug}`} flipped={flipped} onFlip={() => setFlipped((f) => !f)}
              orderHref={order} onOrder={() => event(slug, "wa")} onRemind={remind} listed={!!wait} />
          </div>
        </div>
        <p className="t12 mu center mt8">{t.turnHint}</p>

        <div className="row mt16" style={{ alignItems: "center", paddingBlock: 12, borderBottom: "1px solid var(--line)" }}>
          <SeasonRing months={m.months} color={CRAFTS[m.kind].ring} size={56} t={t} center="none" tone="ground" />
          <div>
            <div className="t16 b6">{head}</div>
            <div className="t14 tx2">{t.kinds[m.kind]} · {range}</div>
          </div>
        </div>

        <div className="stackv mt16">
          <button type="button" className="btn w keep" aria-pressed={kept} onClick={toggleKeep}>
            <Icon name={kept ? "sent" : "keep"} size={20} />{kept ? t.kept : t.keep}
          </button>
          <a className="btn o w" href={order} target="_blank" rel="noopener" onClick={() => event(slug, "wa")}>
            <Icon name="chat" size={20} />{t.order}
          </a>
        </div>
        <p className="t12 mu center mt12">{kept ? t.unkeepHint : t.keepHint}</p>

        {m.photo && (
          <figure className="mt24">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.photo} alt={`${t.photoAlt}: ${shown}`} style={{ width: "100%", borderRadius: 12, aspectRatio: "4 / 3", objectFit: "cover" }} />
          </figure>
        )}

        <section ref={remindRef} id="remind" className="mt32" style={{ scrollMarginTop: 80 }}>
          {wait ? (
            <div role="status">
              <h2 className="d32">{fill(t.onListTitle, { name: shown })}</h2>
              <div className="mt8"><Chip kind="wait">{nextM ? fill(t.onListChip, { m: nextM }) : t.onListNow}</Chip></div>
              <p className="t16 tx2 mt12">{fill(t.onListBody, { name: shown })}</p>
              <div className="box mt16">
                <div className="t14 b6">{t.whoSees}</div>
                <p className="t14 tx2 mt4">{fill(t.whoSeesBody, { name: shown })} <bdi className="ph">{localPhone(wait.phone)}</bdi></p>
              </div>
              <button type="button" className="btn q w mt12" onClick={leave}>{t.leaveList}</button>
            </div>
          ) : (
            <form onSubmit={join} className="box" noValidate>
              <h2 className="d24">{t.remindTitle}</h2>
              <p className="t14 tx2 mt4">{fill(t.remindHint, { name: shown })}</p>
              <label className="fl" htmlFor="wp">{t.yourPhone}</label>
              <input ref={phoneRef} id="wp" className="inp" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" />
              <label className="check mt8">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>{t.consent}</span>
              </label>
              {joinState === "bad" && <p className="err-msg" role="alert">{t.badPhone}</p>}
              {joinState === "fail" && <p className="err-msg" role="alert">{t.failed}</p>}
              <button className="btn w mt12" disabled={!phone.trim() || !consent || joinState === "busy"}><Icon name="remind" size={20} />{t.join}</button>
            </form>
          )}
        </section>

        {(list.length > 0 || flying) && <Tray list={list} fresh={fresh ? slug : null} />}
      </main>
      <Toast toast={toast} undoLabel={t.undo} />
    </>
  );
}

function Tray({ list, fresh }: { list: KeptItem[]; fresh: string | null }) {
  const { t } = useI18n();
  const [shown, setShown] = useState<string | null>(null);
  // The new mini card drops in from above (fade only with reduced motion, via the CSS).
  useEffect(() => {
    if (!fresh) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(fresh)));
    return () => cancelAnimationFrame(id);
  }, [fresh]);
  return (
    <div className="tray" style={{ marginInline: -20 }}>
      <Link href="/kept" className="th">
        <span>{t.myCards}</span>
        <PlaitCount n={list.length} h={12} label={fill(t.keptCount, { n: list.length })} />
      </Link>
      {list.length > 0 ? (
        <div className="minis">
          {list.map((k) => (
            <MiniCard key={k.slug} href={`/m/${k.slug}`} isNew={k.slug === fresh && shown !== fresh}
              d={{ slug: k.slug, name: k.name, nameAr: k.nameAr, kind: k.kind ?? "other", town: k.town ?? "other", months: k.months ?? Array(12).fill(false) }} />
          ))}
        </div>
      ) : (
        <p className="t12 mu">{t.walletEmpty}</p>
      )}
    </div>
  );
}
