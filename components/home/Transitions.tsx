"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * How the homepage's sections hand over to each other. Every one is scrubbed by the scroll,
 * so nothing ever holds the page or makes anyone wait:
 *   first screen → work: the stage sinks back and dims while the work slides up over it
 *   as a panel that widens to the edges;
 *   work → about: the red ribbon across the seam runs sideways with the scroll;
 *   contact → footer: the name in the footer rises as the page lifts off it.
 * With reduced motion asked for, the sections simply follow one another.
 */
export function Transitions() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = document.querySelector<HTMLElement>(".stage");
      const work = document.querySelector<HTMLElement>(".wk");
      const ribbon = document.querySelector<HTMLElement>("[data-ribbon]");
      const footName = document.querySelector<HTMLElement>(".foot-name");
      const main = document.querySelector<HTMLElement>("main");

      if (stage && work) {
        gsap.fromTo(
          stage,
          { yPercent: 0, scale: 1, opacity: 1 },
          { yPercent: 36, scale: 0.94, opacity: 0.2, ease: "none", scrollTrigger: { trigger: stage, start: "top top", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(
          work,
          { clipPath: "inset(0% 4.5% 0% 4.5%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: work, start: "top bottom", end: "top 12%", scrub: true } },
        );
      }

      if (ribbon) {
        gsap.fromTo(
          ribbon,
          { xPercent: 0 },
          { xPercent: -18, ease: "none", scrollTrigger: { trigger: ribbon, start: "top bottom", end: "bottom top", scrub: true } },
        );
      }

      if (footName && main) {
        gsap.fromTo(
          footName,
          { yPercent: 70 },
          { yPercent: 0, ease: "none", scrollTrigger: { trigger: main, start: "bottom bottom", end: () => `+=${footName.closest("footer")?.offsetHeight ?? 300}`, scrub: true } },
        );
      }
    });

    return () => mm.revert();
  }, []);

  return null;
}
