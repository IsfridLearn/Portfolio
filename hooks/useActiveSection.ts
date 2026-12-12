import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently in view, with a bottom-of-page fallback so short
 * closing sections (such as #contact) always highlight when scrolled to the bottom.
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

    const onScroll = () => {
      if (window.scrollY <= 8) {
        setActiveId(sectionIds[0]);
      } else if (lastId && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
        setActiveId(lastId);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [sectionIds]);

  return activeId;
}
