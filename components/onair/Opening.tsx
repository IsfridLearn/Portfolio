"use client";

import { useEffect, useRef, useState } from "react";

const SEEN = "onair-opened";

/**
 * The opening, once per visit: standby, a timecode rolling up to a second,
 * the frame going red on air, then a cut on the slash angle into the hero.
 * Any key or click skips it; with reduced motion it never shows.
 */
export function Opening() {
  const [show, setShow] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN) === "1";
      sessionStorage.setItem(SEEN, "1");
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = requestAnimationFrame(() => setShow(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!show) return;
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    const timers: number[] = [];
    const start = performance.now();
    const roll = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 900));
      const frames = Math.floor(t * 24);
      if (tcRef.current) tcRef.current.textContent = `00:00:0${t >= 1 ? 1 : 0}:${String(t >= 1 ? 0 : frames).padStart(2, "0")}`;
      if (t < 1) frame = requestAnimationFrame(roll);
    };
    frame = requestAnimationFrame(roll);
    const finish = () => {
      root.classList.add("cut");
      timers.push(window.setTimeout(() => setShow(false), 720));
    };
    timers.push(
      window.setTimeout(() => {
        root.classList.add("air");
        if (labelRef.current) labelRef.current.textContent = "On air";
      }, 1000),
    );
    timers.push(window.setTimeout(finish, 1320));
    const skip = () => {
      timers.forEach(clearTimeout);
      finish();
    };
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [show]);

  if (!show) return null;
  return (
    <div ref={rootRef} className="opening" aria-hidden="true">
      <div className="opening-in">
        <span className="tally" />
        <span ref={labelRef}>Standby</span>
        <span ref={tcRef} className="opening-tc">
          00:00:00:00
        </span>
      </div>
    </div>
  );
}
