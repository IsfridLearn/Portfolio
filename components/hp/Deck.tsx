"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { Token } from "@/lib/tint";
import type { Shot } from "@/types";

export type DeckCardProps = {
  id: string;
  title: string;
  kind: string;
  line: string;
  tools: [string, string];
  live: boolean;
  logo: string;
  shot?: Shot;
  ascii?: { src: string; width: number; height: number };
  site?: string;
  source?: string;
  code: { file: string; lines: string; href: string; tokens: Token[] };
};

const POSITIONS = ["center", "left", "right"] as const;

/**
 * The fanned project deck: one card in front, two tilted behind. Visitors can click a side
 * card, use the ← 1 / 3 → arrows, press Left/Right keys, or swipe on touch. Each card flips
 * over to reveal a real snippet from its repository.
 */
export function Deck({ cards }: { cards: DeckCardProps[] }) {
  // order[0] is in front, order[1] on the left, order[2] on the right.
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const lastFlip = useRef<{ id: string; to: boolean } | null>(null);
  const backButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const viewButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Move focus after React commits the updated `inert` attributes on front/back faces.
  useEffect(() => {
    const action = lastFlip.current;
    if (!action) return;
    lastFlip.current = null;
    const target = action.to ? backButtons.current[action.id] : viewButtons.current[action.id];
    target?.focus({ preventScroll: true });
  }, [flipped]);

  const bring = (index: number) => {
    setFlipped({});
    setOrder((current) => {
      const at = current.indexOf(index);
      if (at <= 0) return current;
      const next = [...current];
      [next[0], next[at]] = [next[at], next[0]];
      return next;
    });
  };

  const step = (delta: number) => {
    const nextIdx = (order[0] + delta + cards.length) % cards.length;
    bring(nextIdx);
  };

  const flip = (id: string, on: boolean) => {
    lastFlip.current = { id, to: on };
    setFlipped((state) => ({ ...state, [id]: on }));
  };

  const onDeckKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  };

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const t = event.touches[0];
    if (t) touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    const t = event.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const activeIdx = order[0];

  return (
    <div className="hp-deck-wrap" onKeyDown={onDeckKeyDown}>
      <div className="hp-deck" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {cards.map((card, i) => {
          const position = POSITIONS[order.indexOf(i)];
          const front = position === "center";
          const turned = !!flipped[card.id];
          return (
            <article key={card.id} className={`hp-card is-${position}`} data-flipped={turned || undefined} aria-label={card.title}>
              {!front && (
                <button type="button" className="hp-card-hit" aria-label={`Show ${card.title}`} onClick={() => bring(i)} />
              )}
              <div className="hp-card-surface">
                <div className="hp-flip">
                  <div className="hp-face hp-front" inert={!front || turned}>
                    {card.shot ? (
                      <Link className="hp-shot" href={`/work/${card.id}`} aria-label={`Open ${card.title} case study`}>
                        <Image src={card.shot.src} alt={card.shot.alt} width={card.shot.width} height={card.shot.height} sizes="288px" />
                        {card.ascii && (
                          <Image
                            className="hp-asc"
                            src={card.ascii.src}
                            alt=""
                            aria-hidden="true"
                            width={card.ascii.width}
                            height={card.ascii.height}
                            sizes="288px"
                            loading="lazy"
                          />
                        )}
                      </Link>
                    ) : (
                      <Link className="hp-shot is-arch" href={`/work/${card.id}`} aria-label={`Open ${card.title} case study`}>
                        <span className="hp-arch-top">
                          <span>Android · Native Java</span>
                          <span className="hp-arch-tag">In build</span>
                        </span>
                        <span className="hp-arch-mid">
                          {/* eslint-disable-next-line @next/next/no-img-element -- small SVG logo */}
                          <img src={card.logo} alt="" width={40} height={40} loading="lazy" />
                          <span>Davao City rental marketplace</span>
                        </span>
                        <span className="hp-arch-chips" translate="no">
                          <span>Firebase Auth</span>
                          <span>Realtime DB</span>
                          <span>ImageCompressor</span>
                        </span>
                      </Link>
                    )}
                    <button
                      ref={(el) => {
                        viewButtons.current[card.id] = el;
                      }}
                      type="button"
                      className="hp-vs"
                      aria-pressed={turned}
                      onClick={() => flip(card.id, true)}
                    >
                      <span>
                        <span aria-hidden="true">&lt;/&gt; </span>Snippet
                      </span>
                    </button>
                    <div className="hp-pills">
                      <span className="hp-st">
                        <span className={card.live ? "hp-dot" : "hp-ring"} aria-hidden="true" />
                        {card.live ? "Live" : "In development"}
                      </span>
                      <span translate="no">{card.tools[0]}</span>
                      <span translate="no">{card.tools[1]}</span>
                    </div>
                    <div className="hp-ttl">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a small logo from /logos */}
                      <img src={card.logo} alt="" width={44} height={44} loading="lazy" />
                      <h3>
                        <Link href={`/work/${card.id}`}>
                          <span translate="no">{card.title}</span>, {card.kind} <span aria-hidden="true">→</span>
                        </Link>
                      </h3>
                    </div>
                    <p className="hp-one">{card.line}</p>
                    <div className="hp-acts">
                      {card.site && (
                        <a href={card.site} target="_blank" rel="noreferrer">
                          <span>
                            Live site <span aria-hidden="true">↗</span>
                          </span>
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      )}
                      {card.source && (
                        <a href={card.source} target="_blank" rel="noreferrer">
                          <span>
                            GitHub <span aria-hidden="true">↗</span>
                          </span>
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="hp-face hp-back" inert={!front || !turned}>
                    <div className="hp-bk">
                      <a href={card.code.href} target="_blank" rel="noreferrer">
                        <span translate="no">
                          {card.code.file} <span aria-hidden="true">↗</span>
                        </span>
                        <small>{card.code.lines} · GitHub</small>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      <button
                        ref={(el) => {
                          backButtons.current[card.id] = el;
                        }}
                        type="button"
                        className="hp-vs"
                        onClick={() => flip(card.id, false)}
                      >
                        <span>
                          <span aria-hidden="true">↩ </span>Back
                        </span>
                      </button>
                    </div>
                    <pre className="hp-code" tabIndex={0} aria-label={`${card.code.file}, ${card.code.lines}`}>
                      <code translate="no">
                        {card.code.tokens.map((token, t) => (token.kind ? <span key={t} className={token.kind}>{token.text}</span> : token.text))}
                      </code>
                    </pre>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="hp-deck-nav" aria-label="Project deck navigation">
        <button type="button" className="hp-deck-btn" aria-label="Previous project" onClick={() => step(-1)}>
          <span aria-hidden="true">←</span>
        </button>
        <span className="hp-deck-cnt" aria-live="polite">
          {activeIdx + 1} / {cards.length}
        </span>
        <button type="button" className="hp-deck-btn" aria-label="Next project" onClick={() => step(1)}>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
