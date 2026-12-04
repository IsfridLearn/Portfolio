"use client";

import { useEffect, useRef } from "react";

/**
 * A small label that follows the mouse over anything marked data-cursor and says what a
 * click will do there ("Open case", "View photo"). Mouse only, and off with reduced motion:
 * the links say the same thing in their own text.
 */
export function CursorLabel() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const label = ref.current;
    if (!label) return;
    const fits = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!fits.matches) return;
    const goal = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    let target: HTMLElement | null = null;

    const step = () => {
      now.x += (goal.x - now.x) * 0.24;
      now.y += (goal.y - now.y) * 0.24;
      label.style.transform = `translate3d(${now.x + 16}px, ${now.y + 18}px, 0)`;
      frame = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      goal.x = event.clientX;
      goal.y = event.clientY;
      const over = (event.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
      if (over !== target) {
        target = over;
        if (over) {
          if (!label.classList.contains("on")) {
            now.x = goal.x;
            now.y = goal.y;
          }
          label.textContent = over.dataset.cursor ?? "";
          label.classList.toggle("dark", over.closest("[data-ground]")?.getAttribute("data-ground") === "paper");
          label.classList.add("on");
        } else {
          label.classList.remove("on");
        }
      }
      if (!frame) frame = requestAnimationFrame(step);
    };
    const hide = () => {
      target = null;
      label.classList.remove("on");
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", hide);
    };
  }, []);

  return <span ref={ref} className="cursor-label" aria-hidden="true" />;
}
