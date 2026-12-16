"use client";
import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/motion";

// M9 tilt and sheen (docs/research-wallet-cards.md §6.5): only the open or front card.
// ±6°, smoothed by a spring (stiffness 150, damping 20), never raw input. The light moves more than the card.
// Pointer on desktop. On phones, DeviceOrientation only after an explicit tap, on HTTPS.
// Listeners are removed when the page is hidden, the card is off screen, or tilt is turned off.
const MAX = 6;

export function useTilt(target: React.RefObject<HTMLElement | null>, host: React.RefObject<HTMLElement | null>, enabled: boolean, device: boolean) {
  const st = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, raf: 0, last: 0, active: 0 });

  useEffect(() => {
    const el = target.current, h = host.current;
    if (!enabled || !el || !h || reducedMotion()) return;
    const s = st.current;
    let visible = true;

    const write = () => {
      // rotateX follows vertical tilt, rotateY horizontal. The highlight travels further than the card turns.
      el.style.setProperty("--rx", `${(-s.y * MAX).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(s.x * MAX).toFixed(2)}deg`);
      el.style.setProperty("--lx", `${(50 + s.x * 60).toFixed(1)}%`);
      el.style.setProperty("--ly", `${(50 + s.y * 60).toFixed(1)}%`);
      el.style.setProperty("--so", (Math.min(1, Math.hypot(s.x, s.y) * 1.5) * 0.6 * s.active).toFixed(3));
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - (s.last || now)) / 1000) || 0.016;
      s.last = now;
      for (const [p, v, tgt] of [["x", "vx", "tx"], ["y", "vy", "ty"]] as const) {
        const a = 150 * (s[tgt] - s[p]) - 20 * s[v];
        s[v] += a * dt;
        s[p] += s[v] * dt;
      }
      write();
      const calm = Math.abs(s.tx - s.x) < 0.001 && Math.abs(s.ty - s.y) < 0.001 && Math.abs(s.vx) < 0.001 && Math.abs(s.vy) < 0.001;
      s.raf = calm ? 0 : requestAnimationFrame(step);
    };
    const kick = () => { if (!s.raf && visible) { s.last = 0; s.raf = requestAnimationFrame(step); } };
    const aim = (x: number, y: number) => { s.tx = Math.max(-1, Math.min(1, x)); s.ty = Math.max(-1, Math.min(1, y)); kick(); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = h.getBoundingClientRect();
      s.active = 1;
      aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const onLeave = () => { aim(0, 0); setTimeout(() => { s.active = 0; write(); }, 500); };

    // Phone tilt: calibrated to how the person holds the phone (first 10 samples), low-pass α = 0.15.
    const base = { n: 0, b: 0, g: 0 };
    let fb = 0, fg = 0;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      if (base.n < 10) { base.b += e.beta / 10; base.g += e.gamma / 10; base.n++; return; }
      fb += 0.15 * (e.beta - base.b - fb);
      fg += 0.15 * (e.gamma - base.g - fg);
      s.active = 1;
      aim(fg / 20, fb / 20);
    };

    const attach = () => {
      h.addEventListener("pointermove", onMove);
      h.addEventListener("pointerleave", onLeave);
      if (device) addEventListener("deviceorientation", onOrient);
    };
    const detach = () => {
      h.removeEventListener("pointermove", onMove);
      h.removeEventListener("pointerleave", onLeave);
      removeEventListener("deviceorientation", onOrient);
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
    const onVis = () => { if (document.hidden) { visible = false; detach(); } else { visible = true; attach(); } };
    const io = new IntersectionObserver(([en]) => { const v = en.isIntersecting; if (v !== visible) { visible = v; if (v) attach(); else detach(); } });
    io.observe(h);
    attach();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      detach();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      s.tx = s.ty = s.x = s.y = s.vx = s.vy = 0;
      s.active = 0;
      write();
    };
  }, [enabled, device, target, host]);
}

// Asks for motion access from the visitor's tap (iOS needs it; Android grants it). HTTPS only.
export async function askDeviceTilt(): Promise<boolean> {
  if (typeof window === "undefined" || !window.isSecureContext || typeof DeviceOrientationEvent === "undefined") return false;
  const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
  if (typeof D.requestPermission === "function") {
    try { return (await D.requestPermission()) === "granted"; } catch { return false; }
  }
  return true;
}

export function canDeviceTilt() {
  return typeof window !== "undefined" && window.isSecureContext && typeof DeviceOrientationEvent !== "undefined" && matchMedia("(pointer: coarse)").matches;
}
