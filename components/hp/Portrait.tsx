"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";

/**
 * The black-suit cut-out on a lit halftone dot grid.
 * Desktop mouse hover scans smoothly into ASCII and returns on mouse-out;
 * touch taps and keyboard activation toggle it cleanly without locking mouse hover.
 * Under prefers-reduced-motion it stays a calm static photo.
 */
export function Portrait() {
  const [ascii, setAscii] = useState(false);
  const lastPointerType = useRef<string>("");

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    lastPointerType.current = event.pointerType;
  };

  const onClick = () => {
    // Desktop mouse already gets instant hover-to-ASCII; avoid click-locking ASCII after mouseout.
    if (lastPointerType.current === "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAscii((on) => !on);
  };

  return (
    <button
      type="button"
      className="hp-ph hp-rv hp-h1"
      data-ascii={ascii || undefined}
      aria-pressed={ascii}
      aria-label={
        ascii
          ? "Andrei Sanchez portrait shown as ASCII code. Activate to show photo"
          : "Andrei Sanchez in a black suit. Hover or activate to show as ASCII code"
      }
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      <span className="hp-ph-lit" aria-hidden="true" />
      <span className="hp-ph-clip">
        <Image
          className="hp-ph-real"
          src="/photos/print-dark.webp"
          alt="Andrei Sanchez in a black suit"
          width={896}
          height={1187}
          sizes="(max-width: 719px) 280px, (max-width: 899px) 330px, 400px"
          preload
        />
        <Image
          className="hp-ph-asc"
          src="/photos/ascii-portrait.webp"
          alt=""
          aria-hidden="true"
          width={528}
          height={640}
          sizes="(max-width: 719px) 184px, (max-width: 899px) 216px, 260px"
          loading="lazy"
        />
      </span>
    </button>
  );
}
