"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { TopBar } from "@/components/TopBar";
import { SaduRule } from "@/components/Sadu";
import { MakerForm, type FormValue } from "@/components/MakerForm";
import { BoardLinkActions } from "@/components/BoardLink";
import { Toast } from "@/components/Bits";
import { AR, EN, fill, useI18n } from "@/lib/i18n";
import { localPhone, storedKey, useUndo, waLink } from "@/lib/client";
import type { Counts, Maker, Waiter } from "@/lib/store";

type Data = { maker: Maker; keeps: number; owner?: boolean; counts?: Counts; waiters?: Waiter[] };

function ago(ts: number, d: { m: string; h: string; d: string; now: string }) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return d.now;
  if (s < 3600) return `${Math.floor(s / 60)} ${d.m}`;
  if (s < 86400) return `${Math.floor(s / 3600)} ${d.h}`;
  return `${Math.floor(s / 86400)} ${d.d}`;
}

async function fetchAs(slug: string, key: string | null) {
  const r = await fetch(`/api/makers/${slug}`, { cache: "no-store", headers: key ? { "x-edit-key": key } : undefined });
  return { status: r.status, data: r.ok ? ((await r.json()) as Data) : null };
}

function Board() {
  const { t, lang } = useI18n();
  const slug = String(useParams().slug ?? "");
  const urlKey = useSearchParams().get("k");
  const [key, setKey] = useState<string | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "badkey" | "missing" | "deleted">("loading");
  const [qr, setQr] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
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
  }, [slug, urlKey]);

  const reload = useCallback(async () => {
    if (!key) return;
    const r = await fetchAs(slug, key);
    if (r.data?.owner) setData(r.data);
  }, [slug, key]);

  useEffect(() => {
    QRCode.toString(`${location.origin}/m/${slug}`, { type: "svg", margin: 1, color: { dark: "#1b1712", light: "#ffffff" } }).then(setQr);
  }, [slug]);

  if (state === "loading") return <main className="wrap" style={{ paddingBlock: 40 }} aria-busy="true" />;
  if (state === "missing") return <main className="wrap" style={{ paddingBlock: 40 }}><p className="lede">{t.pageMissing}</p></main>;
  if (state === "deleted") return <main className="wrap" style={{ paddingBlock: 40 }}><p className="lede">{t.deleted}</p><Link href="/">{t.back}</Link></main>;
  if (state === "badkey" || !data || !key)
    return (
      <main className="wrap" style={{ paddingBlock: 40 }}>
        <p className="lede">{t.badKey}</p>
        <p><Link href="/recover">{t.lostLink}</Link></p>
      </main>
    );

  const m = data.maker;
  const c = data.counts!;
  const waiters = (data.waiters ?? []).filter((w) => !hidden.has(w.id));
  const pending = waiters.filter((w) => !w.notified).length;
  const hdr = { "content-type": "application/json", "x-edit-key": key };
  const link = `${location.origin}/m/${slug}/edit?k=${key}`;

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
    await fetch(`/api/makers/${slug}/waitlist`, { method: "PATCH", headers: hdr, body: JSON.stringify({ id, notified }) });
    reload();
  }
  function removeWaiter(w: Waiter) {
    setHidden((h) => new Set(h).add(w.id));
    schedule(
      `${t.removed}: ${localPhone(w.phone)}`,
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

  // The Arabic half always uses Arabic product words; the English half uses per-category sentences.
  const ready = `${fill(AR.readyTpl, { name: m.nameAr || m.name, ready: AR.readyKind[m.kind] })}\n\n${fill(EN.readyTpl, { name: m.name, ready: EN.readyKind[m.kind] })}`;
  const display = lang === "ar" && m.nameAr ? m.nameAr : m.name;
  const nameMatch = typed.trim().toLowerCase() === m.name.trim().toLowerCase() || (!!m.nameAr && typed.trim() === m.nameAr.trim());

  return (
    <main className="wrap" style={{ paddingBlock: "20px 64px" }}>
      <p className="eyebrow">{t.board}</p>
      <h1 className="h1" style={{ fontSize: "clamp(30px,7vw,44px)" }}>{display}</h1>

      <section className="stats" aria-live="polite">
        <div className="stat"><b>{c.scans}</b><span>{t.scans}</span></div>
        <div className="stat kept"><b>{c.keeps}</b><span>{t.keptN}</span></div>
        <div className="stat"><b>{c.wa}</b><span>{t.waTaps}</span></div>
        <div className="stat clean"><b>{pending}</b><span>{t.waiting}</span></div>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2 className="h2">{t.waitList}</h2>
        {waiters.length === 0 ? (
          <p className="muted">{t.waitEmpty}</p>
        ) : (
          <ul className="waiters">
            {waiters.map((w) => (
              <li key={w.id}>
                <div>
                  <strong dir="ltr">{localPhone(w.phone)}</strong>
                  <div className="small muted">{ago(w.t, t.ago)}{w.notified ? ` · ${t.sent}` : ""}</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                  {!w.notified && <a className="chip" href={waLink(w.phone, ready)} target="_blank" rel="noopener">{t.sendMsg}</a>}
                  <button className="chip" onClick={() => mark(w.id, !w.notified)}>{w.notified ? t.undo : t.markDone}</button>
                  <button className="chip" onClick={() => removeWaiter(w)} aria-label={`${t.remove} ${localPhone(w.phone)}`}>{t.remove}</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section style={{ marginTop: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <h2 className="h2">{t.kiosk}</h2>
          <button className="chip no-print" onClick={() => print()}>{t.print}</button>
        </div>
        <div className="kiosk" style={{ marginTop: 12 }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18 }}>Baqi · باقي</div>
          <SaduRule tone="date" />
          <div className="nm" style={{ marginTop: 14 }}>{m.name}</div>
          {m.nameAr && <div className="nm" dir="rtl" lang="ar">{m.nameAr}</div>}
          <div style={{ width: "62%", margin: "14px auto 8px" }} dangerouslySetInnerHTML={{ __html: qr }} />
          <div style={{ fontWeight: 600 }}>{EN.cardLine1}</div>
          <div className="small">{EN.cardLine2}</div>
          <div style={{ fontWeight: 600, marginTop: 8 }} dir="rtl" lang="ar">{AR.cardLine1}</div>
          <div className="small" dir="rtl" lang="ar">{AR.cardLine2}</div>
          <div style={{ marginTop: 12 }}><SaduRule tone="date" /></div>
        </div>
      </section>

      <section className="no-print" style={{ marginTop: 28 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="chip" href={`/m/${slug}`}>{t.viewPage}</Link>
          <button className="chip" onClick={() => setEditing((e) => !e)} aria-expanded={editing}>{t.editTitle}</button>
        </div>
        {msg && <p className="small" role="status">{msg}</p>}
        {editing && (
          <div className="sheet" style={{ padding: 18, marginTop: 12 }}>
            <MakerForm
              initial={{ name: m.name, nameAr: m.nameAr ?? "", kind: m.kind, town: m.town, phone: localPhone(m.phone), line: m.line, photo: m.photo, months: m.months }}
              busy={busy}
              submitLabel={t.save}
              onSubmit={save}
            />
          </div>
        )}
        <div style={{ marginTop: 20 }}>
          <BoardLinkActions link={link} phone={m.phone} />
        </div>

        <div style={{ marginTop: 36, borderTop: "1px solid var(--line)", paddingTop: 18 }}>
          {!confirming ? (
            <button className="chip danger" onClick={() => setConfirming(true)}>{t.deletePage}</button>
          ) : (
            <div className="sheet" style={{ padding: 16 }}>
              <label className="field" htmlFor="del" style={{ marginTop: 0 }}>{fill(t.deleteConfirm, { name: m.name })}</label>
              <input id="del" className="in" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <button className="chip danger" disabled={!nameMatch} onClick={del}>{t.deleteBtn}</button>
                <button className="chip" onClick={() => { setConfirming(false); setTyped(""); }}>{t.cancel}</button>
              </div>
            </div>
          )}
        </div>
      </section>
      <Toast toast={toast} undoLabel={t.undo} />
    </main>
  );
}

export default function Page() {
  return (
    <>
      <TopBar back="/" />
      <Suspense><Board /></Suspense>
    </>
  );
}
