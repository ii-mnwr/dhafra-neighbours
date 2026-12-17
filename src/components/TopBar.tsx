"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { Icon } from "./Icons";
import { GroundButton } from "./GroundButton";

// The wordmark: Fraunces for Baqi, Markazi Text for باقي one step larger, on a shared baseline.
export function Wordmark({ arOnly = false }: { arOnly?: boolean }) {
  return (
    <span className="wm-in" style={{ display: "inline-flex", alignItems: "baseline", gap: 8, direction: "ltr" }}>
      {!arOnly && <span className="l" lang="en">Baqi</span>}
      {!arOnly && <span className="d" aria-hidden="true">·</span>}
      <span className="a" lang="ar">باقي</span>
    </span>
  );
}

export function TopBar({ back, children, hideLang = false }: { back?: { href: string; label: string }; children?: React.ReactNode; hideLang?: boolean }) {
  const { t, toggleLang } = useI18n();
  return (
    <header className="top">
      <div className="top-in">
        {back ? (
          <Link href={back.href} className="backlink"><Icon name="back" size={20} />{back.label}</Link>
        ) : (
          <Link href="/" className="wm" aria-label="Baqi · باقي"><Wordmark /></Link>
        )}
        {children}
        <div className="top-acts">
          {/* A back link that already goes to My cards replaces the chip, so it is not there twice. */}
          {back?.href !== "/kept" && <Link href="/kept" className="ctl">{t.myCards}</Link>}
          <GroundButton />
          {!hideLang && <button type="button" className="ctl" onClick={toggleLang} lang={t.langCode}>{t.lang}</button>}
        </div>
      </div>
    </header>
  );
}

export function Toast({ toast, undoLabel }: { toast: { label: string; undo: () => void } | null; undoLabel: string }) {
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <span>{toast.label}</span>
      <button type="button" onClick={toast.undo}>{undoLabel}</button>
    </div>
  );
}
