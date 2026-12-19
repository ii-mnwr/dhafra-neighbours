"use client";
import Link from "next/link";
import { nameIn } from "@/lib/names";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/TopBar";
import { GroundButton } from "@/components/GroundButton";
import { FamilyCard, Swatch, PlaitCount, type CardData } from "@/components/FamilyCard";
import { SeasonRing } from "@/components/SeasonRing";
import { Chip, Icon } from "@/components/Icons";
import { CRAFTS } from "@/lib/brand";
import { bySoonest, season } from "@/lib/season";
import { fill, plural, useI18n, type Dict } from "@/lib/i18n";
import { EXAMPLES, EXAMPLE_WAITERS, ex } from "@/lib/examples";
import { useOrigin } from "@/lib/client";

type Row = CardData & { slug: string; t: number };
type Stats = { makers: number; keeps: number };

function statusChip(months: boolean[], t: Dict) {
  const s = season(months);
  if (s.kind === "now") return <Chip kind="season">{t.inSeason}</Chip>;
  if (s.kind === "all") return <Chip kind="season">{t.allYear}</Chip>;
  if (s.kind === "next") return <Chip kind="wait">{fill(t.backIn, { m: t.months[s.month!] })}</Chip>;
  return <Chip kind="wait">{t.noMonths}</Chip>;
}

export default function Home() {
  const { t, lang, toggleLang } = useI18n();
  const [stats, setStats] = useState<Stats | null | "error">(null);
  const [makers, setMakers] = useState<Row[] | null>(null);
  const [sent, setSent] = useState(false);
  const [order, setOrder] = useState<string[]>(() => bySoonest(EXAMPLES.map((e, i) => ({ ...e, t: i }))).map((e) => e.id));

  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" }).then((r) => r.json()).then(setStats).catch(() => setStats("error"));
    fetch("/api/makers", { cache: "no-store" }).then((r) => r.json()).then((j) => setMakers(j.makers ?? [])).catch(() => setMakers([]));
  }, []);

  const real = makers && makers.length > 0 ? bySoonest(makers).slice(0, 3) : null;
  const keeps = stats && stats !== "error" ? stats.keeps : 0;
  const nameOf = (d: CardData) => nameIn(d, lang);

  return (
    <>
      <header className="top">
        <div className="top-in">
          <Link href="/" className="wm" aria-label="Baqi · باقي"><Wordmark /></Link>
          <nav className="j-nav" style={{ marginInlineStart: "auto" }} aria-label="Baqi">
            <a href="#how">{t.navHow}</a>
            <Link href="/new">{t.navFamilies}</Link>
          </nav>
          <div className="top-acts" style={{ marginInlineStart: 0 }}>
            <Link href="/kept" className="ctl">{t.myCards}</Link>
            <GroundButton />
            <button type="button" className="ctl" onClick={toggleLang} lang={t.langCode}>{t.lang}</button>
            <Link href="/new" className="btn s44 j-cta">{t.makeCard}</Link>
          </div>
        </div>
      </header>

      <main className="j-wrap">
        <div className="j-row">
          <div id="how">
            <h1 className="j-h1">{t.h1}</h1>
            <p className="j-other" lang={lang === "ar" ? "en" : "ar"} dir={lang === "ar" ? "ltr" : "rtl"} style={{ textAlign: "start" }}>{t.h1Other}</p>
            <p className="t14 b6 mt16" data-testid="home-for">{t.homeFor}</p>
            <p className="t16 tx2 mt8">{t.lede}</p>
            <ol className="j-steps t16">
              <li><i><Icon name="scan" size={16} /></i><span>{t.step1}</span></li>
              <li><i><Icon name="turn" size={16} /></i><span>{t.step2}</span></li>
              <li><i><Icon name="chat" size={16} /></i><span>{t.step3}</span></li>
            </ol>
            <div className="box mt24" data-testid="try">
              <h2 className="t16 b6">{t.tryTitle}</h2>
              <p className="t14 tx2 mt4">{t.tryBody}</p>
              <p className="t12 mu mt8">{t.tryNote}</p>
            </div>
            <div className="stackv mt24 j-mobile-cta">
              <Link href="/new" className="btn w">{t.makeCard}</Link>
              <Link href="/kept" className="btn o w">{t.myCards}</Link>
            </div>
          </div>

          <Scene t={t} order={order} setOrder={setOrder} />

          <section className="paper on-paper j-board" aria-label={t.mockTitle}>
            <div className="row between t12 mu" style={{ flexWrap: "wrap", gap: 8 }}><span>{t.mockTitle}</span><span>{t.towns.ghayathi}</span></div>
            <h3 className="d24 mt8">{nameOf(ex("hessa"))}</h3>
            <p className="t12 mu">{t.mockLedger}</p>
            <div className="t14 b6 mt12">{t.mockWaiting}</div>
            <ul style={{ listStyle: "none" }}>
              {EXAMPLE_WAITERS.map((p) => (
                <li key={p} className="wr">
                  <bdi className="ph">{p}</bdi>
                  <span className="fade">{sent ? <Chip kind="sent">{t.sent}</Chip> : <Chip kind="wait">{t.waiting}</Chip>}</span>
                </li>
              ))}
            </ul>
            <button type="button" className="pbtn fill w mt16" aria-pressed={sent} onClick={() => setSent((s) => !s)}>
              {sent ? t.mockSent : t.mockSend}
            </button>
            <p className="t12 mu center mt8">{t.mockNote}</p>
          </section>
        </div>

        <div className="j-band">
          <div className="center" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <SeasonRing months={ex("bukhalid").months} color={CRAFTS.dates.ring} size={168} t={t} labels center="range" tone="ground" />
            <div className="t12 mu">{t.ringCaption}</div>
          </div>
          <div>
            <h2 className="d24">{t.comingBack}</h2>
            <p className="t12 mu">{t.comingBackSub}</p>
            <div className="mt8">
              {(real ?? EXAMPLES.filter((e) => ["ummsaeed", "hessa", "bukhalid"].includes(e.id))).map((d) => {
                const body = (
                  <>
                    <Swatch kind={d.kind} />
                    <span><b className="b6">{nameOf(d)}</b><small>{t.kinds[d.kind]} · {t.towns[d.town]}</small></span>
                    <span>{statusChip(d.months, t)}</span>
                  </>
                );
                return real ? <Link key={d.slug} className="cb" href={`/m/${d.slug}`}>{body}</Link> : <div key={d.name} className="cb">{body}</div>;
              })}
            </div>
          </div>
          <div className="row" style={{ gap: 24, alignItems: "center" }} data-testid="one-number">
            {stats === null ? (
              <div aria-busy="true" style={{ minHeight: 88 }} />
            ) : keeps > 0 ? (
              <>
                <div className="big1">{keeps.toLocaleString("en")}</div>
                <div><h2 className="d24">{plural(t, t.oneNumberLbl, keeps)}</h2><p className="t16 tx2 mt8">{t.oneNumberSub}</p></div>
              </>
            ) : (
              <div><h2 className="d24">{t.oneNumberEmpty}</h2><p className="t16 tx2 mt8">{t.oneNumberEmptySub}</p></div>
            )}
          </div>
        </div>
        <p style={{ paddingBottom: 32 }}><Link className="btn q" href="/recover" style={{ paddingInline: 0 }}>{t.lostLink}</Link></p>
        <p className="t14 mu center mt24" style={{ paddingBottom: 24 }}><Link href="/about" style={{ color: "inherit" }}>{t.aboutLink}</Link></p>
      </main>
    </>
  );
}

function Scene({ t, order, setOrder }: { t: Dict; order: string[]; setOrder: (o: string[]) => void }) {
  const hessa = ex("hessa");
  const qr = useOrigin(); // example cards point at this page
  // The ring of the khoos tray the cards sit on.
  const tray = [];
  for (let i = 0; i < 14; i++) tray.push(<ellipse key={i} cx="260" cy="138" rx={240 - i * 16.5} ry={78 - i * 5.4} fill={i % 5 === 2 ? "#7a2b1f" : i % 2 ? "#cdb075" : "#dcc289"} stroke="#9a7b3f" strokeWidth=".8" />);
  const s = 0.58, peek = 80, gap = 12;
  return (
    <div className="scene-fit">
      <div className="scene">
        <svg style={{ position: "absolute", left: 0, top: 300 }} width="520" height="248" viewBox="0 0 520 248" aria-hidden="true">
          <ellipse cx="260" cy="150" rx="250" ry="88" fill="rgba(38,23,14,.35)" />
          {tray}
        </svg>
        <div style={{ position: "absolute", left: 60, top: 352, transform: "rotate(-8deg)" }} aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: i * 4, top: -i * 4, transform: "perspective(600px) rotateX(58deg)", transformOrigin: "0 100%" }}>
              <FamilyCard d={hessa} width={182} t={t} qrUrl={qr} decorative />
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 16, top: 112, transform: "rotate(-4deg)" }}>
          <FamilyCard d={hessa} width={300} t={t} qrUrl={qr} decorative />
          <div style={{ position: "absolute", left: 96, top: 176, width: 120, height: 32, background: "#6b3f22", borderRadius: 4, boxShadow: "0 8px 12px rgba(0,0,0,.45)", borderTop: "4px solid #8a5530" }} />
          <div style={{ position: "absolute", left: 144, top: -8, width: 24, height: 20, borderRadius: 4, background: "#a8a39a", border: "1px solid #7d786f" }} />
        </div>
        <span className="lab" style={{ left: 16, top: 72 }}>{t.onStall}</span>
        <span className="lab" style={{ left: 88, top: 532 }}>{t.takeOne}</span>
        <div className="phone-mock" style={{ right: 0, top: 40, transform: "rotate(5deg)" }}>
          <div className="row between" style={{ padding: "20px 12px 0" }}>
            <span className="d24" style={{ fontSize: 18, lineHeight: "24px" }}>{t.myCards}</span>
            <PlaitCount n={order.length} h={12} label={plural(t, t.keptCount, order.length)} />
          </div>
          <div className="stack" style={{ margin: "12px 0 0 4px", height: 221 * s + gap + (order.length - 2) * peek * s + 221 * s, direction: "ltr" }}>
            {order.map((id, i) => (
              <div key={id} className="slot" style={{ top: i === 0 ? 0 : 221 * s + gap + (i - 1) * peek * s, zIndex: i, left: 0 }}>
                <FamilyCard d={ex(id)} width={350 * s} t={t} qrUrl={qr} onFlip={i === 0 ? undefined : () => setOrder([id, ...order.filter((x) => x !== id)])}
                  ariaLabel={fill(t.forwardAria, { name: ex(id).name })} decorative={i === 0} />
              </div>
            ))}
          </div>
        </div>
        <span className="lab" style={{ right: 24, top: 524 }}>{t.samePhone}</span>
      </div>
    </div>
  );
}
