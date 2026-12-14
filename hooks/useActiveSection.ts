import { useEffect, useState } from "react";

/**
 * Deterministic scroll-spy for section & nested-plate navigation:
 * - Resolves the deepest/latest tracked element whose top has crossed 32% of the viewport,
 *   working identically when scrolling downward or upward (including nested #projects > #plate-*).
 * - Preserves top-of-page and bottom-of-page fallbacks so short closing sections always highlight.
 * - Uses one rAF-throttled passive scroll/resize listener (zero synchronous layout reads per pixel).
 */
export function useActiveSection(sectionIds: string[]): string {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? "");

  useEffect(() => {
    if (sectionIds.length === 0) return;
    const firstId = sectionIds[0];
    const lastId = sectionIds[sectionIds.length - 1];

    let raf = 0;
    const update = () => {
      raf = 0;
      if (window.scrollY <= 8) {
        setActiveId((prev) => (prev === firstId ? prev : firstId));
        return;
      }

      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
        setActiveId((prev) => (prev === lastId ? prev : lastId));
        return;
      }

      const triggerY = window.innerHeight * 0.32;
      let next = firstId;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          next = id;
        }
      }

      setActiveId((prev) => (prev === next ? prev : next));
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [sectionIds]);

  return activeId;
}

/**
 * Tracks whether the viewport has scrolled past a small top threshold (default 16px).
 * Triggers at most one React state update when crossing the boundary.
 */
export function useScrolled(threshold = 16): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const past = window.scrollY > threshold;
      setScrolled((prev) => (prev === past ? prev : past));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [threshold]);

  return scrolled;
}
