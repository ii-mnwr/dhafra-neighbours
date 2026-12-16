"use client";
import { useState } from "react";
import { fill, useI18n } from "@/lib/i18n";
import { waLink } from "@/lib/client";
import { Icon } from "./Icons";

// Copy the private board link, or send it to the family's own WhatsApp.
export function BoardLinkActions({ link, phone, name, paper = false }: { link: string; phone: string; name: string; paper?: boolean }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const cls = paper ? "pbtn w" : "btn o w";
  return (
    <div className="stackv">
      <button type="button" className={cls} onClick={async () => { await navigator.clipboard?.writeText(link).catch(() => {}); setCopied(true); }}>
        <Icon name="copy" size={18} />{copied ? t.copied : t.copyBoard}
      </button>
      <a className={cls} href={waLink(phone, fill(t.boardMsg, { link, name }))} target="_blank" rel="noopener">
        <Icon name="chat" size={18} />{t.sendBoard}
      </a>
    </div>
  );
}
