"use client";
import Link from "next/link";
import { nameIn } from "@/lib/names";
import { useParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { TopBar, Toast } from "@/components/TopBar";
import { FamilyCard, KeepPlait, MiniCard, PaperFace, PlaitCount, PLAIT_MS } from "@/components/FamilyCard";
import { SeasonRing } from "@/components/SeasonRing";
import { Chip, Icon } from "@/components/Icons";
import { CRAFTS } from "@/lib/brand";
import { rangeWords, season } from "@/lib/season";
import { SPRING, arcKeyframes, reducedMotion, springAnimate } from "@/lib/motion";
import { askDeviceTilt, canDeviceTilt } from "@/components/useTilt";
import { fill, plural, useI18n } from "@/lib/i18n";
import { download, listVcf, event, orderMessage, getKept, getWait, giftLink, giftMessage, keepToken, liveLine, localPhone, setKept, setWait, snapshot, storedKey, useCardWidth, useJson, useListPlaces, useOrigin, useReducedMotion, useUndo, waLink, type KeptItem, type WaitEntry } from "@/lib/client";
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
  // When this phone kept the card: the front then carries the "Kept" stamp. stampFresh strikes it once.
  const [keptAt, setKeptAt] = useState<number | null>(null);
  const [stampFresh, setStampFresh] = useState(false);
  const [flying, setFlying] = useState(false);
  const flyRef = useRef<HTMLDivElement>(null);
  // M12: the khoos plait round the card while a keep plays (a new key per keep, so it draws each time).
  const [plait, setPlait] = useState(0);
  const keeping = useRef(false);
  // M13: the card was opened from its printed QR for the first time on this phone: it rises off the paper.
  const [paper, setPaper] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);
  const paperFaceRef = useRef<HTMLDivElement>(null);
  const [deviceTilt, setDeviceTilt] = useState(false);
  const tiltAvailable = useSyncExternalStore(() => () => {}, () => canDeviceTilt() && !reducedMotion(), () => false);
  const [flipped, setFlipped] = useState(false);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [joinState, setJoinState] = useState<"idle" | "busy" | "bad" | "fail">("idle");
  const [wait, setWaitState] = useState<WaitEntry | null>(null);
  const [view, setView] = useState<"card" | "list">("card");
  const [asking, setAsking] = useState(false);
  const [owner, setOwner] = useState(false); // the family's own phone (it holds the board key)
  const phoneRef = useRef<HTMLInputElement>(null);
  const remindRef = useRef<HTMLElement>(null);
  const { toast, schedule } = useUndo();
  const places = useListPlaces(wait ? [slug] : []);
  // The server says this phone is no longer on the list (it left from another phone): drop the stale place.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (wait && places[slug]?.gone === wait.token) setWaitState(null); }, [places, slug, wait]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const l = getKept();
    setList(l);
    setKeptState(l.some((k) => k.slug === slug));
    setKeptAt(l.find((k) => k.slug === slug)?.t ?? null);
    setWaitState(getWait(slug));
    setOwner(!!storedKey(slug));
    // Opened from the printed sheet's QR (?src=qr): the paper-to-phone moment, once per card per phone.
    // The marker leaves the address at once, so a reload, a bookmark or a shared link never carries it.
    const q = new URLSearchParams(location.search);
    if (q.get("src") === "qr") {
      q.delete("src");
      history.replaceState(history.state, "", location.pathname + (q.size ? `?${q}` : "") + location.hash);
      if (!localStorage.getItem(`bq-paper-${slug}`)) { localStorage.setItem(`bq-paper-${slug}`, "1"); setPaper(true); }
    }
    if (location.hash === "#remind") { if (getWait(slug)) { setView("list"); setFlipped(true); } else setAsking(true); }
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

  // M13 Paper to phone: the card starts as the printed card lying tilted on the stall, then within 650 ms
  // lifts and flattens into the screen card (drawer curve) while the paper fades into the card's colours;
  // then Keep fades up. Reduced motion: the paper cross-fades into the card in place, 200 ms.
  const ready = !!data;
  useLayoutEffect(() => {
    if (!paper || !ready) return;
    const host = paperRef.current, face = paperFaceRef.current;
    if (!host || !face) { setPaper(false); return; }
    const out = "cubic-bezier(0.23, 1, 0.32, 1)";
    const rise = [...document.querySelectorAll<HTMLElement>(".pp-rise")];
    let done: Animation;
    if (reducedMotion()) {
      done = face.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: out, fill: "forwards" });
      rise.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: out, fill: "backwards" }));
    } else {
      const drawer = "cubic-bezier(0.32, 0.72, 0, 1)";
      host.animate([{ transform: "perspective(900px) translateY(36px) rotateX(35deg) rotateZ(-6deg) scale(0.9)" }, { transform: "none" }], { duration: 650, delay: 160, easing: drawer, fill: "backwards" });
      done = face.animate([{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: 650, delay: 160, easing: "linear", fill: "forwards" });
      rise.forEach((el, i) => el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 700 + i * 40, easing: out, fill: "backwards" }));
    }
    done.onfinish = () => setPaper(false);
  }, [paper, ready]);

  if (status === 404 || status === 0)
    return (<><TopBar /><main className="wrap page"><p className="t20 mt24">{status === 0 ? t.offlineCard : t.notFound}</p><p className="t14 mu mt8">{t.missingWhat}</p><Link className="btn o w mt24" href="/kept">{t.myCards}</Link><Link className="btn q w mt8" href="/">{t.cardHow}</Link></main></>);
  if (!data) return (<><TopBar /><main className="wrap page" aria-busy="true" /></>);

  const m = data.maker;
  const shown = nameIn(m, lang);
  const s = season(m.months);
  const words = rangeWords(m.months, t.monthsLong, t.rangeTo, t.rangeAnd, t.allYear, t.askMe);
  const head = s.kind === "now" ? t.inSeasonNow : s.kind === "all" ? t.allYearNow : s.kind === "next" ? fill(t.backIn, { m: t.monthsLong[s.month!] }) : t.noMonths;
  const order = waLink(m.phone, orderMessage(m));
  // The live line (worked out now): season, or the visitor's own place on the list when they joined.
  const live = liveLine(m, t, { listed: !!wait, place: places[slug] });
  const cardUrl = `${origin}/m/${slug}`;
  const gift = giftLink(giftMessage(m, cardUrl));

  function toggleKeep() {
    const l = getKept();
    const tok = keepToken(slug);
    if (kept) {
      const next = l.filter((k) => k.slug !== slug);
      setKept(next); setList(next); setKeptState(false); setFresh(false); setKeptAt(null); setStampFresh(false);
      event(slug, "unkeep", tok);
      return;
    }
    if (keeping.current) return;
    const now = Date.now();
    const next = [snapshot(m, now), ...l.filter((k) => k.slug !== slug)];
    setKept(next);
    event(slug, "keep", tok);
    localStorage.setItem("bq-front", slug); // a newly kept card is the front card of the wallet
    const strike = () => { setKeptAt(now); setStampFresh(true); };
    // M12 Keep: the plait runs round the card's edge, the Kept stamp strikes (M11), then the same card
    // flies on an arc into the tray (M5). About 1.7 s; once per keep.
    setFlipped(false);
    setPlait((p) => p + 1);
    keeping.current = true;
    navigator.vibrate?.(8);
    if (reduced) {
      // Reduced motion: the plait fades in, the stamp fades in, no flight; the plait fades away after a beat.
      setList(next); setKeptState(true); setFresh(true); strike();
      setTimeout(() => { setPlait(0); keeping.current = false; }, 1200);
      return;
    }
    setFlying(true);
    setTimeout(() => { strike(); navigator.vibrate?.(12); }, PLAIT_MS);
    setTimeout(fly, PLAIT_MS + 300);
    function fly() {
      const el = flyRef.current;
      const tray = document.querySelector(".tray .minis") ?? document.querySelector(".tray");
      const end = () => { setPlait(0); setFlying(false); keeping.current = false; };
      const land = () => {
        setList(next); setKeptState(true); setFresh(true); end();
        flyRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      };
      if (!el || !tray) return land();
      const a = el.getBoundingClientRect();
      const first = tray.firstElementChild?.getBoundingClientRect();
      const tr = tray.getBoundingClientRect();
      const rtl = document.documentElement.dir === "rtl";
      const tx = first ? first.left : rtl ? tr.right - 80 : tr.left;
      const ty = first ? first.top : tr.top;
      const anim = springAnimate(el, arcKeyframes(tx - a.left, ty - a.top, 80 / a.width), SPRING.keep);
      if (!anim) return land();
      // Above the tray while it flies. The strand and the mini card arrive when the card reaches the tray
      // (70% of the spring's run), not when the spring's tail settles.
      el.style.zIndex = "45";
      const ms = Number(anim.effect?.getTiming().duration ?? 0);
      let landed = false;
      const watch = () => {
        if (landed) return;
        if (Number(anim.currentTime ?? 0) >= ms * 0.7) { landed = true; setList(next); setKeptState(true); setFresh(true); return; }
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
      anim.onfinish = () => {
        el.style.zIndex = "";
        end();
        if (!landed) { setList(next); setKeptState(true); setFresh(true); }
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      };
    }
  }

  async function join(e: React.FormEvent) {
    e.preventDefault();
    if (joinState === "busy") return;
    setJoinState("busy");
    const r = await fetch(`/api/makers/${slug}/waitlist`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone, consent }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (r?.ok) {
      const w = { phone: j.phone, token: j.token };
      // Asking to be told about the season also keeps the card, so the visitor can find the family again.
      if (!getKept().some((k) => k.slug === slug)) {
        const now = Date.now();
        const next = [snapshot(m, now), ...getKept()];
        setKept(next); setList(next); setKeptState(true); setKeptAt(now); setStampFresh(true);
        event(slug, "keep", keepToken(slug));
        localStorage.setItem("bq-front", slug);
      }
      setWait(slug, w); setWaitState(w); setJoinState("idle"); setPhone(""); setAsking(false);
      setView("list"); setFlipped(true); scrollTo({ top: 0 });
    } else setJoinState(r?.status === 400 ? "bad" : "fail");
  }

  function leave() {
    if (!wait) return;
    const w = wait;
    setWaitState(null);
    setConsent(false);
    setView("card");
    setFlipped(false);
    schedule(
      t.leftList,
      () => {
        fetch(`/api/makers/${slug}/waitlist`, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify(w), keepalive: true }).catch(() => {});
        setWait(slug, null);
      },
      () => setWaitState(w),
    );
  }

  // "Remind me" on the card's back: on the list already -> the list view; otherwise open the number form.
  function remind() {
    if (wait) { setView("list"); scrollTo({ top: 0 }); return; }
    setAsking(true);
    setTimeout(() => {
      remindRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      phoneRef.current?.focus({ preventScroll: true });
    }, 50);
  }

  const card = (
    <FamilyCard d={m} width={width} t={t} qrUrl={cardUrl} flipped={flipped} onFlip={() => setFlipped((f) => !f)} tilt={!flying && !paper} deviceTilt={deviceTilt}
      orderHref={order} onOrder={() => event(slug, "wa")} onRemind={remind} listed={!!wait} keptAt={keptAt ?? undefined} stampFresh={stampFresh} />
  );

  // Phone 2 of the concept: after "Remind me". Says what will happen, once, and who sees the number.
  if (view === "list" && wait)
    return (
      <>
        <TopBar back={{ href: "/kept", label: t.myCards }} />
        <main className="wrap shop" style={{ paddingTop: 4, paddingBottom: 32 }}>
          <div className="mt4" style={{ display: "flex", justifyContent: "center" }}>{card}</div>
          <div role="status">
            <h1 className="d32 mt20">{fill(t.onListTitle, { name: shown })}</h1>
            <div className="mt8" data-testid="live"><Chip kind={live.kind}>{live.text}</Chip></div>
            <p className="t16 tx2 mt12">{fill(t.onListBody, { name: shown })}</p>
            <div className="box mt16">
              <div className="t14 b6">{t.whoSees}</div>
              <p className="t14 mu mt4">{fill(t.whoSeesBody, { name: shown })} <bdi className="ph">{localPhone(wait.phone)}</bdi></p>
            </div>
            {/* A WhatsApp Business broadcast reaches only people who saved the family's number: one tap saves it. */}
            {m.phone && (
              <div className="box mt12">
                <div className="t14 b6">{t.saveFamilyH}</div>
                <p className="t14 mu mt4">{fill(t.saveFamilyBody, { name: shown })}</p>
                <button type="button" className="btn w plain mt8" onClick={() => download(`${slug}.vcf`, listVcf([{ phone: m.phone }], () => `${shown} · Baqi`), "text/vcard;charset=utf-8")}>{fill(t.saveFamily, { name: shown })}</button>
              </div>
            )}
            <div className="stackv mt20">
              <button type="button" className="btn w" onClick={() => { setView("card"); setFlipped(false); }}>{t.done}</button>
              <button type="button" className="btn w plain" onClick={leave}>{t.leaveList}</button>
            </div>
          </div>
        </main>
        <Toast toast={toast} undoLabel={t.undo} />
      </>
    );

  // Phone 1 of the concept: the page is the card.
  return (
    <>
      <TopBar />
      <main className="wrap shop" style={{ paddingTop: 4 }}>
        {/* Whoever opens this cold (a friend's WhatsApp link, a tester) learns what the page is in one line. */}
        {owner ? (
          <p className="t14 tx2" style={{ margin: "4px 0 4px" }} data-testid="card-what">{t.ownView} <Link href={`/m/${slug}/edit`}>{t.openBoard}</Link></p>
        ) : (
          <p className="t14 tx2" style={{ margin: "4px 0 4px" }} data-testid="card-what">{t.cardWhat} <Link href="/" style={{ whiteSpace: "nowrap" }}>{t.cardHow}</Link></p>
        )}
        <p className="t12 mu" style={{ margin: "0 0 12px" }}>{m.town === "other" ? t.region : fill("{town} · {r}", { town: t.towns[m.town], r: t.region })}</p>
        <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
          <div ref={flyRef} className="flyer" style={{ position: "relative", transformOrigin: "0 0" }}>
            <div ref={paperRef} style={{ position: "relative", transformOrigin: "50% 60%" }}>
              {card}
              {paper && <div ref={paperFaceRef}><PaperFace d={m} width={width} qrUrl={cardUrl} /></div>}
            </div>
            {plait > 0 && <KeepPlait key={plait} kind={m.kind} width={width} />}
          </div>
        </div>
        <p className="t12 mu center mt8 pp-rise">{t.turnHint}</p>
        {tiltAvailable && (
          <button type="button" className="btn q w" aria-pressed={deviceTilt} onClick={async () => setDeviceTilt(deviceTilt ? false : await askDeviceTilt())}>{deviceTilt ? t.tiltOff : t.tiltOn}</button>
        )}

        <div className="row2 pp-rise">
          <SeasonRing months={m.months} color={CRAFTS[m.kind].ring} size={56} t={t} center="none" tone="ground" />
          <div>
            <div className="t16" style={{ fontWeight: 650 }} data-testid="live">{kept || wait ? live.text : head}</div>
            <div className="t14 mu">{fill(t.kindRange, { k: t.kinds[m.kind], r: words })}</div>
          </div>
        </div>

        <div className="stackv mt16 pp-rise">
          <button type="button" className="btn w keep" aria-pressed={kept} onClick={toggleKeep}>
            <Icon name={kept ? "sent" : "keep"} size={18} />{kept ? t.kept : t.keep}
          </button>
          <a className="btn o w" href={order} target="_blank" rel="noopener" onClick={() => event(slug, "wa")}>
            <Icon name="chat" size={18} />{t.order}
          </a>
        </div>
        <p className="t12 mu center mt12 pp-rise">{kept ? t.unkeepHint : t.keepHint}</p>
        {/* All-year makers keep a list too: "the next batch" (fresh bakhoor, a new run of honey). */}
        {!wait && !asking && (
          <button type="button" className="btn q w mt4 pp-rise" onClick={remind}><Icon name="remind" size={18} />{s.kind === "now" ? t.remindNext : s.kind === "all" ? t.remindBatch : t.remindOpen}</button>
        )}
        {wait && (
          <button type="button" className="btn q w mt4" onClick={() => { setView("list"); setFlipped(true); scrollTo({ top: 0 }); }}><Icon name="waiting" size={18} />{t.onTheList}</button>
        )}
        <a className="btn q w pp-rise" href={gift} target="_blank" rel="noopener" onClick={() => event(slug, "share")} data-testid="gift"><Icon name="send" size={18} />{t.gift}</a>

        {asking && !wait && (
          <section ref={remindRef} id="remind" className="mt24" style={{ scrollMarginTop: 80 }}>
            <form onSubmit={join} className="box" noValidate>
              <h2 className="d24">{s.kind === "now" ? t.remindNext : s.kind === "all" ? t.remindBatch : t.remindTitle}</h2>
              <p className="t14 tx2 mt4">{fill(s.kind === "now" ? t.remindHintNext : s.kind === "all" ? t.remindHintBatch : t.remindHint, { name: shown })}</p>
              <label className="fl" htmlFor="wp">{t.yourPhone}</label>
              <input ref={phoneRef} id="wp" className="inp" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.phonePh} inputMode="tel" autoComplete="tel" dir="ltr" />
              <label className="check mt8">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>{t.consent}</span>
              </label>
              <p className="t14 mu mt8">{fill(t.whoSeesBody, { name: shown })}</p>
              {joinState === "bad" && <p className="err-msg" role="alert">{t.badPhone}</p>}
              {joinState === "fail" && <p className="err-msg" role="alert">{t.failed}</p>}
              <button className="btn w mt12" disabled={!phone.trim() || !consent || joinState === "busy"}><Icon name="remind" size={18} />{t.join}</button>
              <button type="button" className="btn q w mt4" onClick={() => setAsking(false)}>{t.cancel}</button>
            </form>
          </section>
        )}

        {m.photo && (
          <figure className="mt24">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.photo} alt={`${t.photoAlt}: ${shown}`} style={{ width: "100%", borderRadius: 12, aspectRatio: "4 / 3", objectFit: "cover" }} />
          </figure>
        )}

        <p className="t14 mu center mt24"><Link href="/about" style={{ color: "inherit" }}>{t.aboutLink}</Link></p>
        {(list.length > 0 || flying) ? <Tray list={list} fresh={fresh ? slug : null} landing={flying} /> : <div style={{ height: 32 }} />}
      </main>
      <Toast toast={toast} undoLabel={t.undo} />
    </>
  );
}

// landing: the first card is on its way in, so the tray opens with an empty slot for it, never "No cards yet".
function Tray({ list, fresh, landing = false }: { list: KeptItem[]; fresh: string | null; landing?: boolean }) {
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
        <PlaitCount n={list.length} h={12} label={plural(t, t.keptCount, list.length)} />
      </Link>
      {list.length > 0 ? (
        <div className="minis">
          {list.map((k) => (
            <MiniCard key={k.slug} href={`/m/${k.slug}`} isNew={k.slug === fresh && shown !== fresh}
              d={{ slug: k.slug, name: k.name, nameAr: k.nameAr, kind: k.kind ?? "other", town: k.town ?? "other", months: k.months ?? Array(12).fill(false) }} />
          ))}
        </div>
      ) : landing ? (
        <div className="minis" aria-hidden="true"><span className="mini slot" /></div>
      ) : (
        <p className="t12 mu">{t.walletEmpty}</p>
      )}
    </div>
  );
}
