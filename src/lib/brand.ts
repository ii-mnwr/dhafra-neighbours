// The family materials: one per craft. Cards are objects, so these never change with the theme.
// See design/BRAND.md (chapter 3 of the brand book).
import type { Kind } from "./store";

export type Craft = {
  cls: string; // CSS class that paints the card front
  ring: string; // season ring colour: the material, a step darker
  mini: string; // name colour on the mini card
  material: string;
};

export const CRAFTS: Record<Kind, Craft> = {
  honey: { cls: "k-honey", ring: "#b8741a", mini: "#26170e", material: "Sidr honey, held to daylight" },
  dates: { cls: "k-date", ring: "#5a2c16", mini: "#f3e2c4", material: "Khalas date flesh" },
  sadu: { cls: "k-sadu", ring: "#9e2a22", mini: "#231812", material: "Sadu wool: madder red, goat-hair black, undyed white" },
  perfume: { cls: "k-oud", ring: "#8a6a2a", mini: "#dcbb72", material: "Oud smoke and the gold of the oil" },
  food: { cls: "k-food", ring: "#9e432a", mini: "#fff3e6", material: "Luqaimat glazed with date syrup" },
  other: { cls: "k-plain", ring: "#5c4a3a", mini: "#f6ecdc", material: "Palm trunk: the plain card for a new craft" },
};

const X = 'xmlns="http://www.w3.org/2000/svg"';
const uri = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;

// Khoos plait: strands 1 nuqta wide on a 2-nuqta column, 3 nuqta tall; one strand in four dyed.
export function plaitSVG(cols = 4, h = 12, col = 8) {
  let p = "";
  for (let c = 0; c < cols; c++) {
    const x = c * col, d = c % 4 === 2, w = col / 2;
    p += `<path d="M${x} 0h${w}l${w} ${h / 2}h-${w}z" fill="${d ? "#7a2b1f" : c % 2 ? "#e0c58a" : "#ead39c"}" stroke="#9a7b3f" stroke-width=".4"/>`;
    p += `<path d="M${x + w} ${h / 2}h${w}l-${w} ${h / 2}h-${w}z" fill="${d ? "#5e2017" : c % 2 ? "#c4a463" : "#cfb071"}" stroke="#9a7b3f" stroke-width=".4"/>`;
  }
  return `<svg ${X} width="${cols * col}" height="${h}" viewBox="0 0 ${cols * col} ${h}" preserveAspectRatio="none"><rect width="${cols * col}" height="${h}" fill="#b8975a"/>${p}</svg>`;
}

const weave = (bg: string, a: string, b: string) =>
  `<svg ${X} width="16" height="16"><rect width="16" height="16" fill="${bg}"/><g stroke="${a}" stroke-width="1.2"><path d="M2 0v8M5 0v8M0 10h8M0 13h8M10 8v8M13 8v8M8 2h8M8 5h8"/></g>${b ? `<path d="M0 8h16M8 0v16" stroke="${b}" stroke-width=".4"/>` : ""}</svg>`;

// CSS custom properties that carry the textures. Set once on :root by <BrandTextures/>.
export const TEXTURES: Record<string, string> = {
  "--plait": uri(plaitSVG()),
  "--weave": uri(`<svg ${X} width="12" height="12"><rect width="12" height="12" fill="#dcc28a"/><g stroke="#c2a467" stroke-width=".8"><path d="M2 0v6M4 0v6M0 8h6M0 10h6M8 6v6M10 6v6M6 2h6M6 4h6"/></g><path d="M0 6h12M6 0v12" stroke="#b39456" stroke-width=".6"/></svg>`),
  "--comb": uri(`<svg ${X} width="20.78" height="36"><path d="M10.39 0L20.78 6V18L10.39 24L0 18V6Z M10.39 24V36" fill="none" stroke="#7a4708" stroke-opacity=".28" stroke-width="1.1"/></svg>`),
  "--sadu": uri(`<svg ${X} width="24" height="44"><rect width="24" height="44" fill="#1d1613"/><rect y="4" width="24" height="2" fill="#f3ece0"/><rect y="6" width="24" height="13" fill="#9e2a22"/><path d="M0 19l6-11 6 11zM12 19l6-11 6 11z" fill="#f3ece0"/><rect y="19" width="24" height="2" fill="#f3ece0"/><circle cx="6" cy="25.5" r="1.5" fill="#f3ece0"/><circle cx="18" cy="25.5" r="1.5" fill="#f3ece0"/><rect y="30" width="24" height="2" fill="#f3ece0"/><rect y="32" width="24" height="10" fill="#9e2a22"/><path d="M6 33l4 4-4 4-4-4zM18 33l4 4-4 4-4-4z" fill="#1d1613"/></svg>`),
  "--sesame": uri(`<svg ${X} width="16" height="16"><ellipse cx="4" cy="5" rx="1.7" ry=".9" transform="rotate(-30 4 5)" fill="#ffe7cf" fill-opacity=".2"/><ellipse cx="12" cy="12" rx="1.7" ry=".9" transform="rotate(25 12 12)" fill="#ffe7cf" fill-opacity=".2"/></svg>`),
  // The palm mat under each ground: Sabkha (day) and Liwa mud brick (sundown).
  "--mat-mudbrick": uri(weave("#b8926a", "#ad8761", "")),
  "--mat-sabkha": uri(weave("#e8e5de", "#dfdbd2", "")),
};

// Palm frond lines on the date card, oud smoke on the oud card. Fixed geometry, so computed once.
export const FROND_PATH = (() => {
  let d = "M190 235 Q270 120 372 40";
  for (let t = 0.08; t < 1; t += 0.055) {
    const x = (1 - t) * (1 - t) * 190 + 2 * (1 - t) * t * 270 + t * t * 372;
    const y = (1 - t) * (1 - t) * 235 + 2 * (1 - t) * t * 120 + t * t * 40;
    const L = 34 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 6;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(-L * 0.25).toFixed(1)} ${(-L).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}l${L.toFixed(1)} ${(L * 0.15).toFixed(1)}`;
  }
  return d;
})();
