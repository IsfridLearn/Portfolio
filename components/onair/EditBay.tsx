"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { caseStudyHref, projects } from "@/data/projects";
import type { Project } from "@/types";

type Frame = { project: number; shot: number; src: string; alt: string; logo: boolean };

const pad = (value: number) => String(value).padStart(2, "0");
const SECONDS_PER_FRAME = 4;
const timecode = (seconds: number) =>
  `00:${pad(Math.floor(seconds / 60))}:${pad(Math.floor(seconds) % 60)}:${pad(Math.floor((seconds % 1) * 24))}`;

/** The first line of a project's role, without the middle-dot label style. */
function rolePart(role: Project["role"]): string {
  const text = (Array.isArray(role) ? role.join("\n\n") : role) ?? "";
  return text.split("\n\n")[0].replace(/\s·\s/g, ", ").trim();
}

/**
 * Selected work as an edit bay. Each project is a clip on a timeline, cut from its
 * real screens. Scroll, drag the playhead, click the timeline or use the arrow keys
 * to scrub: the monitor cuts between frames, a lower third names the project, and
 * the case notes show what it is, my part, its stack and the decisions behind it.
 */
export function EditBay() {
  const frames = useMemo<Frame[]>(
    () =>
      projects.flatMap((project, p): Frame[] =>
        project.shots && project.shots.length > 0
          ? project.shots.map((shot, s) => ({ project: p, shot: s, src: shot.src, alt: shot.alt, logo: false }))
          : [{ project: p, shot: 0, src: project.cover.src, alt: project.cover.alt, logo: true }],
      ),
    [],
  );
  const total = frames.length;
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const progressRef = useRef(0);
  const [frameIndex, setFrameIndex] = useState(0);
  const frame = frames[frameIndex];
  const project = projects[frame.project];

  // Moves the playhead and the timecode without re-rendering; re-renders only on a new frame.
  const setProgress = (value: number) => {
    const p = Math.min(1, Math.max(0, value));
    progressRef.current = p;
    headRef.current?.style.setProperty("--p", p.toFixed(4));
    if (tcRef.current) tcRef.current.textContent = timecode(p * total * SECONDS_PER_FRAME);
    const next = Math.min(total - 1, Math.floor(p * total));
    setFrameIndex((current) => (current === next ? current : next));
  };

  useEffect(() => {
    const section = sectionRef.current;
    const pin = section?.querySelector<HTMLElement>(".eb-pin");
    if (!section || !pin) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      section.classList.add("is-pinned");
      const trigger = ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: () => `+=${total * window.innerHeight * 0.42}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => setProgress(self.progress * 0.9999),
      });
      triggerRef.current = trigger;
      return () => {
        triggerRef.current = null;
        trigger.kill();
        section.classList.remove("is-pinned");
      };
    });
    return () => media.revert();
    // setProgress only touches refs and a state setter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  // Seeking: while pinned, seeking scrolls so the page and the playhead stay one; otherwise it just moves.
  const seek = (value: number, smooth = false) => {
    const p = Math.min(0.9999, Math.max(0, value));
    const trigger = triggerRef.current;
    if (trigger) {
      const y = trigger.start + p * (trigger.end - trigger.start);
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(y, { immediate: !smooth, duration: 0.9, force: true });
      else window.scrollTo({ top: y });
    }
    setProgress(p);
  };
  const seekFrame = (index: number) => seek((Math.min(total - 1, Math.max(0, index)) + 0.5) / total, true);

  const dragRef = useRef<number | null>(null);
  const valueAt = (clientX: number) => {
    const box = trackRef.current?.getBoundingClientRect();
    return box ? (clientX - box.left) / box.width : 0;
  };
  const onDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    seek(valueAt(event.clientX));
  };
  const onDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current === event.pointerId) seek(valueAt(event.clientX));
  };
  const onUp = () => {
    dragRef.current = null;
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (event.key in keys) {
      event.preventDefault();
      seekFrame(frameIndex + keys[event.key]);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      seekFrame(event.key === "Home" ? 0 : total - 1);
    }
  };

  const shotsOf = (p: number) => frames.filter((f) => f.project === p);

  return (
    <section ref={sectionRef} id="work" className="ox-bay" aria-labelledby="work-title">
      <div className="eb-pin">
        <header className="scene-head eb-head">
          <div>
            <p className="mono-label">
              <b>Scene 01</b> Selected work
            </p>
            <h2 id="work-title">The edit bay.</h2>
          </div>
          <p>Scroll, drag the playhead or use the arrow keys to scrub through each project, screen by screen.</p>
        </header>

        <div className="eb-main">
          <div className="eb-monitor" data-project={frame.project}>
            {frames.map((item, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${item.project}-${item.shot}`}
                className={`eb-frame${item.logo ? " logo" : ""}`}
                src={item.src}
                alt={i === frameIndex ? item.alt : ""}
                data-on={i === frameIndex}
                loading={i < 3 ? "eager" : "lazy"}
              />
            ))}
            <span key={`wipe-${frame.project}`} className="eb-wipe" aria-hidden="true" />
            <p className="eb-osd tl" aria-hidden="true">
              <span className="tally" /> Take {pad(frame.project + 1)}, screen {frame.shot + 1} of {shotsOf(frame.project).length}
            </p>
            <p className="eb-osd tr" aria-hidden="true">
              <span ref={tcRef}>00:00:00:00</span>
            </p>
            <div key={`lt-${frame.project}`} className="eb-lower" aria-hidden="true">
              <span className="eb-lower-name">{project.title}</span>
              <span className="eb-lower-sub">
                {project.category}, {project.label}
              </span>
            </div>
          </div>

          <aside className="eb-notes" aria-live="polite">
            <p className="mono-label">
              <b>Take {pad(frame.project + 1)}</b> of {pad(projects.length)}
            </p>
            <h3 className="eb-title">{project.title}</h3>
            <p className="eb-blurb">{project.blurb}</p>
            <dl className="eb-facts">
              <dt>My part</dt>
              <dd>{rolePart(project.role)}</dd>
              <dt>Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
              {project.choices && project.choices.length > 0 && (
                <>
                  <dt>Decisions</dt>
                  <dd>
                    <ul>
                      {project.choices.slice(0, 2).map((choice) => (
                        <li key={choice}>{choice}</li>
                      ))}
                    </ul>
                  </dd>
                </>
              )}
            </dl>
            <div className="eb-actions">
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
          </aside>
        </div>

        <div
          ref={trackRef}
          className="eb-track"
          role="slider"
          tabIndex={0}
          aria-label="Project timeline"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={frameIndex + 1}
          aria-valuetext={`${project.title}, screen ${frame.shot + 1}`}
          onPointerDown={onDown}
          onPointerMove={onDrag}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
        >
          {projects.map((item, p) => {
            const shots = shotsOf(p);
            return (
              <div key={item.id} className={`eb-clip${frame.project === p ? " on" : ""}`} style={{ "--n": shots.length } as CSSProperties}>
                <span className="eb-clip-name">
                  {pad(p + 1)} {item.title}
                </span>
                <span className="eb-clip-film" aria-hidden="true">
                  {shots.map((shot) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={shot.src} src={shot.src} alt="" loading="lazy" className={shot.logo ? "logo" : undefined} />
                  ))}
                </span>
              </div>
            );
          })}
          <span ref={headRef} className="eb-head-line" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
