"use client";

import { useEffect, useRef } from "react";
import { brands, titles } from "@/data/beyond";
import { about } from "@/data/profile";

/** Splits a line before its last word, so the last word can carry the tape. */
function lastWord(line: string): [string, string] {
  const cut = line.trimEnd().lastIndexOf(" ");
  return cut < 0 ? ["", line] : [line.slice(0, cut + 1), line.slice(cut + 1)];
}

/**
 * About, on a full red field: the approved statement centered, camera on a black tape
 * and code on a white one; the story lights up word by word as it is read.
 */
export function Statement() {
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const [bridge, codeStory, next] = about.paragraphs;
  const [camLead, camWord] = lastWord(about.headline[0]);
  const [codeLead, codeWord] = lastWord(about.headline[1]);
  const ambassador = brands.find((brand) => brand.note === "Brand ambassador");
  const lens = [
    "Model",
    ambassador ? `brand ambassador for ${ambassador.name}` : null,
    ...titles.map((title) => `${title.name} ${title.year}`),
  ].filter(Boolean);

  useEffect(() => {
    const paragraph = paragraphRef.current;
    if (!paragraph || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = [...paragraph.querySelectorAll<HTMLElement>(".w")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = paragraph.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - box.top) / (box.height + vh * 0.3)));
      const lit = Math.round(progress * words.length);
      words.forEach((word, i) => word.classList.toggle("lit", i < lit));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section id="about" className="ox-about" aria-labelledby="about-title">
      <p className="mono-label">Scene 05 About</p>
      <h2 id="about-title" className="ab-stmt">
        <span>
          {camLead}
          <span className="ab-tape">{camWord}</span>
        </span>
        <span>
          {codeLead}
          <span className="ab-tape w">{codeWord}</span>
        </span>
      </h2>
      <p ref={paragraphRef} className="ab-p">
        {bridge.split(" ").map((word, i) => (
          <span key={i}>
            <span className="w">{word}</span>{" "}
          </span>
        ))}
      </p>
      <div className="ab-pair">
        <div>
          <h3>Behind the code</h3>
          <p>{codeStory}</p>
        </div>
        <div>
          <h3>Behind the lens</h3>
          <p>{lens.join(", ")}.</p>
          {next && <p style={{ marginTop: 12 }}>{next}</p>}
        </div>
      </div>
    </section>
  );
}
