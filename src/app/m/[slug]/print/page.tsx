"use client";
import Link from "next/link";
import { Fragment } from "react";
import { nameEn, nameIn } from "@/lib/names";
import { useParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { FamilyCard } from "@/components/FamilyCard";
import { Icon } from "@/components/Icons";
import { fill, useI18n } from "@/lib/i18n";
import { useJson, useOrigin } from "@/lib/client";
import type { Maker } from "@/lib/store";

// The printable A4 sheet: 10 cards, 85.6 × 54 mm each, 2 columns × 5 rows, front and back, with crop marks.
// The back sheet swaps columns so a long-edge duplex lines each back up with its front.
const MM = 96 / 25.4; // CSS px per mm
const X0 = 19.4, Y0 = 13.5, CW = 85.6, CH = 54;

function Crops() {
  const marks = [];
  for (let c = 0; c <= 2; c++) {
    const x = X0 + c * CW;
    marks.push(<div key={`t${c}`} className="crop" style={{ left: `${x}mm`, top: `${Y0 - 8}mm`, width: "0.2mm", height: "5mm" }} />);
    marks.push(<div key={`b${c}`} className="crop" style={{ left: `${x}mm`, top: `${Y0 + 5 * CH + 3}mm`, width: "0.2mm", height: "5mm" }} />);
  }
  for (let r = 0; r <= 5; r++) {
    const y = Y0 + r * CH;
    marks.push(<div key={`l${r}`} className="crop" style={{ top: `${y}mm`, left: `${X0 - 8}mm`, height: "0.2mm", width: "5mm" }} />);
    marks.push(<div key={`r${r}`} className="crop" style={{ top: `${y}mm`, left: `${X0 + 2 * CW + 3}mm`, height: "0.2mm", width: "5mm" }} />);
  }
  return <>{marks}</>;
}

export default function PrintSheet() {
  const { t, lang } = useI18n();
  const slug = String(useParams().slug ?? "");
  const origin = useOrigin();
  const { data, status } = useJson<{ maker: Maker }>(`/api/makers/${slug}`);
  if (status === 404) return (<><TopBar /><main className="wrap page"><p className="t20">{t.pageMissing}</p></main></>);
  if (!data) return (<><TopBar /><main className="wrap page" aria-busy="true" /></>);
  const m = data.maker;
  const w = CW * MM;
  const card = (back: boolean, i: number) => (
    <div key={i}><FamilyCard d={m} width={w} t={t} qrUrl={`${origin}/m/${slug}?src=qr`} mode={back ? "print" : "screen"} flipped={back} decorative /></div>
  );
  return (
    <>
      <TopBar back={{ href: `/m/${slug}/edit`, label: t.back }} />
      <main className="wrap page no-print">
        {/* Each part keeps its leading dot and never breaks inside, so a wrap never strands "A4" or a trailing dot. */}
        <h1 className="d32">{t.printSheetTitle.split(" · ").map((part, i) => (
          <Fragment key={i}>{i ? " " : ""}<span style={{ whiteSpace: "nowrap" }}>{i ? "· " : ""}<bdi>{part}</bdi></span></Fragment>
        ))}</h1>
        <p className="t14 b6 mt8" data-testid="print-what">{t.printWhat}</p>
        <ol className="t14 tx2 mt8" style={{ paddingInlineStart: 20 }}>
          {t.printSteps.map((s) => <li key={s} className="mt4">{s}</li>)}
        </ol>
        <button type="button" className="btn w mt16" onClick={() => print()}><Icon name="print" size={20} />{t.printBtn}</button>
        <Link className="btn q w mt8" href={`/m/${slug}/edit`}>{t.back}</Link>
      </main>
      <div className="sheets-scroll">
        <section className="sheet flat" aria-label={fill(t.printFront, { name: nameIn(m, lang) })} data-testid="sheet-front">
          <div className="grid10">{Array.from({ length: 10 }, (_, i) => card(false, i))}</div>
          <Crops />
          {/* An Arabic-only name sits in its own <bdi>, so it never pulls the size or "mm" across it. */}
          <span className="shl" dir="ltr" lang="en">Front · <bdi>{nameEn(m)}</bdi> × 10 · <span style={{ whiteSpace: "nowrap" }}>85.6 × 54 mm</span></span>
        </section>
        <section className="sheet flat mt24" aria-label={t.printBack} data-testid="sheet-back">
          <div className="grid10">{Array.from({ length: 10 }, (_, i) => card(true, (i % 2 ? i - 1 : i + 1)))}</div>
          <Crops />
          <span className="shl" dir="ltr" lang="en">{EN_BACK}</span>
        </section>
      </div>
    </>
  );
}

const EN_BACK = "Back · columns swapped for long-edge duplex";
