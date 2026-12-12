"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { Shot } from "@/types";

type AppPreviewProps = {
  name: string;
  logo: string;
  shot: Shot;
  href: string;
};

/**
 * An app's name as an interactive chip inside the hero bio.
 * The screenshot mounts on first hover, focus or tap so initial Hero LCP stays dedicated to the portrait.
 */
export function AppPreview({ name, logo, shot, href }: AppPreviewProps) {
  const [open, setOpen] = useState(false);
  const [activated, setActivated] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const warm = () => {
    if (!activated) setActivated(true);
  };

  return (
    <span ref={root} className="hp-pv" data-open={open || undefined} onPointerEnter={warm} onFocus={warm}>
      <button
        type="button"
        className="hp-chip hp-chip-btn"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          warm();
          setOpen((o) => !o);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a 15px logo, nothing to optimise */}
        <img src={logo} alt="" width={15} height={15} />
        <span translate="no">{name}</span>
        <span className="hp-chip-cue" aria-hidden="true">↗</span>
      </button>
      <span className="hp-pop" id={id}>
        {activated && <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="272px" />}
        <Link href={href} onClick={() => setOpen(false)}>
          <span translate="no">{name}</span>{" "}
          <span className="hp-pop-go">
            Case study <span className="arw" aria-hidden="true">→</span>
          </span>
        </Link>
      </span>
    </span>
  );
}
