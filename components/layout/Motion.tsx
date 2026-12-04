"use client";

import { useEffect } from "react";
import { InlineScript } from "@/components/layout/InlineScript";

// Marks the page as scripted before it paints, so things can wait for their entrance
// without flashing. Without JavaScript nothing waits and everything is simply there.
const MARK = `document.documentElement.classList.add("js")`;
const MOVERS = "[data-rise], [data-wipe], [data-fade]";
// Buttons that lean toward the mouse: a few pixels, never enough to move off the pointer.
const MAGNETS = ".btn, .hdr-write, .ct-btn, .stage-sq, [data-magnet]";
const PULL = 0.22;
const REACH = 7;

/**
 * Rise, wipe and fade: each marked element gets its entrance once, as it enters the
 * screen. With reduced motion asked for, everything is shown at once. Also the magnetic
 * buttons (mouse only).
 */
export function Motion() {
  useEffect(() => {
    document.documentElement.classList.add("js");
    const items = [...document.querySelectorAll<HTMLElement>(MOVERS)];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  // Magnetic buttons, for a mouse only: the button follows the pointer a little while it is
  // over it, and springs back when it leaves. Touch and reduced motion get plain buttons.
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    // Each moved button eases toward its goal frame by frame (no CSS transition, so the
    // buttons keep their own colour transitions), and the loop stops once all are at rest.
    const moving = new Map<HTMLElement, { x: number; y: number; gx: number; gy: number }>();
    let held: HTMLElement | null = null;
    let frame = 0;
    const step = () => {
      frame = 0;
      for (const [el, m] of moving) {
        m.x += (m.gx - m.x) * 0.2;
        m.y += (m.gy - m.y) * 0.2;
        const rest = Math.abs(m.gx - m.x) + Math.abs(m.gy - m.y) < 0.05;
        if (rest && m.gx === 0 && m.gy === 0) {
          el.style.transform = "";
          moving.delete(el);
          continue;
        }
        el.style.transform = `translate3d(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px, 0)`;
      }
      if (moving.size) frame = requestAnimationFrame(step);
    };
    const aim = (el: HTMLElement, gx: number, gy: number) => {
      const m = moving.get(el) ?? { x: 0, y: 0, gx: 0, gy: 0 };
      m.gx = gx;
      m.gy = gy;
      moving.set(el, m);
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const el = (event.target as Element).closest<HTMLElement>(MAGNETS);
      if (held && held !== el) aim(held, 0, 0);
      held = el;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const dx = Math.max(-REACH, Math.min(REACH, (event.clientX - (box.left + box.width / 2)) * PULL));
      const dy = Math.max(-REACH, Math.min(REACH, (event.clientY - (box.top + box.height / 2)) * PULL));
      aim(el, dx, dy);
    };
    const onLeave = () => {
      if (held) aim(held, 0, 0);
      held = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      for (const el of moving.keys()) el.style.transform = "";
    };
  }, []);

  return <InlineScript html={MARK} />;
}
