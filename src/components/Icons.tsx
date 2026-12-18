// Icons from the brand book (chapter 9): 24 px grid, 1.5 px stroke, round joins, no fills.
// They sit next to a word; they never replace it. Only Back and Next mirror in Arabic.
const P: Record<string, string> = {
  keep: "M6 3h12v18l-6-4.5L6 21Z",
  turn: "M5 9a7 7 0 0 1 13-3M19 15a7 7 0 0 1-13 3M18 2v4h-4M6 22v-4h4",
  chat: "M4 20l1.5-4.2A8 8 0 1 1 8.5 19Z",
  remind: "M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6ZM10 19a2 2 0 0 0 4 0",
  sent: "M5 12.5l4.5 4.5L19 7",
  waiting: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2",
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  more: "M6 9l6 6 6-6",
  print: "M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7Z",
  scan: "M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M8 8h8v8H8Z",
  town: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11ZM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5",
  season: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v4M21 12h-4M12 21v-4M3 12h4",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  lamp: "M9 21h6M10 18h4M12 3c-3 4-4 6-4 8a4 4 0 0 0 8 0c0-2-1-4-4-8Z",
  edit: "M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4",
  trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  copy: "M8 8h12v12H8ZM4 16V4h12",
  send: "M21 3 3 10.5l7.5 3L21 3ZM21 3l-7.5 18-3-7.5",
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  const mirror = name === "back" || name === "next";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={[mirror ? "mirror" : "", className].filter(Boolean).join(" ") || undefined}>
      <path d={P[name]} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const CHIP_ICON = {
  season: <circle cx="6" cy="6" r="3.5" fill="currentColor" />,
  wait: (<><circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M6 3.5V6l1.8 1.2" fill="none" stroke="currentColor" strokeWidth="1.4" /></>),
  sent: <path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" />,
  err: <path d="M6 2.5v4.5M6 9v.6" stroke="currentColor" strokeWidth="1.8" />,
};
export type Signal = keyof typeof CHIP_ICON;

// Status is colour + icon + word, never colour alone.
export function Chip({ kind, children, lang }: { kind: Signal; children: React.ReactNode; lang?: string }) {
  return (
    <span className={`chip ${kind}`} lang={lang}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">{CHIP_ICON[kind]}</svg>
      {children}
    </span>
  );
}
