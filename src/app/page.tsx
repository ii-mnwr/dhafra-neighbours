"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { SaduBand } from "@/components/Sadu";
import { SeasonPill, Tile } from "@/components/Bits";
import { useI18n } from "@/lib/i18n";

type Row = { slug: string; name: string; nameAr?: string; kind: "dates" | "honey" | "perfume" | "sadu" | "food" | "other"; town: "liwa" | "madinat-zayed" | "ghayathi" | "ruwais" | "mirfa" | "sila" | "delma" | "other"; months: boolean[]; keeps: number };
type Stats = { makers: number; keeps: number };

export default function Home() {
  const { t, lang } = useI18n();
  const [stats, setStats] = useState<Stats | null>(null);
  const [makers, setMakers] = useState<Row[] | null>(null);
  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" }).then((r) => r.json()).then(setStats).catch(() => {});
    fetch("/api/makers", { cache: "no-store" }).then((r) => r.json()).then((j) => setMakers(j.makers)).catch(() => setMakers([]));
  }, []);
  const n = (v?: number) => (v == null ? "–" : v.toLocaleString());
  return (
    <>
      <TopBar />
      <main className="wrap" style={{ paddingBlock: "28px 64px" }}>
        <div className="weave-col">
          <SaduBand blocks={3} filled={3} cell={5} tone="date" />
          <div>
            <p className="eyebrow">{t.place}</p>
            <h1 className="h1">{t.tagline}</h1>
            <p className="lede">{t.homeLede}</p>
          </div>
        </div>

        <section className="stats" style={{ marginTop: 28 }}>
          <div className="stat"><b>{n(stats?.makers)}</b><span>{t.makersCount}</span></div>
          <div className="stat kept"><b>{n(stats?.keeps)}</b><span>{t.keepsCount}</span></div>
        </section>

        <Link href="/new" className="sheet" style={{ display: "block", padding: 18, marginTop: 20, textDecoration: "none" }}>
          <h2 className="h2">{t.sell} <span className="flip">→</span></h2>
          <p className="muted small" style={{ margin: 0 }}>{t.sellSub}</p>
        </Link>

        <section style={{ marginTop: 28 }}>
          <h2 className="h2">{t.browse}</h2>
          {makers && makers.length === 0 && <p className="muted">{t.noMakers}</p>}
          <ul className="makers">
            {makers?.map((m) => (
              <li key={m.slug}>
                <Link href={`/m/${m.slug}`}>
                  <Tile name={lang === "ar" && m.nameAr ? m.nameAr : m.name} />
                  <div style={{ minWidth: 0 }}>
                    <strong>{lang === "ar" && m.nameAr ? m.nameAr : m.name}</strong>
                    <div className="small muted">{t.kinds[m.kind]} · {t.towns[m.town]}</div>
                  </div>
                  <SeasonPill months={m.months} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <p className="small" style={{ marginTop: 32 }}><Link href="/recover" className="muted">{t.lostLink}</Link></p>
      </main>
    </>
  );
}
