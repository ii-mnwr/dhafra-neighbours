"use client";
import Link from "next/link";
import { nameIn } from "@/lib/names";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { TopBar, Toast } from "@/components/TopBar";
import { MakerForm, type FormValue } from "@/components/MakerForm";
import { BoardLinkActions } from "@/components/BoardLink";
import { FamilyCard } from "@/components/FamilyCard";
import { Chip, Icon } from "@/components/Icons";
import { fill, plural, useI18n, type Dict } from "@/lib/i18n";
import { download, listVcf, localPhone, maskPhone, phoneInText, readyMessage, soonMessage, storedKey, useCardWidth, useOrigin, useUndo, waLink } from "@/lib/client";
import { season, seasonRound } from "@/lib/season";
import type { Counts, Maker, Orders, Waiter } from "@/lib/store";

type Data = { maker: Maker; keeps: number; owner?: boolean; counts?: Counts; orders?: Orders; waiters?: Waiter[] };

function ago(ts: number, t: Dict) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return t.ago.now;
  if (s < 3600) return plural(t, t.ago.m, Math.floor(s / 60));
  if (s < 86400) return plural(t, t.ago.h, Math.floor(s / 3600));
  return plural(t, t.ago.d, Math.floor(s / 86400));
}

async function fetchAs(slug: string, key: string | null) {
  const r = await fetch(`/api/makers/${slug}`, { cache: "no-store", headers: key ? { "x-edit-key": key } : undefined });
  return { status: r.status, data: r.ok ? ((await r.json()) as Data) : null };
}

function Board() {
  const { t, lang, toggleLang } = useI18n();
  const origin = useOrigin();
  const width = useCardWidth();
  const slug = String(useParams().slug ?? "");
  const urlKey = useSearchParams().get("k");
  const [key, setKey] = useState<string | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "badkey" | "missing" | "deleted">("loading");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [compose, setCompose] = useState(false);
  // Opening the composer brings it into view: it used to open below the fold with no sign it had opened.
  const composeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (compose) requestAnimationFrame(() => composeRef.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
  }, [compose]);
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [extra, setExtra] = useState("");
  const [kindMsg, setKindMsg] = useState<"ready" | "soon">("ready");
  const [soonAt, setSoonAt] = useState(0); // season-soon sends do not mark anyone, so count them here
  const [flipped, setFlipped] = useState(false);
  const [ordersN, setOrdersN] = useState<number | null>(null); // the stepper's value while it is being saved
  const ordersTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { toast, schedule } = useUndo();

  // Try the link's key first, then the one saved on this phone. Only a key the server accepts is saved.
  useEffect(() => {
    let off = false;
    (async () => {
      const stored = storedKey(slug);
      for (const k of [urlKey, stored]) {
        if (!k) continue;
        const r = await fetchAs(slug, k);
        if (off) return;
        if (r.status === 404) return setState("missing");
        if (r.data?.owner) {
          localStorage.setItem(`bq-key-${slug}`, k);
          setKey(k);
          setData(r.data);
          // A new phone (the board link opened from WhatsApp) opens in the family's language: the one
          // the link was copied in, or Arabic when the family gave only an Arabic name.
          if (!localStorage.getItem("bq-lang")) {
            const want = new URLSearchParams(location.search).get("l") ?? (r.data.maker && !r.data.maker.name.trim() ? "ar" : null);
            if ((want === "ar" || want === "en") && want !== lang) toggleLang();
          }
          return setState("ok");
        }
      }
      if (!urlKey && !stored) {
        const r = await fetchAs(slug, null);
        if (!off && r.status === 404) return setState("missing");
      }
      if (!off) setState("badkey");
    })();
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the language is read once, at load
  }, [slug, urlKey]);

  const reload = useCallback(async () => {
    if (!key) return;
    const r = await fetchAs(slug, key);
    if (r.data?.owner) setData(r.data);
  }, [slug, key]);

  const shell = (body: React.ReactNode) => <main className="wrap page">{body}</main>;
  if (state === "loading") return <main className="wrap page" aria-busy="true" />;
  if (state === "missing") return shell(<><p className="t20 mt24">{t.pageMissing}</p><p className="t14 mu mt8">{t.missingWhat}</p><Link className="btn o w mt24" href="/">{t.cardHow}</Link></>);
  if (state === "deleted") return shell(<><h1 className="d32 mt24">{t.deleted}</h1><Link className="btn w mt24" href="/">{t.back}</Link></>);
  if (state === "badkey" || !data || !key)
    return shell(<><p className="t20 mt24">{t.badKey}</p><p className="t14 tx2 mt8">{t.badKeyWhat}</p><Link className="btn w mt24" href="/recover">{t.lostLink}</Link><Link className="btn q w mt8" href="/">{t.cardHow}</Link></>);

  const m = data.maker;
  const c = data.counts!;
  const waiters = (data.waiters ?? []).filter((w) => !hidden.has(w.id));
  const pending = waiters.filter((w) => !w.notified);
  const hdr = { "content-type": "application/json", "x-edit-key": key };
  const link = `${origin}/m/${slug}/edit?k=${key}&l=${lang}`;
  const display = nameIn(m, lang);
  const ready = kindMsg === "ready" ? readyMessage(m, extra) : soonMessage(m, extra);
  // An empty English name must never match an empty box.
  const nameMatch = !!typed.trim() && ((!!m.name.trim() && typed.trim().toLowerCase() === m.name.trim().toLowerCase()) || (!!m.nameAr && typed.trim() === m.nameAr.trim()));

  async function save(v: FormValue) {
    setBusy(true);
    setMsg("");
    const r = await fetch(`/api/makers/${slug}`, { method: "PUT", headers: hdr, body: JSON.stringify(v) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok) return setMsg(t.errors[j?.error] ?? t.errors.body);
    setMsg(t.saved);
    setEditing(false);
    reload();
  }
  async function mark(id: string, notified: boolean) {
    // Optimistic: the chip fades from waiting to sent at once.
    setData((d) => d && { ...d, waiters: d.waiters?.map((w) => (w.id === id ? { ...w, notified: notified ? Date.now() : undefined } : w)) });
    await fetch(`/api/makers/${slug}/waitlist`, { method: "PATCH", headers: hdr, body: JSON.stringify({ id, notified }) });
    reload();
  }
  function removeWaiter(w: Waiter) {
    setHidden((h) => new Set(h).add(w.id));
    schedule(
      fill(t.removedPhone, { p: phoneInText(w.phone) }),
      () => { fetch(`/api/makers/${slug}/waitlist`, { method: "PATCH", headers: hdr, body: JSON.stringify({ id: w.id, remove: true }), keepalive: true }).then(reload); },
      () => setHidden((h) => { const n = new Set(h); n.delete(w.id); return n; }),
    );
  }
  async function del() {
    const r = await fetch(`/api/makers/${slug}`, { method: "DELETE", headers: hdr }).catch(() => null);
    if (r?.ok) {
      localStorage.removeItem(`bq-key-${slug}`);
      setState("deleted");
    }
  }

  const next = pending[0];
  // Orders that came in through Baqi, counted by the family, per season round. The stepper appears once
  // someone on the list has had the message (or a count exists); the ledger shows this round's count.
  const round = seasonRound(m.months);
  // Out of season the count belongs to the coming season; all year (or no months) it is the calendar year.
  const sk = season(m.months).kind;
  const ord = sk === "now" ? { n: t.ordersN, hint: t.ordersHint, now: t.ordersNow } : sk === "next" ? { n: t.ordersNNext, hint: t.ordersHintNext, now: t.ordersNowNext } : { n: t.ordersNYear, hint: t.ordersHintYear, now: t.ordersNowYear };
  const orders = ordersN ?? data.orders?.[round.key] ?? 0;
  const sentAny = waiters.some((w) => w.notified);
  const showOrders = sentAny || orders > 0;
  function setOrders(n: number) {
    const v = Math.max(0, Math.min(99, n));
    setOrdersN(v);
    if (ordersTimer.current) clearTimeout(ordersTimer.current);
    // One save after the taps settle; the last value wins.
    ordersTimer.current = setTimeout(async () => {
      const r = await fetch(`/api/makers/${slug}/orders`, { method: "PUT", headers: hdr, body: JSON.stringify({ round: round.key, n: v }) }).catch(() => null);
      const j = r?.ok ? await r.json() : null;
      if (j?.orders) setData((d) => d && { ...d, orders: j.orders });
    }, 500);
  }
  // The list as contacts: numbered in the order people joined, so "· 1" is the first to ask.
  function saveContacts() {
    const people = waiters.slice().sort((a, b) => a.t - b.t);
    const vcf = listVcf(people, (i) => fill(t.contactName, { name: display, n: i }));
    download(`baqi-${slug}-list.vcf`, vcf, "text/vcard;charset=utf-8");
  }

  return (
    <main className="wrap" style={{ paddingTop: 4, paddingBottom: 64 }}>
      <h1 className="sr">{display}</h1>
      <p className="t12 mu" style={{ margin: "4px 0 4px" }}>{t.board}</p>
      {/* Opened cold from WhatsApp (often by an older family member): what this page is and what the list does. */}
      <div className="box mt4" style={{ marginBottom: 16 }} data-testid="board-what">
        <p className="t14 b6">{t.boardWhat}</p>
        <p className="t14 tx2 mt4">{t.boardHow}</p>
      </div>
      <div className="row" style={{ justifyContent: "center" }}>
        <FamilyCard d={m} width={width} t={t} qrUrl={`${origin}/m/${slug}`} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
      </div>

      <section className="paper on-paper mt16" aria-live="polite">
        <div className="kp">
          <div><b>{c.scans}</b><span>{plural(t, t.scans, c.scans)}</span></div>
          <div><b>{c.keeps}</b><span>{plural(t, t.keptN, c.keeps)}</span></div>
          <div><b>{c.wa}</b><span>{plural(t, t.waTaps, c.wa)}</span></div>
        </div>
        {showOrders && (
          <div className="kp-o" data-testid="orders-ledger"><b>{orders}</b><span>{plural(t, ord.n, orders)}</span></div>
        )}
        <h2 className="t14 mt12" style={{ fontWeight: 650 }}>{pending.length === waiters.length ? fill(t.waitHead, { n: pending.length }) : fill(t.waitHeadSent, { n: waiters.length, w: pending.length, s: waiters.length - pending.length })}</h2>
        {waiters.length === 0 ? (
          <p className="t14 mu mt8">{t.waitEmpty}</p>
        ) : (
          <ul style={{ listStyle: "none" }} data-testid="waiters">
            {waiters.map((w) => {
              const isOpen = openRow === w.id;
              return (
                <li key={w.id} className="wr-q">
                  {/* A quiet row, as in the concept: masked number, when they joined, and a chip. Tap to act on it. */}
                  <button type="button" className="wr-row" aria-expanded={isOpen} onClick={() => setOpenRow(isOpen ? null : w.id)}>
                    <span><bdi className="ph">{maskPhone(w.phone)}</bdi><small>{fill(t.joined, { d: ago(w.t, t) })}</small></span>
                    <span className="fade">{w.notified ? <Chip kind="sent">{t.sent}</Chip> : <Chip kind="wait">{t.waiting}</Chip>}</span>
                  </button>
                  {isOpen && (
                    <div className="acts">
                      <bdi className="ph t14 b6" style={{ alignSelf: "center" }}>{localPhone(w.phone)}</bdi>
                      {!w.notified && (
                        <a className="pbtn fill" href={waLink(w.phone, readyMessage(m, extra))} target="_blank" rel="noopener" onClick={() => mark(w.id, true)}><Icon name="chat" size={16} />{t.sendOne}</a>
                      )}
                      <button type="button" className="pbtn" onClick={() => mark(w.id, !w.notified)}>{w.notified ? t.undo : t.markSent}</button>
                      <button type="button" className="pbtn" onClick={() => { setOpenRow(null); removeWaiter(w); }} aria-label={`${t.remove} ${localPhone(w.phone)}`}>{t.remove}</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {waiters.length > 0 && (pending.length > 0 ? (
          <button type="button" className="pbtn fill w mt12" aria-expanded={compose} onClick={() => setCompose((x) => !x)}>
            {fill(t.ready, { n: pending.length })}
          </button>
        ) : (
          <p className="t14 mt16 row"><Chip kind="sent">{t.sent}</Chip><span>{t.readyNone}</span></p>
        ))}
        {pending.length > 0 && <p className="t12 mu center mt8">{t.mockNote}</p>}

        {waiters.length > 0 && (
          <div className="mt12">
            <button type="button" className="pbtn w" onClick={saveContacts} data-testid="contacts"><Icon name="copy" size={18} />{t.saveContacts}</button>
            <p className="t12 mu center mt4">{t.contactsHint}</p>
          </div>
        )}

        {showOrders && (
          <div className="orders-q" data-testid="orders">
            <div>
              <div className="t14 b6">{t.ordersQ}</div>
              <div className="t12 mu">{fill(round.off ? t.ordersMonth : sk === "now" || sk === "next" ? t.ordersRound : t.ordersRoundYear, { m: t.monthsLong[round.month], y: round.year })}</div>
            </div>
            <div className="stepper" role="group" aria-label={ord.now}>
              <button type="button" onClick={() => setOrders(orders - 1)} disabled={orders <= 0} aria-label={t.ordersLess}>−</button>
              <output aria-live="polite" aria-label={ord.now}>{orders}</output>
              <button type="button" onClick={() => setOrders(orders + 1)} disabled={orders >= 99} aria-label={t.ordersMore}>+</button>
            </div>
            <p className="t12 mu" style={{ flexBasis: "100%" }}>{ord.hint}</p>
          </div>
        )}

        {compose && pending.length > 0 && (
          <div className="mt16" data-testid="compose" ref={composeRef} style={{ scrollMarginTop: 72 }}>
            <h3 className="t16 b6">{t.composeTitle}</h3>
            <div className="seg paper-seg mt8" role="group" aria-label={t.msgType}>
              <button type="button" aria-pressed={kindMsg === "ready"} onClick={() => setKindMsg("ready")}>{t.msgReady}</button>
              <button type="button" aria-pressed={kindMsg === "soon"} onClick={() => { setKindMsg("soon"); setSoonAt(0); }}>{t.msgSoon}</button>
            </div>
            <p className="t14 mu mt8">{kindMsg === "ready" ? t.composeHint : t.soonNote}</p>
            <label className="fl" htmlFor="extra">{t.extraLine}</label>
            <input id="extra" className="inp" value={extra} onChange={(e) => setExtra(e.target.value)} placeholder={t.extraPh} maxLength={140} dir="auto" />
            {/* Shown as WhatsApp will show it: *bold* and _italic_ rendered, not as stray marks. */}
            <div className="raw mt12" lang="ar" dir="rtl">{waPreview(ready.split("\n\n")[0])}</div>
            <div className="raw mt8" lang="en" dir="ltr">{waPreview(ready.split("\n\n").slice(1).join("\n\n"))}</div>
            {kindMsg === "ready" && next && (
              <>
                <a className="pbtn fill w mt12" href={waLink(next.phone, ready)} target="_blank" rel="noopener" onClick={(e) => { e.preventDefault(); openThen(waLink(next.phone, ready), () => mark(next.id, true)); }} data-testid="send-next">
                  <Icon name="chat" size={18} />{fill(t.sendNext, { p: phoneInText(next.phone) })}
                </a>
                <p className="t12 mu center mt4">{fill(t.sendProgress, { i: waiters.length - pending.length + 1, n: waiters.length })} · {t.sendAll}</p>
              </>
            )}
            {kindMsg === "soon" && pending[soonAt] && (
              <>
                <a className="pbtn fill w mt12" href={waLink(pending[soonAt].phone, ready)} target="_blank" rel="noopener" onClick={(e) => { e.preventDefault(); openThen(waLink(pending[soonAt].phone, ready), () => setSoonAt((i) => i + 1)); }} data-testid="send-soon">
                  <Icon name="chat" size={18} />{fill(t.sendSoon, { p: phoneInText(pending[soonAt].phone) })}
                </a>
                <p className="t12 mu center mt4">{fill(t.sendProgress, { i: soonAt + 1, n: pending.length })}</p>
              </>
            )}
            <button type="button" className="pbtn w mt8" onClick={() => setCompose(false)}>{t.closeCompose}</button>
          </div>
        )}
      </section>

      <Link className="btn q w mt8 acc" href={`/m/${slug}/print`}><Icon name="print" size={18} />{t.printLink}</Link>

      <section className="mt20">
        <div className="stackv">
          <Link className="btn o w" href={`/m/${slug}`}>{t.viewPage}</Link>
          <button type="button" className="btn o w" onClick={() => setEditing((e) => !e)} aria-expanded={editing}><Icon name="edit" size={18} />{t.editTitle}</button>
        </div>
        {msg && <p className="t14 mt8" role="status">{msg}</p>}
        {editing && (
          <div className="mt12">
            <MakerForm
              initial={{ name: m.name, nameAr: m.nameAr ?? "", kind: m.kind, town: m.town, phone: localPhone(m.phone), line: m.line, photo: m.photo, months: m.months }}
              busy={busy} submitLabel={t.save} onSubmit={save} onCancel={() => setEditing(false)}
            />
          </div>
        )}
        <div className="mt20"><BoardLinkActions link={link} phone={m.phone} name={display} /></div>
      </section>

      <section className="mt48" style={{ borderTop: "1px solid var(--line)", paddingTop: 20 }}>
        {!confirming ? (
          <button type="button" className="btn danger w" onClick={() => setConfirming(true)}><Icon name="trash" size={18} />{t.deletePage}</button>
        ) : (
          <div className="box">
            <label className="fl" htmlFor="del" style={{ marginTop: 0 }}>{fill(t.deleteConfirm, { name: display })}</label>
            <input id="del" className="inp" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" dir="auto" />
            <div className="stackv mt12">
              <button type="button" className="btn danger fill w" disabled={!nameMatch} onClick={del}>{t.deleteBtn}</button>
              <button type="button" className="btn q w" onClick={() => { setConfirming(false); setTyped(""); }}>{t.cancel}</button>
            </div>
          </div>
        )}
      </section>
      <Toast toast={toast} undoLabel={t.undo} />
    </main>
  );
}

export default function Page() {
  return (
    <>
      <TopBar />
      <Suspense><Board /></Suspense>
    </>
  );
}

// WhatsApp's own formatting, for the preview: *bold* and _italic_, one line at a time.
function waPreview(text: string) {
  return text.split("\n").map((line, i) => (
    <span key={i} style={{ display: "block", minHeight: "1em" }}>
      {line.split(/(\*[^*\n]+\*|_[^_\n]+_)/g).map((part, j) =>
        /^\*[^*]+\*$/.test(part) ? <b key={j}>{part.slice(1, -1)}</b> : /^_[^_]+_$/.test(part) ? <i key={j}>{part.slice(1, -1)}</i> : part,
      )}
    </span>
  ));
}

// Open WhatsApp for THIS person first, then move the list on. Marking first re-rendered the button with the next
// person's link before the browser followed it, so the wrong person was messaged.
function openThen(href: string, after: () => void) {
  window.open(href, "_blank", "noopener");
  after();
}
