"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * The black-suit cut-out on a lit dot grid. Hovering with a mouse scans it into its
 * ASCII-code version and back smoothly; on touch devices, tapping toggles it cleanly.
 * Under prefers-reduced-motion it stays a static photo.
 */
export function Portrait() {
  const [ascii, setAscii] = useState(false);

  const toggle = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAscii((on) => !on);
  };

  return (
    <button
      type="button"
      className="hp-ph hp-rv hp-h1"
      data-ascii={ascii || undefined}
      aria-pressed={ascii}
      aria-label={ascii ? "Andrei Sanchez portrait shown as ASCII code. Activate to show photo" : "Andrei Sanchez in a black suit. Hover or activate to show as ASCII code"}
      onClick={toggle}
    >
      <span className="hp-ph-lit" aria-hidden="true" />
      <span className="hp-ph-clip">
        <Image
          className="hp-ph-real"
          src="/photos/print-dark.webp"
          alt="Andrei Sanchez in a black suit"
          width={896}
          height={1187}
          sizes="(max-width: 719px) 340px, 408px"
          preload
        />
        <Image
          className="hp-ph-asc"
          src="/photos/ascii-portrait.webp"
          alt=""
          aria-hidden="true"
          width={528}
          height={640}
          sizes="(max-width: 719px) 220px, 264px"
          loading="lazy"
        />
      </span>
    </button>
  );
}
