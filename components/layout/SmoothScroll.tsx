"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Where a section link lands: just below the recording overlay's bar.
const ANCHOR_OFFSET = -64;

/**
 * Smooth scrolling for the whole site, driven by GSAP's clock so the pinned scenes
 * and the scroll stay in step. The mouse wheel glides; touch screens keep their own
 * native scrolling. With reduced motion asked for, the page scrolls normally and the
 * scenes still read correctly. Also wipes in case-study section titles once. Renders nothing.
 */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false, prevent: (node) => Boolean(node.closest?.("dialog")) });
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Links to a section on this page glide there instead of jumping.
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href*='#']");
      if (!link || link.target === "_blank" || link.classList.contains("skip")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      const offset = target.id === "home" ? 0 : ANCHOR_OFFSET;
      if (lenis) lenis.scrollTo(target, { offset, force: true });
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset });
      history.pushState(null, "", url.hash);
    };
    document.addEventListener("click", handleClick, true);

    // When something locks the page (the photo viewer), the glide pauses too.
    const lockWatch = new MutationObserver(() => {
      if (!lenis) return;
      if (root.style.overflow === "hidden") lenis.stop();
      else if (!root.classList.contains("menu-open")) lenis.start();
    });
    lockWatch.observe(root, { attributes: true, attributeFilter: ["style"] });

    // Case-study section titles below the first screen wipe in once.
    const titles = reduce
      ? []
      : [...document.querySelectorAll<HTMLElement>(".spread-title")].filter((title) => title.getBoundingClientRect().top > window.innerHeight);
    titles.forEach((title) => title.classList.add("wipe-wait"));
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.replace("wipe-wait", "wipe-in");
          reveal.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    titles.forEach((title) => reveal.observe(title));

    // Pinned scenes measure after fonts and images settle.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      if (tick) gsap.ticker.remove(tick);
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("load", refresh);
      lockWatch.disconnect();
      reveal.disconnect();
      titles.forEach((title) => title.classList.remove("wipe-wait", "wipe-in"));
      lenis?.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  return null;
}
