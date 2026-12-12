"use client";

import { useEffect } from "react";

/**
 * Single shared IntersectionObserver for progressive scroll reveals.
 * - Elements with [data-reveal] render visible in SSR / no-JS / reduced-motion.
 * - Only elements below the initial viewport fold start in "wait", then reveal once ("in")
 *   and immediately unobserve — zero scroll listeners, zero React re-renders, zero repetition.
 */
export function RevealObserver() {
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (nodes.length === 0) return;

    const fold = window.innerHeight * 0.92;
    const queued: HTMLElement[] = [];

    for (const el of nodes) {
      if (el.getBoundingClientRect().top > fold) {
        el.dataset.reveal = "wait";
        queued.push(el);
      }
    }

    if (queued.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.dataset.reveal = "in";
          observer.unobserve(el);
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -5% 0px" },
    );

    for (const el of queued) observer.observe(el);

    return () => {
      observer.disconnect();
      for (const el of queued) {
        if (el.dataset.reveal === "wait") el.dataset.reveal = "in";
      }
    };
  }, []);

  return null;
}
