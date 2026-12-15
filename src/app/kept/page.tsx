"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { SeasonPill, Tile } from "@/components/Bits";
import { SaduRule } from "@/components/Sadu";
import { fill, useI18n } from "@/lib/i18n";
import { event, getKept, setKept, waLink, type KeptItem } from "@/lib/client";
import type { Maker } from "@/lib/store";

export default function Kept() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<KeptItem[] | null>(null);
  const [makers, setMakers] = useState<Record<string, Maker | null>>({});

  useEffect(() => {
    const list = getKept();
    setItems(list);
    list.forEach(async (k) => {
      const r = await fetch(`/api/makers/${k.slug}`, { cache: "no-store" }).catch(() => null);
      const j = r?.ok ? await r.json() : null;
      setMakers((p) => ({ ...p, [k.slug]: j?.maker ?? null }));
    });
  }, []);

  function remove(slug: string) {
    const next = getKept().filter((k) => k.slug !== slug);
    setKept(next);
    setItems(next);
    event(slug, "unkeep");
  }

  return (
    <>
      <TopBar back="/" />
      <main className="wrap" style={{ paddingBlock: "24px 64px" }}>
        <h1 className="h1" style={{ fontSize: "clamp(30px,7vw,44px)" }}>{t.keptTitle}</h1>
        {items && items.length === 0 && <p className="lede">{t.keptEmpty}</p>}
        <div className="wallet" style={{ marginTop: 16 }}>
          {items?.map((k) => {
            const m = makers[k.slug];
            const name = m ? (lang === "ar" && m.nameAr ? m.nameAr : m.name) : k.name;
            return (
              <article className="card" key={k.slug}>
                <div className="card-edge"><SaduRule tone="date" /></div>
                <div className="top">
                  <Tile name={name} photo={m?.photo} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <Link href={`/m/${k.slug}`} style={{ textDecoration: "none" }}><h2 className="h2">{name}</h2></Link>
                    {m && <p className="small muted" style={{ margin: "0 0 6px" }}>{t.kinds[m.kind]} · {t.towns[m.town]}</p>}
                    {m && <SeasonPill months={m.months} />}
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, marginTop: 14 }}>
                  {m ? (
                    <a className="btn wa" style={{ minHeight: 46, fontSize: 16 }} href={waLink(m.phone, `${fill(t.waMsgAr, { name: m.nameAr || m.name })}\n\n${fill(t.waMsg, { name: m.name })}`)} target="_blank" rel="noopener" onClick={() => event(k.slug, "wa")}>{t.order}</a>
                  ) : <span />}
                  <button className="chip" onClick={() => remove(k.slug)}>{t.remove}</button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </>
  );
}
