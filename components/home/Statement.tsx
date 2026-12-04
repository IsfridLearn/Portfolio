"use client";

import { useEffect, useRef } from "react";

type StatementProps = {
  text: string;
  /** A phrase inside the text that gets the red underline once it fills. */
  underline?: string;
};

/**
 * A paragraph that fills in word by word as it is scrolled through, from dim to full.
 * Without JavaScript, or with reduced motion, it is simply there in full.
 */
export function Statement({ text, underline }: StatementProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const block = ref.current;
    if (!block) return;
    const words = [...block.querySelectorAll<HTMLElement>(".fw")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      block.classList.add("filled");
      return;
    }
    let frame = 0;
    let lit = -1;
    const sync = () => {
      frame = 0;
      const box = block.getBoundingClientRect();
      const vh = window.innerHeight;
      // Starts as the top passes 80% of the screen, done as the bottom passes 45%.
      const start = vh * 0.8;
      const end = vh * 0.45;
      const progress = Math.min(1, Math.max(0, (start - box.top) / (start - end + box.height)));
      const next = Math.round(progress * words.length);
      if (next === lit) return;
      lit = next;
      words.forEach((word, i) => word.classList.toggle("on", i < next));
      block.classList.toggle("filled", next >= words.length);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const at = underline ? text.indexOf(underline) : -1;
  const parts =
    at >= 0 && underline
      ? [
          { text: text.slice(0, at), marked: false },
          { text: underline, marked: true },
          { text: text.slice(at + underline.length), marked: false },
        ]
      : [{ text, marked: false }];

  const words = (chunk: string) =>
    chunk
      .split(/(\s+)/)
      .filter(Boolean)
      .map((word, i) => (/^\s+$/.test(word) ? word : <span key={i} className="fw">{word}</span>));

  return (
    <p ref={ref} className="statement t-state">
      {parts.map((part, i) =>
        part.marked ? (
          <span key={i} className="fu">
            {words(part.text)}
          </span>
        ) : (
          <span key={i}>{words(part.text)}</span>
        ),
      )}
    </p>
  );
}
