"use client";

import { useEffect } from "react";
import { InlineScript } from "@/components/layout/InlineScript";

// Marks the page as scripted before it paints, so things can wait for their entrance
// without flashing. Without JavaScript nothing waits and everything is simply there.
const MARK = `document.documentElement.classList.add("js")`;
const MOVERS = "[data-rise], [data-wipe], [data-fade]";

/**
 * Rise, wipe and fade: each marked element gets its entrance once, as it enters the
 * screen. With reduced motion asked for, everything is shown at once.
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

  return <InlineScript html={MARK} />;
}
