"use client";

import { useEffect, useState } from "react";

/**
 * Minimal top wordmark (navigation lives on the right-edge PageRail):
 * Transparent over the 3-act WebGL hero; softly masked backdrop blur once Selected Work rises,
 * and cleanly reverses immediately when scrolling back up into Pisces.
 */
export function HomeHeader() {
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      raf = 0;
      const projects = document.getElementById("projects");
      const next = projects
        ? projects.getBoundingClientRect().top <= window.innerHeight * 0.42
        : window.scrollY > 24;
      setPastHero((prev) => (prev === next ? prev : next));
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header className="hp-hd" data-solid={pastHero || undefined}>
      <div className="hp-hd-inner">
        <a className="hp-me hp-u" href="#top" translate="no">
          Andrei<span className="hp-me-last"> Sanchez</span>
          <span className="hp-me-role hp-lbl" aria-hidden="true">
            — Software developer
          </span>
        </a>
      </div>
    </header>
  );
}
