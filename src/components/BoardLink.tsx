"use client";
import { useState } from "react";
import { fill, useI18n } from "@/lib/i18n";
import { waLink } from "@/lib/client";

export function BoardLinkActions({ link, phone }: { link: string; phone: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <button type="button" className="btn ghost" onClick={async () => { await navigator.clipboard?.writeText(link).catch(() => {}); setCopied(true); }}>
        {copied ? t.copied : t.copyBoard}
      </button>
      <a className="btn ghost" href={waLink(phone, fill(t.boardMsg, { link }))} target="_blank" rel="noopener">{t.sendBoard}</a>
    </div>
  );
}
