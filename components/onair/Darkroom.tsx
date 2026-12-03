"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PhotoLightbox } from "@/components/sections/PhotoLightbox";
import { ContentImage } from "@/components/ui/ContentImage";
import { brands, titles } from "@/data/beyond";
import { photos } from "@/data/photos";
import type { Photo } from "@/types";

type Print = Photo & { lang?: string; kind: "Pageant" | "Shoot" | "Portrait"; year?: string };

const PRINTS: Print[] = [
  { ...photos.ginoo, lang: "fil", kind: "Pageant", year: "2026" },
  { ...photos.patnubay, lang: "fil", kind: "Pageant", year: "2025" },
  { ...photos.stage, kind: "Pageant" },
  { ...photos.gold, kind: "Shoot" },
  { ...photos.set, kind: "Shoot" },
  { ...photos.profile, kind: "Portrait" },
];
const KINDS = ["Pageant", "Shoot", "Portrait"] as const;
const pad = (value: number) => String(value).padStart(2, "0");
const DEVELOP_MS = 1100;

/**
 * Beyond the screen as a darkroom. Under the red safelight each photograph is a red
 * print; the cursor develops it into its true black and white where it points, and
 * holding it there develops the whole print. Scrolling brings up the next print; the
 * contact strip and the category jumps move anywhere; any print opens full screen.
 */
export function Darkroom() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [current, setCurrent] = useState(0);
  const [developed, setDeveloped] = useState<boolean[]>(() => PRINTS.map(() => false));
  const holdRef = useRef(0);
  const print = PRINTS[current];

  useEffect(() => {
    const section = sectionRef.current;
    const pin = section?.querySelector<HTMLElement>(".dr-pin");
    if (!section || !pin) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      section.classList.add("is-pinned");
      const trigger = ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: () => `+=${PRINTS.length * window.innerHeight * 0.7}`,
        pin: true,
        scrub: true,
        snap: { snapTo: 1 / (PRINTS.length - 1), inertia: false, delay: 0.12, duration: { min: 0.2, max: 0.5 } },
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const next = Math.round(self.progress * (PRINTS.length - 1));
          setCurrent((value) => (value === next ? value : next));
        },
      });
      triggerRef.current = trigger;
      return () => {
        triggerRef.current = null;
        trigger.kill();
        section.classList.remove("is-pinned");
      };
    });
    return () => media.revert();
  }, []);

  const go = (index: number) => {
    const next = Math.max(0, Math.min(PRINTS.length - 1, index));
    const trigger = triggerRef.current;
    if (trigger) {
      const y = trigger.start + (next / (PRINTS.length - 1)) * (trigger.end - trigger.start);
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(y, { duration: 0.9, force: true });
      else window.scrollTo({ top: y, behavior: "smooth" });
    }
    setCurrent(next);
  };

  // The safelight loupe: where the cursor points, the print is already developed.
  const onMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${(((event.clientX - box.left) / box.width) * 100).toFixed(1)}%`);
    event.currentTarget.style.setProperty("--my", `${(((event.clientY - box.top) / box.height) * 100).toFixed(1)}%`);
  };
  const onEnter = (index: number) => {
    window.clearTimeout(holdRef.current);
    holdRef.current = window.setTimeout(() => setDeveloped((list) => list.map((value, i) => (i === index ? true : value))), DEVELOP_MS);
  };
  const onLeave = () => window.clearTimeout(holdRef.current);

  return (
    <section ref={sectionRef} id="beyond" className="ox-dark" aria-labelledby="beyond-title">
      <div className="dr-pin">
        <div className="dr-panel">
          <p className="mono-label">
            <b>Scene 04</b> Beyond the screen
          </p>
          <h2 id="beyond-title">The darkroom.</h2>
          <p className="dr-lede">Model, brand ambassador and pageant titleholder. Point at a print to develop it.</p>
          <nav className="dr-kinds" aria-label="Jump to a kind of photograph">
            {KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                aria-pressed={print.kind === kind}
                onClick={() => go(PRINTS.findIndex((item) => item.kind === kind))}
              >
                {kind}
              </button>
            ))}
          </nav>
          <div className="dr-caption" aria-live="polite">
            <p className="dr-count">
              {pad(current + 1)} / {pad(PRINTS.length)}
            </p>
            <p className="dr-label" lang={print.lang}>
              {print.label}
            </p>
            <p className="dr-meta">
              {print.file}, {print.kind}
              {print.year ? `, ${print.year}` : ""}
            </p>
            <button type="button" className="ox-btn" data-lightbox={print.id}>
              View full screen
            </button>
          </div>
        </div>

        <div className="dr-tray">
          {PRINTS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`dr-print${i === current ? " on" : i < current ? " past" : ""}${developed[i] ? " developed" : ""}`}
              data-lightbox={item.id}
              aria-label={`View larger: ${item.label}`}
              aria-hidden={i !== current}
              tabIndex={i === current ? 0 : -1}
              onPointerMove={onMove}
              onPointerEnter={() => onEnter(i)}
              onPointerLeave={onLeave}
              onFocus={() => onEnter(i)}
              onBlur={onLeave}
            >
              <ContentImage image={item} sizes="(max-width: 899px) 92vw, 56vw" />
              <span className="dr-safelight" aria-hidden="true" />
              <span className="dr-lens" aria-hidden="true">
                <ContentImage image={item} sizes="(max-width: 899px) 92vw, 56vw" />
              </span>
            </button>
          ))}
        </div>

        <div className="dr-strip" role="group" aria-label="Contact strip">
          {PRINTS.map((item, i) => (
            <button key={item.id} type="button" aria-current={i === current} aria-label={item.label} onClick={() => go(i)}>
              <ContentImage image={item} sizes="96px" />
            </button>
          ))}
        </div>
      </div>

      <div className="dr-credits">
        <div>
          <h3>Titles</h3>
          <ul>
            {titles.map((title) => (
              <li key={title.name}>
                <span lang={title.lang}>{title.name}</span>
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
                <span>{brand.name}</span>
                <span>{brand.note ?? ""}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <PhotoLightbox photos={PRINTS} />
    </section>
  );
}
