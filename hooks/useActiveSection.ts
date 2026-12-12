import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently in view, with a bottom-of-page fallback so short
 * closing sections (such as #contact) always highlight when scrolled to the bottom.
 * Scroll checks are rAF-throttled to avoid synchronous layout reads per scroll pixel.
 * `sectionIds` must be a stable array, such as a module-level constant.
 */
export function useActiveSection(sectionIds: string[]): string {
  const [activeId, setActiveId] = useState(sectionIds[0]);

  useEffect(() => {
    const lastId = sectionIds[sectionIds.length - 1];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );

    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        if (window.scrollY <= 8) {
          setActiveId(sectionIds[0]);
        } else if (lastId && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
          setActiveId(lastId);
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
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
