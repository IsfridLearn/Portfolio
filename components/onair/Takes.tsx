"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { caseStudyHref, projects } from "@/data/projects";
import type { Project } from "@/types";

const pad = (value: number) => String(value).padStart(2, "0");
const SHOWN = "polygon(-25% 0%, 125% 0%, 110% 100%, -40% 100%)";
const HIDDEN = "polygon(112% 0%, 122% 0%, 110% 100%, 100% 100%)";

/** The first line of a project's role, without the middle-dot label style. */
function rolePart(role: Project["role"]): string {
  const text = (Array.isArray(role) ? role.join("\n\n") : role) ?? "";
  return text.split("\n\n")[0].replace(/\s·\s/g, ", ").trim();
}

/**
 * Selected work as takes. On wide screens the section pins: each project fills the
 * screen and scrolling cuts to the next one, its screen wiping in behind the red
 * slash while the title rolls out and the next one rolls in. Elsewhere the takes stack.
 */
export function Takes() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const count = projects.length;

  useEffect(() => {
    const section = sectionRef.current;
    const stage = section?.querySelector<HTMLElement>(".tk-stage");
    if (!section || !stage || count < 2) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      section.classList.add("is-pinned");
      const takes = gsap.utils.toArray<HTMLElement>(".tk", stage);
      const titles = takes.map((take) => take.querySelector(".tk-title span"));
      const rests = takes.map((take) => take.querySelectorAll(".tk-take, .tk-meta, .tk-blurb, .tk-facts, .tk-actions"));
      const views = takes.map((take) => take.querySelector(".tk-view"));
      const bar = stage.querySelector(".tk-bar");
      takes.forEach((take, i) => {
        take.style.zIndex = String(i + 1);
        if (i === 0) return;
        gsap.set(titles[i], { yPercent: 110 });
        gsap.set(rests[i], { autoAlpha: 0, y: 24 });
        gsap.set(views[i], { clipPath: HIDDEN });
      });

      const timeline = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${(takes.length - 1) * window.innerHeight}`,
          pin: true,
          scrub: 0.6,
          // Settle on the nearest take; never fling past several on a fast scroll.
          snap: { snapTo: 1 / (takes.length - 1), inertia: false, delay: 0.12, duration: { min: 0.25, max: 0.7 }, ease: "power2.inOut" },
          invalidateOnRefresh: true,
          onUpdate: (self) => setActive(Math.round(self.progress * (takes.length - 1))),
        },
      });
      for (let i = 1; i < takes.length; i++) {
        const at = i - 1;
        timeline
          .to(titles[i - 1], { yPercent: -110, duration: 0.45, ease: "power2.in" }, at)
          .to(rests[i - 1], { autoAlpha: 0, y: -24, duration: 0.35, stagger: 0.03, ease: "power2.in" }, at)
          .to(views[i], { clipPath: SHOWN, duration: 0.9 }, at + 0.05)
          .fromTo(bar, { left: "110%" }, { left: "-14%", duration: 0.9, immediateRender: false }, at + 0.05)
          .to(titles[i], { yPercent: 0, duration: 0.55, ease: "power3.out" }, at + 0.45)
          .to(rests[i], { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.04, ease: "power2.out" }, at + 0.5);
      }
      triggerRef.current = timeline.scrollTrigger ?? null;

      return () => {
        triggerRef.current = null;
        section.classList.remove("is-pinned");
        takes.forEach((take) => (take.style.zIndex = ""));
      };
    });
    return () => media.revert();
  }, [count]);

  // The rail under the pinned takes jumps straight to one.
  const goTo = (i: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const y = trigger.start + (i / (count - 1)) * (trigger.end - trigger.start);
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.1, force: true });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} id="work" className="ox-takes" aria-labelledby="work-title">
      <header className="scene-head">
        <div>
          <p className="mono-label">
            <b>Scene 01</b> Selected work
          </p>
          <h2 id="work-title">Selected work, in four takes.</h2>
        </div>
        <p>Scroll to cut from one take to the next. Each one opens its own case study.</p>
      </header>

      <div className="tk-stage" style={{ "--n": count } as CSSProperties}>
        {projects.map((project, i) => (
          <article key={project.id} className="tk" aria-labelledby={`tk-${project.id}`}>
            <div className="tk-info">
              <p className="tk-take">
                Take {pad(i + 1)} / {pad(count)}
              </p>
              <h3 id={`tk-${project.id}`} className="tk-title">
                <span>{project.title}</span>
              </h3>
              <p className="tk-meta">
                {project.category}, {project.label}
              </p>
              <p className="tk-blurb">{project.blurb}</p>
              <dl className="tk-facts">
                <dt>My part</dt>
                <dd>{rolePart(project.role)}</dd>
                <dt>Built with</dt>
                <dd>{project.stack.join(", ")}</dd>
              </dl>
              <div className="tk-actions">
                <Link className="ox-btn ox-btn-red" href={caseStudyHref(project)}>
                  Read the case
                </Link>
                {project.href && (
                  <a className="ox-link" href={project.href} target="_blank" rel="noreferrer">
                    Visit the site
                  </a>
                )}
                {project.source && (
                  <a className="ox-link" href={project.source} target="_blank" rel="noreferrer">
                    Source
                  </a>
                )}
              </div>
            </div>
            <TakeView project={project} />
          </article>
        ))}
        <span className="tk-bar" aria-hidden="true" />
        <nav className="tk-rail" aria-label="Takes">
          {projects.map((project, i) => (
            <button key={project.id} type="button" aria-current={i === active} onClick={() => goTo(i)}>
              <span>{pad(i + 1)}</span>
              <span>{project.title}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

/** One take's screen: the project's real screenshots, picked by thumbnail; it leans toward the cursor. */
function TakeView({ project }: { project: Project }) {
  const [shot, setShot] = useState(0);
  const screenRef = useRef<HTMLDivElement>(null);
  const shots = project.shots ?? [];

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen || !window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const goal = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    const tick = () => {
      now.x += (goal.x - now.x) * 0.1;
      now.y += (goal.y - now.y) * 0.1;
      screen.style.transform = `rotateX(${now.y.toFixed(2)}deg) rotateY(${now.x.toFixed(2)}deg)`;
      frame = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.01 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      const box = screen.getBoundingClientRect();
      goal.x = ((event.clientX - box.left) / box.width - 0.5) * 6;
      goal.y = -((event.clientY - box.top) / box.height - 0.5) * 4;
      wake();
    };
    const onLeave = () => {
      goal.x = 0;
      goal.y = 0;
      wake();
    };
    screen.addEventListener("pointermove", onMove);
    screen.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      screen.removeEventListener("pointermove", onMove);
      screen.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  if (shots.length === 0) {
    return (
      <div className="tk-view">
        <div ref={screenRef} className="tk-screen logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={project.cover.src} alt={project.cover.alt} width={project.cover.width} height={project.cover.height} />
          {project.status && <span className="tk-logo-note">{project.status}</span>}
        </div>
        <div className="tk-thumbs" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="tk-view">
      <div ref={screenRef} className="tk-screen">
        {shots.map((item, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item.src}
            src={item.src}
            alt={i === shot ? item.alt : ""}
            width={item.width}
            height={item.height}
            loading="lazy"
            data-on={i === shot}
          />
        ))}
      </div>
      {shots.length < 2 && <div className="tk-thumbs" aria-hidden="true" />}
      {shots.length > 1 && (
        <div className="tk-thumbs">
          {shots.map((item, i) => (
            <button
              key={item.src}
              type="button"
              className="tk-thumb"
              aria-pressed={i === shot}
              aria-label={`Screen ${i + 1} of ${shots.length}: ${item.alt}`}
              onClick={() => setShot(i)}
              onPointerEnter={() => setShot(i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
