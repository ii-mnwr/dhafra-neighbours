// The two grounds (design/BRAND.md, chapter 3):
// - Sabkha: the salt flats of Al Dhafra, by day.
// - Mud brick: the sun-dried walls of the Liwa forts, in lamplight, after sundown.
// The app switches on the real sunrise and sunset at Liwa. The system dark-mode setting is ignored.
// A visitor's own choice (the Day/Sundown button) is stored and always wins.
export type Ground = "sabkha" | "mudbrick";
export const GROUND_KEY = "bq-ground";
export const GROUND_COLOUR: Record<Ground, string> = { sabkha: "#e8e5de", mudbrick: "#b8926a" };

// THE ONE PLACE to change the default: "sun" follows Liwa's sunrise and sunset; "sabkha" or "mudbrick"
// fixes it for everyone who has not chosen.
export const DEFAULT_GROUND: "sun" | Ground = "sun";

// Sunrise and sunset at Liwa (23.12 N, 53.77 E, UTC+4), NOAA's short solar formula. Self-contained on
// purpose: its source is also inlined into the boot script below. Returns minutes after midnight, Liwa time.
export function liwaSun(ms: number): { rise: number; set: number; now: number } {
  const LAT = 23.12, LON = 53.77, TZ = 4;
  const local = new Date(ms + TZ * 3600000); // read with getUTC* to get Liwa's wall clock
  const y = local.getUTCFullYear();
  const doy = Math.floor((Date.UTC(y, local.getUTCMonth(), local.getUTCDate()) - Date.UTC(y, 0, 1)) / 86400000) + 1;
  const days = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  const g = ((2 * Math.PI) / days) * (doy - 1); // noon-ish; the hour term changes the result by seconds
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const r = Math.PI / 180;
  const ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(LAT * r) * Math.cos(decl)) - Math.tan(LAT * r) * Math.tan(decl)) / r;
  return {
    rise: 720 - 4 * (LON + ha) - eq + TZ * 60,
    set: 720 - 4 * (LON - ha) - eq + TZ * 60,
    now: local.getUTCHours() * 60 + local.getUTCMinutes(),
  };
}

export function groundBySun(ms: number): Ground {
  const s = liwaSun(ms);
  return s.now >= s.rise && s.now < s.set ? "sabkha" : "mudbrick";
}

export function autoGround(ms = Date.now()): Ground {
  // A phone set to dark mode gets sundown (mud brick) by day too, until the visitor picks.
  if (typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches) return "mudbrick";
  return DEFAULT_GROUND === "sun" ? groundBySun(ms) : DEFAULT_GROUND;
}

// Runs in <head> before first paint, so the page never flashes the wrong ground or direction.
export const bootScript = `(function(){try{
var liwaSun=${liwaSun.toString()};
var d=document.documentElement,s=localStorage,c=s.getItem(${JSON.stringify(GROUND_KEY)}),l=s.getItem("bq-lang"),def=${JSON.stringify(DEFAULT_GROUND)};
var g=c==="sabkha"||c==="mudbrick"?c:matchMedia("(prefers-color-scheme: dark)").matches?"mudbrick":def!=="sun"?def:(function(){var x=liwaSun(Date.now());return x.now>=x.rise&&x.now<x.set?"sabkha":"mudbrick"})();
d.dataset.theme=g;
var L=l==="ar"||l==="en"?l:((navigator.language||"").indexOf("ar")===0?"ar":"en");
d.lang=L;d.dir=L==="ar"?"rtl":"ltr";
}catch(e){}})();`;
