"use client";

import { useEffect } from "react";

/**
 * Monochrome cursor-lit sheen controller for [data-lit] editorial display headlines.
 * - Active strictly on fine-pointer desktop devices when reduced-motion is off.
 * - Tracks only elements currently intersecting the viewport via IntersectionObserver.
 * - Writes --mx / --my in one rAF batch per pointer move (zero React re-renders).
 */
export function PageEffects() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const litNodes = Array.from(document.querySelectorAll<HTMLElement>("[data-lit]"));
    if (litNodes.length === 0) return;

    const visible = new Set<HTMLElement>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) visible.add(el);
          else visible.delete(el);
        }
      },
      { rootMargin: "120px 0px" },
    );

    for (const el of litNodes) io.observe(el);

    let raf = 0;
    let px = -999;
    let py = -999;

    const flush = () => {
      raf = 0;
      for (const el of visible) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${(px - r.left).toFixed(1)}px`);
        el.style.setProperty("--my", `${(py - r.top).toFixed(1)}px`);
      }
    };

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = window.requestAnimationFrame(flush);
    };

    const onLeave = () => {
      px = -999;
      py = -999;
      if (!raf) raf = window.requestAnimationFrame(flush);
    };

    const onScroll = () => {
      if (px < -500) return;
      if (!raf) raf = window.requestAnimationFrame(flush);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
