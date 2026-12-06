"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { caseStudyHref, projects } from "@/data/projects";
import type { Project } from "@/types";

type LenisLike = { scrollTo: (target: number, options?: { force?: boolean }) => void };

// The first stretch of the scroll is the laptop arriving and opening; the rest is shared
// evenly between the projects.
const INTRO = 0.12;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
// Overshoots a touch, then settles: the phone standing up.
const backOut = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
// The angle each project is shown at (yaw and pitch added in degrees, and a scale), so
// every project gets a view of its own; the laptop turns to the next as its screen arrives.
const POSES: readonly (readonly [number, number, number])[] = [
  [0, 0, 1],
  [24, 3, 0.97],
  [6, -2, 1.02],
  [16, 2, 0.99],
];
const pad = (n: number) => String(n).padStart(2, "0");

/** The screens a project shows on the laptop: its landscape screenshots. */
const pagesOf = (project: Project) => project.shots.filter((shot) => shot.width >= shot.height);
const PHONE = projects.findIndex((project) => pagesOf(project).length === 0);

/** A title set letter by letter, kept whole word by word, so each letter can rise into place. */
function Title({ text }: { text: string }) {
  return (
    <h3 className="wk-title" aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} className="wk-word" aria-hidden="true">
          {[...word].map((letter, i) => (
            <span key={i} className="wk-mask">
              <i>{letter}</i>
            </span>
          ))}
        </span>
      ))}
    </h3>
  );
}

/** A project without screenshots (a private Android app): its logo and what can be rented. */
function Poster({ project, small }: { project: Project; small?: boolean }) {
  return (
    <div className={small ? "wk-poster wk-poster-sm" : "wk-poster"}>
      {/* eslint-disable-next-line @next/next/no-img-element -- an SVG logo inside a 3D-transformed screen */}
      <img src={project.cover.src} alt="" width={project.cover.width} height={project.cover.height} />
      {project.cover.caption && <p className="wk-poster-cap">{project.cover.caption}</p>}
      {!small && project.pitch.list && (
        <ul>
          {project.pitch.list.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Selected work, on paper: one laptop for every project. It arrives closed, opens and
 * lights up, scrolls through each project's real pages, and turns while the next project
 * wipes up over its screen. The Android app gets a phone that stands up beside it.
 * The motion follows the scroll through an eased value, so it glides; with reduced
 * motion the laptop stays still and only the screen and the text change.
 */
export function Work() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const q = <E extends Element = HTMLElement>(sel: string) => section.querySelector<E>(sel);
    const qa = <E extends Element = HTMLElement>(sel: string) => [...section.querySelectorAll<E>(sel)];
    const lap = q(".wk-lap"), floor = q(".wk-floor"), lid = q(".wk-lid"), power = q(".wk-power"), wrap = q(".wk-scene");
    const phone = q(".wk-phone"), phoneShadow = q(".wk-pshadow"), rail = q(".wk-rail i"), viewing = q(".wk-viewing");
    const layers = qa(".wk-layer"), wipes = qa(".wk-wipe"), pageStrips = layers.map((layer) => layer.querySelector<HTMLElement>(".wk-pages")), articles = qa("article");
    const indexButtons = qa<HTMLButtonElement>(".wk-index button");
    const indexFills = qa(".wk-index-fill");
    if (!lap || !floor || !lid || !power || !wrap) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const n = projects.length;
    let goal = 0, P = 0, tx = 0, ty = 0, gx = 0, gy = 0, raf = 0, last = 0, shown = -1, viewKey = "";

    // Below 0 while the section is still rising into view (-1 with its top at the bottom of
    // the window), so the laptop can start turning in during the hand-over from the stage.
    const progress = () => {
      const box = section.getBoundingClientRect();
      if (box.top > 0) return -clamp(box.top / window.innerHeight);
      return clamp(-box.top / Math.max(1, box.height - window.innerHeight));
    };

    const render = () => {
      if (rail) rail.style.transform = `scaleX(${clamp(P).toFixed(4)})`;
      // Arrival: the closed laptop turns in while the page rises, then the lid opens and the
      // screen comes on.
      const e = reduce ? 1 : easeOut(clamp((P + 0.75) / (0.75 + INTRO)));
      const open = reduce ? 108 : 108 * ease(clamp((P - 0.02) / (INTRO - 0.02)));
      const on = reduce ? 1 : clamp((P - 0.08) / 0.06);
      const f = clamp((P - INTRO) / (1 - INTRO)) * n;
      const k = Math.min(n - 1, Math.floor(f));
      let py = POSES[0][0], pp = POSES[0][1], ps = POSES[0][2];
      for (let j = 1; j < n; j++) {
        const w = reduce ? (f >= j ? 1 : 0) : ease(clamp((f - j + 0.16) / 0.32));
        const a = POSES[j % POSES.length], b = POSES[(j - 1) % POSES.length];
        py += (a[0] - b[0]) * w;
        pp += (a[1] - b[1]) * w;
        ps += (a[2] - b[2]) * w;
      }
      // A slow drift while a project is on, back to its pose at either end.
      const drift = reduce ? 0 : Math.sin(Math.PI * (f % 1)) * 3;
      const yaw = -34 + e * (16 + py + drift) + tx * 7;
      const pitch = -(40 - e * 22) - e * pp + ty * 5;
      const s = (0.78 + 0.22 * e) * ps;
      const standIn = clamp((f - PHONE + 0.1) / 0.25), standOut = ease(clamp((f - PHONE - 0.82) / 0.18));
      const stand = phone && PHONE >= 0 ? ease(standIn) * (1 - standOut) : 0;
      const lean = phone && PHONE >= 0 ? (reduce ? stand : backOut(standIn) * (1 - standOut)) : 0;
      const base = `translateX(calc(var(--W) * var(--shift) * ${stand.toFixed(4)})) translateY(${((1 - e) * 2).toFixed(2)}cqi) rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      lap.style.transform = base;
      floor.style.transform = `${base} translateY(var(--H)) rotateX(90deg)`;
      floor.style.opacity = (0.35 + 0.65 * e).toFixed(3);
      lid.style.transform = `translateY(calc(var(--T) / -2)) translateZ(calc(var(--D) / -2 + var(--T) / 2)) rotateX(${(open - 90).toFixed(2)}deg)`;
      wrap.style.setProperty("--glow", (on * 0.9).toFixed(3));
      wrap.style.setProperty("--sheen", `${(50 - yaw * 1.6).toFixed(1)}%`);

      // The phone stands up beside the laptop for the project without screenshots, leaning back
      // a little, and the laptop slides over to make room (--px, --pz, --pyaw, --shift in work.css).
      if (phone && PHONE >= 0) {
        phone.style.transform = `translate3d(calc(var(--W) * var(--px)), var(--H), calc(var(--D) * var(--pz))) rotateY(var(--pyaw)) rotateX(${((1 - lean) * 84 + 6).toFixed(2)}deg)`;
        phone.style.opacity = clamp(stand * 3).toFixed(3);
        if (phoneShadow) phoneShadow.style.opacity = stand.toFixed(3);
      }
      power.style.opacity = Math.max(1 - on, stand * 0.55).toFixed(3);

      projects.forEach((project, j) => {
        const pages = pagesOf(project);
        const lj = clamp(f - j);
        const count = Math.max(1, pages.length);
        const u = clamp((lj - 0.14) / 0.72) * (count - 1);
        const ui = Math.min(Math.max(0, count - 2), Math.floor(u));
        const page = count < 2 ? 0 : u >= count - 1 ? count - 1 : ui + (reduce ? Math.round(u - ui) : ease(u - ui));
        const strip = pageStrips[j];
        if (strip) strip.style.transform = `translateY(${(-page * 100).toFixed(3)}%)`;
        const w = j === 0 ? 1 : reduce ? (f >= j - 0.02 ? 1 : 0) : ease(clamp((f - j + 0.06) / 0.14));
        layers[j].style.clipPath = j === 0 ? "none" : `inset(${((1 - w) * 100).toFixed(2)}% 0 0 0)`;
        // The screen it covers steps back and dims under it (work.css, .wk-layer::after).
        if (j > 0) {
          layers[j - 1].style.transform = w > 0 ? `scale(${(1 - 0.07 * w).toFixed(4)})` : "";
          layers[j - 1].style.setProperty("--out", w.toFixed(3));
        }
        // The index: how far through each project the scroll is.
        if (indexFills[j]) indexFills[j].style.transform = `scaleX(${clamp(f - j).toFixed(4)})`;
        if (j > 0 && wipes[j]) {
          wipes[j].style.top = `${(1 - w) * 100}%`;
          wipes[j].style.opacity = w > 0 && w < 1 ? "1" : "0";
        }
        // The text: the name rises letter by letter, the rest follows.
        const inn = j === 0 ? (reduce ? 1 : clamp((P - 0.05) / 0.08)) : clamp((f - j + 0.04) / 0.14);
        const out = j === n - 1 ? 0 : clamp((f - j - 0.9) / 0.08);
        const show = reduce ? (j === k ? 1 : 0) : inn * (1 - out);
        const el = articles[j];
        el.style.visibility = show > 0.01 ? "visible" : "hidden";
        el.inert = show < 0.5;
        el.querySelectorAll<HTMLElement>(".wk-mask i").forEach((c, i) => {
          const v = clamp(show * 1.5 - i * 0.04);
          c.style.transform = `translateY(${((1 - easeOut(v)) * 112).toFixed(1)}%)`;
        });
        el.querySelectorAll<HTMLElement>("[data-follow]").forEach((c, i) => {
          const v = clamp(show * 1.7 - 0.3 - i * 0.09);
          c.style.opacity = v.toFixed(3);
          c.style.transform = `translateY(${((1 - easeOut(v)) * 12).toFixed(1)}px)`;
        });
      });

      if (k !== shown) {
        shown = k;
        indexButtons.forEach((b, i) => b.setAttribute("aria-current", i === k ? "true" : "false"));
      }
      const pages = pagesOf(projects[k]);
      const lk = f - k;
      const pi = pages.length ? Math.round(clamp((lk - 0.14) / 0.72) * (pages.length - 1)) : -1;
      const key = `${k}:${pi}`;
      if (viewing && key !== viewKey) {
        viewKey = key;
        const name = pi >= 0 ? pages[pi].label ?? `Screen ${pi + 1}` : "Android app";
        viewing.querySelector("b")!.textContent = name;
        viewing.querySelectorAll<HTMLElement>(".wk-dots").forEach((dots) => {
          const mine = Number(dots.dataset.project) === k;
          dots.hidden = !mine;
          if (mine) dots.querySelectorAll("i").forEach((dot, i) => dot.classList.toggle("on", i === pi));
        });
      }
      if (viewing) viewing.style.opacity = on.toFixed(3);
    };

    const loop = (time: number) => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0.016;
      last = time;
      // Smooth scrolling (a wheel with Lenis) already glides, so follow it closely; a touch
      // scroll arrives raw, so it is eased here.
      const smooth = Boolean((window as unknown as { __lenis?: LenisLike }).__lenis) && fine;
      const k = reduce ? 1 : 1 - Math.pow(smooth ? 1e-6 : 0.004, dt), kt = reduce ? 1 : 1 - Math.pow(0.02, dt);
      P += (goal - P) * k;
      tx += (gx - tx) * kt;
      ty += (gy - ty) * kt;
      render();
      if (Math.abs(goal - P) > 1e-4 || Math.abs(gx - tx) > 1e-3 || Math.abs(gy - ty) > 1e-3) raf = requestAnimationFrame(loop);
      else { raf = 0; last = 0; }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onScroll = () => {
      goal = progress();
      kick();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduce) return;
      const box = wrap.getBoundingClientRect();
      gx = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
      gy = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
      kick();
    };
    const onLeave = () => {
      gx = gy = 0;
      kick();
    };
    // The numbers at the top jump to a project.
    const jumps = indexButtons.map((button, j) => {
      const go = () => {
        const box = section.getBoundingClientRect();
        const at = INTRO + ((j + 0.3) / n) * (1 - INTRO);
        const top = window.scrollY + box.top + at * (box.height - window.innerHeight);
        const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
        if (lenis) lenis.scrollTo(top, { force: true });
        else window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      };
      button.addEventListener("click", go);
      return () => button.removeEventListener("click", go);
    });

    goal = P = progress();
    render();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      jumps.forEach((off) => off());
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section
      id="work"
      ref={ref}
      className="wk"
      data-ground="paper"
      aria-labelledby="work-title"
      style={{ height: `${100 + projects.length * 125}svh` }}
    >
      <div className="wk-stick">
        <div className="wk-top t-meta">
          <h2 id="work-title" className="wk-heading">
            Selected work
          </h2>
          <div className="wk-index" aria-label="Projects">
            {projects.map((project, j) => (
              <button key={project.id} type="button" aria-current={j === 0 ? "true" : "false"}>
                {pad(j + 1)}
                <span className="wk-index-name"> {project.title}</span>
                <i className="wk-index-fill" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <div className="wk-rail" aria-hidden="true">
          <i />
        </div>

        <div className="wk-text">
          {projects.map((project, j) => (
            <article key={project.id} className="wk-proj" aria-labelledby={`wk-${project.id}`}>
              <p className="wk-num t-meta" data-follow>
                {pad(j + 1)} / {pad(projects.length)}
              </p>
              <div id={`wk-${project.id}`}>
                <Title text={project.title} />
              </div>
              <p className="wk-blurb" data-follow>
                {project.blurb}
              </p>
              <dl className="wk-facts t-meta">
                <div data-follow>
                  <dt>Type</dt>
                  <dd>{project.category}</dd>
                </div>
                <div data-follow>
                  <dt>Stack</dt>
                  <dd>{project.stack.join(", ")}</dd>
                </div>
                <div data-follow>
                  <dt>Status</dt>
                  <dd>{project.pitch.now}</dd>
                </div>
              </dl>
              <div className="wk-links" data-follow>
                <Link className="wk-go lnk" href={caseStudyHref(project)}>
                  Read the case <span className="arw" aria-hidden="true">→</span>
                </Link>
                {project.href && (
                  <a className="lnk" href={project.href} target="_blank" rel="noreferrer" aria-label={`${project.title} live site (opens in a new tab)`}>
                    Live site <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.source && (
                  <a className="lnk" href={project.source} target="_blank" rel="noreferrer" aria-label={`${project.title} source code on GitHub (opens in a new tab)`}>
                    Source <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="wk-scene" aria-hidden="true">
          <div className="wk-floor">
            <div className="wk-shadow" />
            {PHONE >= 0 && <div className="wk-pshadow" />}
          </div>
          <div className="wk-lap">
            <div className="wk-deck">
              <div className="f d-top">
                <div className="wk-kb">
                  {Array.from({ length: 5 * 15 }, (_, i) => (
                    <i key={i} />
                  ))}
                  <i />
                  <i />
                  <i />
                  <i className="w2" />
                  <i className="sp" />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="wk-tp" />
              </div>
              <div className="f d-front">
                <i />
              </div>
              <div className="f d-back" />
              <div className="f d-left" />
              <div className="f d-right" />
              <div className="f d-bottom" />
            </div>
            <div className="wk-lid">
              <div className="f l-screen">
                <span className="wk-cam" />
                <div className="wk-display">
                  {projects.map((project, j) => {
                    const pages = pagesOf(project);
                    return [
                      <div key={`l-${project.id}`} className="wk-layer" style={{ zIndex: j + 1 }}>
                        {pages.length ? (
                          <div className="wk-pages">
                            {pages.map((shot) => (
                              // eslint-disable-next-line @next/next/no-img-element -- screenshots inside a 3D-transformed screen
                              <img key={shot.src} src={shot.src} alt="" width={shot.width} height={shot.height} loading={j === 0 ? "eager" : "lazy"} decoding="async" />
                            ))}
                          </div>
                        ) : (
                          <Poster project={project} small />
                        )}
                      </div>,
                      <span key={`w-${project.id}`} className="wk-wipe" style={{ zIndex: j + 1 }} />,
                    ];
                  })}
                  <div className="wk-power" />
                  <div className="wk-glare" />
                </div>
              </div>
              <div className="f l-back" />
              <div className="f l-top" />
              <div className="f l-left" />
              <div className="f l-right" />
            </div>
            {PHONE >= 0 && (
              <div className="wk-phone">
                <div className="f p-front">
                  <div className="p-screen">
                    <Poster project={projects[PHONE]} />
                  </div>
                </div>
                <div className="f p-rim" />
                <div className="f p-rim p-rim2" />
                <div className="f p-back" />
              </div>
            )}
          </div>
        </div>

        <p className="wk-viewing t-meta" aria-hidden="true">
          Viewing <b>{pagesOf(projects[0])[0]?.label ?? "Screen 1"}</b>
          {projects.map((project, j) => (
            <span key={project.id} className="wk-dots" data-project={j} hidden={j !== 0}>
              {pagesOf(project).map((shot, i) => (
                <i key={shot.src} className={i === 0 ? "on" : undefined} />
              ))}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
