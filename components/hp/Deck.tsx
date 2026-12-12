"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type TouchEvent } from "react";
import type { Token } from "@/lib/tint";
import type { Shot } from "@/types";

export type DeckCardProps = {
  id: string;
  title: string;
  kind: string;
  category: string;
  line: string;
  why: string;
  decision: string;
  stack: string[];
  tools: [string, string];
  live: boolean;
  logo: string;
  shots: Shot[];
  categories?: string[];
  ascii?: { src: string; width: number; height: number };
  site?: string;
  source?: string;
  code: {
    file: string;
    lines: string;
    startLine: number;
    raw: string;
    href: string;
    lineTokens: Token[][];
  };
};

const POSITIONS = ["center", "left", "right"] as const;

/**
 * Selected Work fanned deck + live technical readout:
 * - Click a side card, use ← 1 / 3 → arrows, press Left/Right keys, or swipe on touch.
 * - Authentic multi-screen switching on web apps (Isfridia, DabaShare) and Android architecture view on RentDavao.
 * - Subtle pointer-aware depth tilt on desktop (inner surface only; outer hitbox stays fixed).
 * - 3D flip reveals real repository snippets with actual line numbers and one-click copy.
 */
export function Deck({ cards }: { cards: DeckCardProps[] }) {
  // order[0] is in front, order[1] on the left, order[2] on the right.
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [shotIdx, setShotIdx] = useState<Record<string, number>>({});
  const [shotSwitched, setShotSwitched] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const lastFlip = useRef<{ id: string; to: boolean } | null>(null);
  const backButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const viewButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const copyTimer = useRef(0);
  const tiltFrame = useRef(0);
  const tiltRect = useRef<DOMRect | null>(null);
  const reducedMotion = useRef(false);

  useEffect(
    () => () => {
      window.clearTimeout(copyTimer.current);
      if (tiltFrame.current) window.cancelAnimationFrame(tiltFrame.current);
    },
    [],
  );

  // Move focus after React commits updated `inert` attributes on front/back faces.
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

  const copySnippet = async (id: string, raw: string) => {
    try {
      await navigator.clipboard.writeText(raw);
      setCopiedId(id);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const onDeckKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement | null)?.closest(".hp-code")) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  };

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const activeId = cards[order[0]]?.id;
    if ((activeId && flipped[activeId]) || (event.target as HTMLElement | null)?.closest(".hp-code")) {
      touchStart.current = null;
      return;
    }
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

  // Subtle desktop pointer tilt (±2.2deg): cached rect + rAF-throttled so zero layout thrash.
  const onCardPointerEnter = (event: PointerEvent<HTMLElement>, active: boolean, turned: boolean) => {
    if (!active || turned || event.pointerType !== "mouse") return;
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion.current) return;
    tiltRect.current = event.currentTarget.getBoundingClientRect();
    event.currentTarget.dataset.tilting = "";
  };

  const onCardPointerMove = (event: PointerEvent<HTMLElement>, active: boolean, turned: boolean) => {
    if (!active || turned || event.pointerType !== "mouse" || reducedMotion.current) return;
    const el = event.currentTarget;
    const rect = tiltRect.current ?? el.getBoundingClientRect();
    tiltRect.current = rect;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (tiltFrame.current) window.cancelAnimationFrame(tiltFrame.current);
    tiltFrame.current = window.requestAnimationFrame(() => {
      tiltFrame.current = 0;
      const x = Math.max(-0.5, Math.min(0.5, (clientX - rect.left) / rect.width - 0.5));
      const y = Math.max(-0.5, Math.min(0.5, (clientY - rect.top) / rect.height - 0.5));
      el.style.setProperty("--rx", `${(-y * 4.4).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * 4.4).toFixed(2)}deg`);
    });
  };

  const resetCardTilt = (event: PointerEvent<HTMLElement>) => {
    if (tiltFrame.current) {
      window.cancelAnimationFrame(tiltFrame.current);
      tiltFrame.current = 0;
    }
    tiltRect.current = null;
    delete event.currentTarget.dataset.tilting;
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  };

  const activeIdx = order[0];
  const activeCard = cards[activeIdx];

  return (
    <div className="hp-deck-wrap" onKeyDown={onDeckKeyDown}>
      <div className="hp-deck" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {cards.map((card, i) => {
          const position = POSITIONS[order.indexOf(i)];
          const front = position === "center";
          const turned = !!flipped[card.id];
          const activeShotIndex = shotIdx[card.id] ?? 0;
          const currentShot = card.shots[activeShotIndex] ?? card.shots[0];

          return (
            <article
              key={card.id}
              className={`hp-card is-${position}`}
              data-flipped={turned || undefined}
              aria-label={card.title}
              onPointerEnter={(e) => onCardPointerEnter(e, front, turned)}
              onPointerMove={(e) => onCardPointerMove(e, front, turned)}
              onPointerLeave={resetCardTilt}
            >
              {!front && (
                <button type="button" className="hp-card-hit" aria-label={`Show ${card.title}`} onClick={() => bring(i)} />
              )}
              <div className="hp-card-surface">
                <div className="hp-flip">
                  <div className="hp-face hp-front" inert={!front || turned}>
                    {currentShot ? (
                      <div className="hp-media">
                        <Link className="hp-shot" href={`/work/${card.id}`} aria-label={`Open ${card.title} case study`}>
                          <Image
                            key={currentShot.src}
                            className={shotSwitched[card.id] ? "hp-shot-img is-switched" : "hp-shot-img"}
                            src={currentShot.src}
                            alt={currentShot.alt}
                            width={currentShot.width}
                            height={currentShot.height}
                            sizes="300px"
                          />
                          {activeShotIndex === 0 && card.ascii && (
                            <Image
                              className="hp-asc"
                              src={card.ascii.src}
                              alt=""
                              aria-hidden="true"
                              width={card.ascii.width}
                              height={card.ascii.height}
                              sizes="300px"
                              loading="lazy"
                            />
                          )}
                        </Link>
                        {card.shots.length > 1 && (
                          <div className="hp-shot-tabs" role="group" aria-label={`${card.title} screens`}>
                            {card.shots.map((s, sIdx) => (
                              <button
                                key={s.src}
                                type="button"
                                className="hp-shot-tab"
                                aria-pressed={activeShotIndex === sIdx}
                                onClick={() => {
                                  if (activeShotIndex === sIdx) return;
                                  setShotSwitched((prev) => ({ ...prev, [card.id]: true }));
                                  setShotIdx((prev) => ({ ...prev, [card.id]: sIdx }));
                                }}
                              >
                                {s.label ?? `Screen ${sIdx + 1}`}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link className="hp-shot is-arch" href={`/work/${card.id}`} aria-label={`Open ${card.title} case study`}>
                        <span className="hp-arch-top">
                          <span>Android · Native Java</span>
                          <span className="hp-arch-tag">In build</span>
                        </span>
                        {/* Self-drawing SVG architecture schematic for RentDavao */}
                        <svg className="hp-arch-svg" viewBox="0 0 264 114" fill="none" aria-hidden="true">
                          <rect x="10" y="14" width="76" height="32" rx="4" className="hp-arch-node" />
                          <text x="48" y="34" textAnchor="middle" className="hp-arch-txt">Java UI</text>

                          <rect x="94" y="68" width="76" height="32" rx="4" className="hp-arch-node is-accent" />
                          <text x="132" y="88" textAnchor="middle" className="hp-arch-txt">Compressor</text>

                          <rect x="178" y="14" width="76" height="32" rx="4" className="hp-arch-node" />
                          <text x="216" y="34" textAnchor="middle" className="hp-arch-txt">Firebase DB</text>

                          <path d="M86 30 H178" className="hp-arch-wire" />
                          <path d="M48 46 V84 H94" className="hp-arch-wire is-red" />
                          <path d="M170 84 H216 V46" className="hp-arch-wire is-red" />
                          <circle cx="132" cy="30" r="2.5" className="hp-arch-dot" />
                          <circle cx="94" cy="84" r="2.5" className="hp-arch-dot" />
                          <circle cx="170" cy="84" r="2.5" className="hp-arch-dot" />
                        </svg>
                        <span className="hp-arch-chips" translate="no">
                          {(card.categories ?? ["Firebase Auth", "Realtime DB", "ImageCompressor"]).slice(0, 4).map((item) => (
                            <span key={item}>{item}</span>
                          ))}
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
                      <img src={card.logo} alt="" width={40} height={40} loading="lazy" />
                      <h3>
                        <Link href={`/work/${card.id}`}>
                          <span translate="no">{card.title}</span>, {card.kind}{" "}
                          <span className="hp-arw" aria-hidden="true">→</span>
                        </Link>
                      </h3>
                    </div>

                    <p className="hp-one">{card.line}</p>

                    <div className="hp-acts">
                      {card.site && (
                        <a href={card.site} target="_blank" rel="noreferrer">
                          <span>
                            Live site <span className="hp-arw-ne" aria-hidden="true">↗</span>
                          </span>
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      )}
                      {card.source && (
                        <a href={card.source} target="_blank" rel="noreferrer">
                          <span>
                            GitHub <span className="hp-arw-ne" aria-hidden="true">↗</span>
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
                          {card.code.file} <span className="arw-ne" aria-hidden="true">↗</span>
                        </span>
                        <small>{card.code.lines} · GitHub</small>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      <div className="hp-bk-acts">
                        <button
                          type="button"
                          className="hp-vs"
                          onClick={() => copySnippet(card.id, card.code.raw)}
                        >
                          <span>{copiedId === card.id ? "Copied" : "Copy"}</span>
                        </button>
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
                    </div>
                    <pre className="hp-code" tabIndex={0} aria-label={`${card.code.file}, ${card.code.lines}`}>
                      <code translate="no">
                        {card.code.lineTokens.map((line, lIdx) => (
                          <span key={lIdx} className="hp-cl">
                            <span className="hp-ln" aria-hidden="true">
                              {card.code.startLine + lIdx}
                            </span>
                            <span>
                              {line.length > 0
                                ? line.map((token, t) =>
                                    token.kind ? (
                                      <span key={t} className={token.kind}>
                                        {token.text}
                                      </span>
                                    ) : (
                                      token.text
                                    ),
                                  )
                                : " "}
                            </span>
                          </span>
                        ))}
                      </code>
                    </pre>
                    <span className="sr-only" aria-live="polite">
                      {copiedId === card.id ? `${card.code.file} snippet copied` : ""}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Compact ← 1 / 3 → deck navigation */}
      <div className="hp-deck-nav" aria-label="Project deck navigation">
        <button type="button" className="hp-deck-btn" aria-label="Previous project" onClick={() => step(-1)}>
          <span className="arw-l" aria-hidden="true">←</span>
        </button>
        <span className="hp-deck-cnt" aria-live="polite">
          {activeIdx + 1} / {cards.length}
        </span>
        <button type="button" className="hp-deck-btn" aria-label="Next project" onClick={() => step(1)}>
          <span className="arw" aria-hidden="true">→</span>
        </button>
      </div>

      {/* Synced Technical Storytelling Readout (real facts from data/projects.ts) */}
      {activeCard && (
        <div key={activeCard.id} className="hp-brief">
          <div className="hp-brief-grid">
            <div>
              <span className="hp-lbl hp-brief-k">Problem addressed</span>
              <p className="hp-brief-v">{activeCard.why}</p>
            </div>
            <div>
              <span className="hp-lbl hp-brief-k">Engineering decision</span>
              <p className="hp-brief-v">{activeCard.decision}</p>
            </div>
          </div>
          <details className="hp-exp">
            <summary className="hp-lbl">
              <span>Engineering notes · {activeCard.code.file}</span>
              <span className="hp-exp-ic" aria-hidden="true">+</span>
            </summary>
            <div className="hp-exp-body">
              <p>
                Core excerpt from <code translate="no">{activeCard.code.file}</code> ({activeCard.code.lines}) — click{" "}
                <b>&lt;/&gt; Snippet</b> on the card above to inspect or copy the live repository code.
              </p>
              <a className="hp-u hp-lbl" href={activeCard.code.href} target="_blank" rel="noreferrer">
                View source on GitHub <span className="arw-ne" aria-hidden="true">↗</span>
              </a>
            </div>
          </details>
          <div className="hp-brief-foot">
            <span className="hp-lbl hp-brief-stack" translate="no">
              {activeCard.stack.join(" · ")}
            </span>
            <Link className="hp-u hp-brief-go hp-lbl" href={`/work/${activeCard.id}`}>
              Read <span translate="no">{activeCard.title}</span> case study <span className="hp-arw" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
