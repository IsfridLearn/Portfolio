"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { experience } from "@/data/experience";

/**
 * Experience as a list of roles. Hovering a row floods it red and brings up a
 * screenshot of that work beside the cursor; on touch screens the screenshot sits
 * in the row instead. Each row opens the project it is about.
 */
export function Roles() {
  const peekRef = useRef<HTMLDivElement>(null);
  const [peek, setPeek] = useState<number | null>(null);

  useEffect(() => {
    const el = peekRef.current;
    if (!el || !window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const goal = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    let lastX = 0;
    const tick = () => {
      now.x += (goal.x - now.x) * 0.16;
      now.y += (goal.y - now.y) * 0.16;
      const lean = Math.max(-6, Math.min(6, (goal.x - lastX) * 0.25));
      lastX = now.x;
      el.style.transform = `translate3d(${now.x.toFixed(1)}px, ${now.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${lean.toFixed(2)}deg)`;
      frame = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (event: PointerEvent) => {
      goal.x = event.clientX + 200;
      goal.y = event.clientY;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section id="experience" className="ox-roles" aria-labelledby="experience-title">
      <header className="scene-head">
        <div>
          <p className="mono-label">
            <b>Scene 03</b> Experience
          </p>
          <h2 id="experience-title">Three roles, learned project by project.</h2>
        </div>
        <p>{experience.note}</p>
      </header>

      <ul className="roles">
        {experience.roles.map((role, i) => (
          <li key={role.title}>
            <Link
              className="role-row"
              href={role.link.href}
              onPointerEnter={(event) => event.pointerType === "mouse" && setPeek(i)}
              onPointerLeave={() => setPeek(null)}
              onFocus={() => setPeek(null)}
            >
              <span className="role-t">{role.title}</span>
              <span className="role-d">{role.text}</span>
              <span className="role-tags">
                {role.tags.join(", ")}
                <br />
                {role.link.label}
              </span>
              {role.shots[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="role-inline" src={role.shots[0].src} alt={role.shots[0].alt} loading="lazy" />
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div ref={peekRef} className={`role-peek${peek !== null ? " on" : ""}`} aria-hidden="true">
        {experience.roles.map((role, i) =>
          role.shots[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={role.title} src={role.shots[0].src} alt="" style={{ opacity: peek === i ? 1 : 0 }} />
          ) : null,
        )}
      </div>
    </section>
  );
}
