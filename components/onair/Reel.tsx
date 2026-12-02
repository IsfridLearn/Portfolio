"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PhotoLightbox } from "@/components/sections/PhotoLightbox";
import { ContentImage } from "@/components/ui/ContentImage";
import { brands, titles } from "@/data/beyond";
import { photos } from "@/data/photos";
import type { Photo } from "@/types";

type ReelPhoto = Photo & { lang?: string };

const REEL: ReelPhoto[] = [
  { ...photos.patnubay, lang: "fil" },
  photos.gold,
  photos.stage,
  { ...photos.ginoo, lang: "fil" },
  photos.set,
  photos.profile,
];

/**
 * Beyond the screen as the reel. Photographs run in one line as red prints; the one
 * in the middle of the screen develops into its true black and white, as does any
 * you point at. On wide screens scrolling runs the reel sideways; elsewhere it swipes.
 * Every photograph opens in the full-screen viewer.
 */
export function Reel() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const pin = section?.querySelector<HTMLElement>(".reel-pin");
    if (!section || !track || !pin) return;
    const items = [...track.querySelectorAll<HTMLElement>(".reel-item")];
    let frame = 0;
    const markLit = () => {
      frame = 0;
      const mid = window.innerWidth / 2;
      let best = -1;
      let bestDistance = Infinity;
      items.forEach((item, i) => {
        const box = item.getBoundingClientRect();
        const distance = Math.abs(box.left + box.width / 2 - mid);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      });
      items.forEach((item, i) => item.classList.toggle("lit", i === best));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(markLit);
    };

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      section.classList.add("is-pinned");
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      // The tween's own update follows the smoothed position, so the developed photo is always the one in the middle.
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        onUpdate: queue,
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform" });
        section.classList.remove("is-pinned");
      };
    });
    track.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      media.revert();
      track.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section ref={sectionRef} id="beyond" className="ox-reel" aria-labelledby="beyond-title">
      <div className="reel-pin">
        <header className="scene-head">
          <div>
            <p className="mono-label">
              <b>Scene 04</b> Beyond the screen
            </p>
            <h2 id="beyond-title">The reel: on camera and on stage.</h2>
          </div>
          <p>Model, brand ambassador and pageant titleholder. Open any photograph to see it full screen.</p>
        </header>

        <div ref={trackRef} className="reel-track">
          <div className="reel-intro">
            <div>
              <h3>Titles</h3>
              <ul>
                {titles.map((title) => (
                  <li key={title.name}>
                    <span lang={title.lang} style={{ color: "var(--ink)", fontWeight: 500 }}>
                      {title.name}
                    </span>
                    <span>{title.year}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Brands</h3>
              <ul>
                {brands.map((brand) => (
                  <li key={brand.name}>
                    <span style={{ color: "var(--ink)", fontWeight: 500 }}>{brand.name}</span>
                    <span>{brand.note ?? ""}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {REEL.map((photo) => (
            <figure key={photo.id} className="reel-item">
              <button type="button" className="reel-photo" data-lightbox={photo.id} aria-label={`View larger: ${photo.label}`}>
                <ContentImage image={photo} sizes="(max-width: 899px) 70vw, 40vw" />
                <span className="duo" aria-hidden="true" />
              </button>
              <figcaption className="reel-cap" lang={photo.lang}>
                {photo.label}
                <span>{photo.file}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <PhotoLightbox photos={REEL} />
    </section>
  );
}
