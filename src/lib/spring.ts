// Pure spring maths (no browser APIs), shared by the server layout and the client motion helpers.
export type Spring = { duration: number; bounce: number }; // perceptual duration in seconds, bounce 0..1

export const SPRING = {
  open: { duration: 0.5, bounce: 0.15 },  // M2: a tapped card rises to the front
  close: { duration: 0.45, bounce: 0 },   // M3: the rest of the deck settles
  flip: { duration: 0.6, bounce: 0.12 },  // M4: turn the card over
  keep: { duration: 0.55, bounce: 0.1 },  // M5: the card flies into the tray
  gap: { duration: 0.35, bounce: 0 },     // M8: the deck closes the gap after a removal
  stamp: { duration: 0.35, bounce: 0.2 }, // M11: the "Kept" stamp strikes the card and settles (research §6.6)
} as const;

const cache = new Map<string, { easing: string; ms: number }>();

// Sample a damped spring (ζ = 1 − bounce, ω = 2π / duration) until it settles, as a CSS linear() easing.
// Same mapping as Motion's duration + bounce; the returned ms is how long the spring takes to settle.
export function springEasing({ duration, bounce }: Spring) {
  const key = `${duration}:${bounce}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const w = (2 * Math.PI) / duration;
  const z = Math.max(0.001, 1 - bounce);
  const x = (t: number) => {
    if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
  };
  // Settle: within 0.1% and staying there.
  let end = duration;
  for (let t = duration * 0.5; t < duration * 4; t += 0.01) {
    let calm = true;
    for (let u = t; u < t + 0.15; u += 0.01) if (Math.abs(1 - x(u)) > 0.001) { calm = false; break; }
    if (calm) { end = t; break; }
  }
  const n = 48;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) pts.push((i === n ? 1 : x((end * i) / n)).toFixed(4));
  const out = { easing: `linear(${pts.join(", ")})`, ms: Math.round(end * 1000) };
  cache.set(key, out);
  return out;
}

