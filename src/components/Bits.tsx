"use client";
import { SaduBand } from "./Sadu";
import { fill, useI18n } from "@/lib/i18n";
import { seasonState } from "@/lib/client";

export function Tile({ name, photo, size = "sm" }: { name: string; photo?: string; size?: "sm" | "lg" }) {
  const ini = [...name.trim()][0]?.toUpperCase() ?? "·";
  return (
    <div className={`tile ${size === "lg" ? "lg" : ""}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" data-source="client" data-subject="maker" />
      ) : (
        <>
          <div className="sadu-bg" style={{ display: "flex", justifyContent: "center", overflow: "hidden" }}>
            <SaduBand blocks={6} filled={6} cell={size === "lg" ? 12 : 4} tone="date" />
          </div>
          <span className="ini">{ini}</span>
        </>
      )}
    </div>
  );
}

export function Months({ months, editable, onToggle }: { months: boolean[]; editable?: boolean; onToggle?: (i: number) => void }) {
  const { t } = useI18n();
  const now = new Date().getMonth();
  return (
    <div className="months" role={editable ? "group" : "img"} aria-label={t.season}>
      {months.map((on, i) =>
        editable ? (
          <button type="button" key={i} className={`m ${on ? "on" : ""}`} aria-pressed={on} aria-label={t.monthsLong[i]} onClick={() => onToggle?.(i)}>
            <span className="bar" />
            {t.months[i]}
          </button>
        ) : (
          <div key={i} className={`m ${on ? "on" : ""} ${i === now ? "now" : ""}`} title={t.monthsLong[i]}>
            <span className="bar" />
            {t.months[i]}
          </div>
        ),
      )}
    </div>
  );
}

export function SeasonPill({ months }: { months: boolean[] }) {
  const { t } = useI18n();
  const s = seasonState(months);
  if (s.kind === "now") return <span className="pill now">{t.inSeason}</span>;
  if (s.kind === "all") return <span className="pill now">{t.allYear}</span>;
  if (s.kind === "next") return <span className="pill">{fill(t.nextReady, { m: t.monthsLong[s.month] })}</span>;
  return <span className="pill">{t.noSeason}</span>;
}

export function Toast({ toast, undoLabel }: { toast: { label: string; undo: () => void } | null; undoLabel: string }) {
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <span>{toast.label}</span>
      <button className="chip" onClick={toast.undo}>{undoLabel}</button>
    </div>
  );
}
