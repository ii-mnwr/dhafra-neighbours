"use client";
// Baqi motion: springs as CSS linear() easings, run through the Web Animations API.
// Spec: docs/research-wallet-cards.md §6.4 (M1–M10). Transform and opacity only.
// Every motion has a reduced-motion version: the end state, or a 200 ms cross-fade. No loops.

import { springEasing, SPRING, type Spring } from "./spring";
export { springEasing, SPRING, type Spring };

export function reducedMotion() {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Run keyframes on a spring. Under reduced motion: a 200 ms opacity fade to the end state, or nothing.
export function springAnimate(el: Element, keyframes: Keyframe[], spring: Spring, opts: { delay?: number; fadeOnReduce?: boolean } = {}) {
  if (reducedMotion()) {
    if (!opts.fadeOnReduce) return null;
    return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  }
  const { easing, ms } = springEasing(spring);
  return el.animate(keyframes, { duration: ms, easing, delay: opts.delay ?? 0, fill: "backwards" });
}

// A quadratic arc from (0,0) to (dx,dy), sampled as keyframes; the spring easing runs along it.
export function arcKeyframes(dx: number, dy: number, endScale: number, lift = 96): Keyframe[] {
  const cx = dx * 0.25, cy = Math.min(dy, 0) - lift;
  const out: Keyframe[] = [];
  const n = 12;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = 2 * (1 - t) * t * cx + t * t * dx;
    const y = 2 * (1 - t) * t * cy + t * t * dy;
    const s = 1 + (endScale - 1) * t;
    out.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`, opacity: t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15 * 0.6, offset: t });
  }
  return out;
}
