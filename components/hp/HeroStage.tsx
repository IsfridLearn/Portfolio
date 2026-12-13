"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageRail } from "@/components/hp/PageRail";
import type { ContactDetails } from "@/types";

const HeroCanvas = dynamic(
  () => import("@/components/hp/HeroCanvas").then((mod) => mod.HeroCanvas),
  { ssr: false },
);

type HeroStageProps = {
  email: string;
  resume: string;
  links: ContactDetails["links"];
};

/**
 * 3-Act Monochrome + Crimson (#040405 / #F2F2F2 / #E50920) Hero Stage:
 * 01 LIQUID (~165 Molten Obsidian-Crimson Droplets) -> 02 SCULPTURE (Raymarched 3D Organic Crimson Liquid Sculpture)
 * -> 03 PISCES (Two Living 3D Translucent Liquid-Glass Pisces Koi Fish).
 */
export function HeroStage({ email, resume, links }: HeroStageProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const exitProgressRef = useRef(0);
  const pulseSignalRef = useRef(0);
  const visibleRef = useRef(true);
  const [beat, setBeat] = useState(0);
  const [inPage, setInPage] = useState(false);

  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    let raf = 0;
    const sync = () => {
      raf = 0;
      const rect = runway.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(1, runway.offsetHeight - vh);
      const p = Math.max(0, Math.min(1, -rect.top / maxScroll));
      progressRef.current = p;

      // Track Selected Work entering the viewport so Pisces submerges cleanly behind ONE single obsidian veil
      const projectsEl = document.getElementById("projects");
      let exitP = 0;
      let submergeVeil = 0;
      let canvasActive = rect.bottom > -80;

      if (projectsEl) {
        const pRect = projectsEl.getBoundingClientRect();
        // 0 when #projects enters bottom -> 1 when #projects aligns near top
        exitP = Math.max(0, Math.min(1, (vh - pRect.top) / (vh * 0.88)));
        // Single obsidian veil deepens 0 -> 0.84 (matching Temrysh's #veil while letting ~16% living Pisces ghost breathe)
        const clearOut = Math.max(0, Math.min(1, (vh * 0.55 - pRect.bottom) / (vh * 0.45)));
        submergeVeil = exitP * 0.84 + clearOut * 0.16;
        // Pause WebGL completely once #projects clears the viewport (0% GPU burn in About..Contact)
        canvasActive = pRect.bottom > vh * 0.08;
      }

      exitProgressRef.current = exitP;
      visibleRef.current = canvasActive;

      // Drive HUD exhale & obsidian submerge veil directly via CSS vars (zero React re-renders per scroll pixel)
      if (hudRef.current) {
        const hudOut = Math.max(0, Math.min(1, exitP * 1.65));
        hudRef.current.style.setProperty("--exit", hudOut.toFixed(3));
      }
      if (veilRef.current) {
        veilRef.current.style.setProperty("--submerge", submergeVeil.toFixed(3));
      }
      if (backdropRef.current) {
        backdropRef.current.style.visibility = canvasActive ? "visible" : "hidden";
      }

      const nextBeat = p < 0.30 ? 0 : p < 0.72 ? 1 : 2;
      setBeat((prev) => (prev === nextBeat ? prev : nextBeat));
      const nextInPage = exitP > 0.35;
      setInPage((prev) => (prev === nextInPage ? prev : nextInPage));
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const jumpToStage = (target: number) => {
    const runway = runwayRef.current;
    if (!runway) return;
    const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = runway.offsetTop + target * maxScroll;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section className="hp-stage-runway" id="top" ref={runwayRef} aria-labelledby="hp-name">
      {/* Persistent fixed backdrop stays smoothly behind the rising Selected Work stage, then sleeps below it */}
      <div className="hp-gl-backdrop" ref={backdropRef} aria-hidden="true">
        <HeroCanvas
          progressRef={progressRef}
          exitProgressRef={exitProgressRef}
          pulseSignalRef={pulseSignalRef}
          visibleRef={visibleRef}
        />
        <div className="hp-stage-veil" />
        <div className="hp-submerge-veil" ref={veilRef} />
      </div>

      <div className="hp-stage-sticky">
        <div className="hp-stage-hud" ref={hudRef}>
          <div className="hp-stage-caption hp-lbl">
            <span>ANDREI SANCHEZ</span>
            <span aria-hidden="true">—</span>
            <span>SOFTWARE DEVELOPER</span>
          </div>

          <div className="hp-stage-titles">
            <h1
              id="hp-name"
              className={beat === 0 ? "hp-hero-ttl is-on" : beat > 0 ? "hp-hero-ttl is-past" : "hp-hero-ttl"}
              translate="no"
            >
              <span>Andrei</span>
              <span>Sanchez</span>
            </h1>
            <p className={beat === 1 ? "hp-hero-ttl is-on" : beat > 1 ? "hp-hero-ttl is-past" : "hp-hero-ttl"} aria-hidden={beat !== 1}>
              <span>Systems</span>
              <span>with weight</span>
            </p>
            <p className={beat === 2 ? "hp-hero-ttl is-on" : "hp-hero-ttl"} aria-hidden={beat !== 2}>
              <span>Built to</span>
              <span>move</span>
            </p>
          </div>

          <div className="hp-stage-notes">
            <div className={beat === 0 ? "hp-note is-on" : "hp-note"} aria-hidden={beat !== 0}>
              <span className="hp-beat-k hp-lbl">01 · ORIGIN</span>
              <p className="hp-stage-bio">
                Software developer in Davao City. Every product starts as separate ideas in motion — I turn them into real full-stack web apps in <b>Next.js</b> &amp; <b>Supabase</b> and Android apps in <b>Java</b>.
              </p>
              <div className="hp-stage-chips">
                <Link className="hp-chip hp-chip-btn" href="/work/isfridia">
                  <span className="hp-dot" aria-hidden="true" />
                  <span translate="no">Isfridia</span>
                  <span className="hp-chip-cue" aria-hidden="true">↗</span>
                </Link>
                <Link className="hp-chip hp-chip-btn" href="/work/dabashare">
                  <span className="hp-dot" aria-hidden="true" />
                  <span translate="no">DabaShare</span>
                  <span className="hp-chip-cue" aria-hidden="true">↗</span>
                </Link>
                <Link className="hp-chip hp-chip-btn" href="/work/rentdavao">
                  <span className="hp-ring" aria-hidden="true" />
                  <span translate="no">RentDavao</span>
                  <span className="hp-chip-cue" aria-hidden="true">↗</span>
                </Link>
              </div>
              <div className="hp-stage-acts">
                {email && (
                  <a className="hp-cta" href="#contact">
                    Email me
                  </a>
                )}
                {links.map((link) => (
                  <a key={link.label} className="hp-u hp-lbl" href={link.href} target="_blank" rel="noreferrer">
                    {link.label} <span className="arw-ne" aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
                {resume && (
                  <a className="hp-u hp-lbl" href={resume} target="_blank" rel="noreferrer">
                    Resume <span className="arw-ne" aria-hidden="true">↗</span>
                    <span className="sr-only"> (PDF, opens in a new tab)</span>
                  </a>
                )}
              </div>
            </div>

            <div className={beat === 1 ? "hp-note is-on" : "hp-note"} aria-hidden={beat !== 1}>
              <span className="hp-beat-k hp-lbl">02 · SCULPTURE</span>
              <p className="hp-stage-bio">
                Pulling loose ideas into living form — PostgreSQL row-level security, realtime Firebase listeners, and clean TypeScript interfaces. Move your cursor to orbit the sculpture or click to surge.
              </p>
            </div>

            <div className={beat === 2 ? "hp-note is-on" : "hp-note"} aria-hidden={beat !== 2}>
              <span className="hp-beat-k hp-lbl">03 · PISCES</span>
              <p className="hp-stage-bio">
                Two living systems moving in balance — responsive web interfaces and native Android apps built to feel natural. Move your cursor to guide the pair, or scroll down to explore the projects I’ve shipped.
              </p>
              <div className="hp-stage-acts">
                <a className="hp-u hp-lbl" href="#projects">
                  Selected work <span className="arw-d" aria-hidden="true">↓</span>
                </a>
              </div>
            </div>
          </div>

          <a
            className={beat === 2 ? "hp-scroll-cue hp-lbl is-end" : "hp-scroll-cue hp-lbl"}
            href="#projects"
          >
            <span>{beat === 2 ? "SELECTED WORK" : "SCROLL"}</span>
            <span className="arw-d" aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      {/* Unified Temrysh-style fixed right-edge index rail spanning 01..03 hero acts + Projects..Contact */}
      <PageRail beat={beat} inPage={inPage} onJumpAct={jumpToStage} />
    </section>
  );
}
