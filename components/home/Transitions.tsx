"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * How the homepage's sections hand over to each other. Every one is scrubbed by the scroll,
 * so nothing ever holds the page or makes anyone wait:
 *   first screen → work: the stage sinks back under a black veil, its headline leaving
 *   first, while the work rises as a rounded window that opens to the edges, the laptop
 *   already turning in (Work.tsx) and the heading rising as it lands;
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
        // The stage sinks back and darkens (a black veil, not a fade, so it never turns grey);
        // its headline and instruments leave first, faster than the stage itself.
        gsap.fromTo(
          stage,
          { yPercent: 0, scale: 1, "--sink": 0 },
          { yPercent: 22, scale: 0.92, "--sink": 0.82, ease: "none", scrollTrigger: { trigger: stage, start: "top top", end: "bottom top", scrub: true } },
        );
        const copy = stage.querySelector(".stage-copy");
        const tools = stage.querySelectorAll(".stage-out, .stage-idx, .stage-foot, .stage-side");
        if (copy) {
          gsap.fromTo(
            copy,
            { yPercent: 0, opacity: 1 },
            { yPercent: -45, opacity: 0, ease: "power1.in", scrollTrigger: { trigger: stage, start: "top top", end: "55% top", scrub: true } },
          );
        }
        if (tools.length) {
          gsap.fromTo(tools, { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: { trigger: stage, start: "top top", end: "30% top", scrub: true } });
        }
        // The work opens out of a window: inset and rounded as it rises, full bleed as it lands.
        gsap.fromTo(
          work,
          { clipPath: "inset(16svh 12vw 0svh 12vw round 28px)" },
          { clipPath: "inset(0svh 0vw 0svh 0vw round 0px)", ease: "power2.out", scrollTrigger: { trigger: work, start: "top bottom", end: "top top", scrub: true } },
        );
        // Its heading and index rise into place as the page settles.
        const top = work.querySelector(".wk-top");
        if (top) {
          gsap.fromTo(
            top,
            { yPercent: 120, opacity: 0 },
            { yPercent: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: work, start: "top 45%", end: "top 4%", scrub: true } },
          );
        }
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
