"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import QRCode from "qrcode";
import { TopBar } from "@/components/TopBar";
import { SaduRule } from "@/components/Sadu";
import { MakerForm, type FormValue } from "@/components/MakerForm";
import { fill, useI18n } from "@/lib/i18n";
import { useJson, waLink } from "@/lib/client";
import type { Counts, Maker, Waiter } from "@/lib/store";

type Data = { maker: Maker; keeps: number; owner?: boolean; counts?: Counts; waiters?: Waiter[] };

function ago(ts: number, d: { m: string; h: string; d: string; now: string }) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return d.now;
  if (s < 3600) return `${Math.floor(s / 60)} ${d.m}`;
  if (s < 86400) return `${Math.floor(s / 3600)} ${d.h}`;
  return `${Math.floor(s / 86400)} ${d.d}`;
}

function Board() {
  const { t } = useI18n();
  const slug = String(useParams().slug ?? "");
  const qk = useSearchParams().get("k");
  const [key, setKey] = useState<string | null>(null);
  useEffect(() => {
    const k = qk || localStorage.getItem(`bq-key-${slug}`);
    if (k) localStorage.setItem(`bq-key-${slug}`, k);
    setKey(k ?? "");
  }, [qk, slug]);
  const { data, reload } = useJson<Data>(key === null ? null : `/api/makers/${slug}`, key ? { "x-edit-key": key } : undefined);
  const [qr, setQr] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    QRCode.toString(`${location.origin}/m/${slug}`, { type: "svg", margin: 1, color: { dark: "#1b1712", light: "#ffffff" } }).then(setQr);
  }, [slug]);

  if (!data) return <main className="wrap" style={{ paddingBlock: 40 }} aria-busy="true" />;
  if (!data.owner) return <main className="wrap" style={{ paddingBlock: 40 }}><p className="lede">{t.badKey}</p></main>;

  const m = data.maker;
  const c = data.counts!;
  const waiters = data.waiters ?? [];
  const pending = waiters.filter((w) => !w.notified).length;
  const hdr = { "content-type": "application/json", "x-edit-key": key! };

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
  async function removeWaiter(id: string) {
    await fetch(`/api/makers/${slug}/waitlist`, { method: "PATCH", headers: hdr, body: JSON.stringify({ id, remove: true }) });
    reload();
  }

  const kindEn = { dates: "dates", honey: "honey", perfume: "perfume", sadu: "sadu weaving", food: "food", other: "products" }[m.kind];
  const ready = `${fill(t.readyMsgAr, { name: m.nameAr || m.name, kind: t.kinds[m.kind] })}\n\n${fill(t.readyMsg, { name: m.name, kind: kindEn })}`;

  return (
    <main className="wrap" style={{ paddingBlock: "20px 64px" }}>
      <p className="eyebrow">{t.board}</p>
      <h1 className="h1" style={{ fontSize: "clamp(30px,7vw,44px)" }}>{m.nameAr && t.lang === "English" ? m.nameAr : m.name}</h1>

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
                  <strong dir="ltr">+{w.phone}</strong>
                  <div className="small muted">{ago(w.t, t.ago)}{w.notified ? ` · ${t.sent}` : ""}</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                  {!w.notified && <a className="chip" href={waLink(w.phone, ready)} target="_blank" rel="noopener">{t.sendMsg}</a>}
                  <button className="chip" onClick={() => mark(w.id, !w.notified)}>{w.notified ? t.undo : t.markDone}</button>
                  <button className="chip" onClick={() => removeWaiter(w.id)} aria-label={`${t.remove} +${w.phone}`}>{t.remove}</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section style={{ marginTop: 28 }} className="no-print-hide">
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
          <div style={{ fontWeight: 600 }}>Keep us after the festival</div>
          <div className="small">Scan · Keep · Order on WhatsApp</div>
          <div style={{ fontWeight: 600, marginTop: 8 }} dir="rtl" lang="ar">احتفظ بنا بعد المهرجان</div>
          <div className="small" dir="rtl" lang="ar">امسح · احفظ · اطلب عبر واتساب</div>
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
              initial={{ name: m.name, nameAr: m.nameAr ?? "", kind: m.kind, town: m.town, phone: "+" + m.phone, line: m.line, photo: m.photo, months: m.months }}
              busy={busy}
              submitLabel={t.save}
              onSubmit={save}
            />
          </div>
        )}
      </section>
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
