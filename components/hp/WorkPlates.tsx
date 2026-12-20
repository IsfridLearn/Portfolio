"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Token } from "@/lib/tint";
import type { Shot } from "@/types";

export type PlateCallout = {
  /** Anchor X percentage (0..100) inside the 16:10 media box. */
  x: number;
  /** Anchor Y percentage (0..100) inside the 16:10 media box. */
  y: number;
  /** Vertical position percentage (0..100) of the margin annotation. */
  top: number;
  title: string;
  body: string;
};

export type WorkPlateData = {
  id: string;
  num: string;
  year: string;
  title: string;
  subtitle: string;
  category: string;
  live: boolean;
  lead: string;
  why: string;
  role?: string;
  choices: string[];
  stack: string[];
  logo: string;
  shots: Shot[];
  categories?: string[];
  site?: string;
  source?: string;
  figCaption: string;
  callouts: PlateCallout[];
  code: {
    file: string;
    lines: string;
    startLine: number;
    raw: string;
    href: string;
    lineTokens: Token[][];
  };
};

export type MoreWorkItem = {
  id: string;
  year: string;
  title: string;
  role: string;
  summary: string;
  blurb: string;
  choices: string[];
  stack: string[];
  href?: string;
  source?: string;
};

type WorkPlatesProps = {
  plates: WorkPlateData[];
  moreItem?: MoreWorkItem;
};

function PlateItem({ plate, flip }: { plate: WorkPlateData; flip: boolean }) {
  const [shotIdx, setShotIdx] = useState(0);
  const [switched, setSwitched] = useState(false);
  const [hotCall, setHotCall] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const currentShot = plate.shots[shotIdx] ?? plate.shots[0];
  const hasShots = plate.shots.length > 0;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(plate.code.raw);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard unavailable — code remains selectable. */
    }
  };

  return (
    <article
      id={`plate-${plate.id}`}
      className={flip ? "tm-plate is-flip" : "tm-plate"}
      data-reveal=""
      aria-labelledby={`plate-${plate.id}-h`}
    >
      {/* Sticky editorial text & engineering specification column */}
      <div className="tm-txt">
        <div className="tm-no hp-lbl">
          <span>
            <b>Pl. {plate.num}</b>
          </span>
          <span>{plate.year}</span>
        </div>

        <h3 id={`plate-${plate.id}-h`} className="tm-plate-h3" data-lit="" translate="no">
          <Link href={`/work/${plate.id}`}>{plate.title}</Link>
        </h3>

        <div className="tm-sub hp-lbl">
          <span className={plate.live ? "hp-dot" : "hp-ring"} aria-hidden="true" />
          <span>{plate.subtitle}</span>
        </div>

        <p className="tm-lead">{plate.lead}</p>

        {/* Expandable editorial breakdown (matches Temrysh details.d) */}
        <details className="tm-d">
          <summary className="hp-lbl">
            <span>Problem · Decisions · Stack</span>
            <i aria-hidden="true">+</i>
          </summary>
          <dl className="tm-dl">
            <dt className="hp-lbl">Problem</dt>
            <dd>{plate.why}</dd>

            <dt className="hp-lbl">Key engineering decisions</dt>
            <dd>
              <ul className="tm-choices">
                {plate.choices.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </dd>

            <dt className="hp-lbl">Stack</dt>
            <dd className="hp-lbl tm-stack-line" translate="no">
              <b>{plate.stack.join(" · ")}</b>
            </dd>
          </dl>
        </details>

        {/* Expandable real repository code inspection drawer */}
        <details className="tm-d">
          <summary className="hp-lbl">
            <span>
              Source · <b translate="no">{plate.code.file}</b>
            </span>
            <i aria-hidden="true">+</i>
          </summary>
          <div className="tm-code-wrap">
            <div className="tm-code-bar hp-lbl">
              <a href={plate.code.href} target="_blank" rel="noreferrer" translate="no">
                {plate.code.file} · {plate.code.lines} <span className="arw-ne" aria-hidden="true">↗</span>
              </a>
              <button type="button" className="tm-copy-btn hp-lbl" onClick={copyCode}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="hp-code tm-code" translate="no">
              <code>
                {plate.code.lineTokens.map((tokens, i) => (
                  <span key={i} className="hp-cl">
                    <span className="hp-ln" aria-hidden="true">
                      {plate.code.startLine + i}
                    </span>
                    <span>
                      {tokens.length === 0
                        ? "\n"
                        : tokens.map((tok, j) =>
                            !tok.kind ? (
                              <span key={j}>{tok.text}</span>
                            ) : (
                              <span key={j} className={tok.kind}>
                                {tok.text}
                              </span>
                            ),
                          )}
                    </span>
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </details>

        <div className="tm-plate-acts hp-lbl">
          <Link className="hp-u tm-act-primary" href={`/work/${plate.id}`}>
            Case study <span className="arw" aria-hidden="true">→</span>
          </Link>
          {plate.site && (
            <a className="hp-u tm-act-sec" href={plate.site} target="_blank" rel="noreferrer">
              Live <span className="arw-ne" aria-hidden="true">↗</span>
            </a>
          )}
          {plate.source && (
            <a className="hp-u tm-act-sec" href={plate.source} target="_blank" rel="noreferrer">
              GitHub <span className="arw-ne" aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>

      {/* Widescreen 16:10 visual figure + precision SVG leader callouts */}
      <div className="tm-fig">
        <div className="tm-media-shell">
          <div className={hasShots ? "tm-media" : "tm-media is-arch"}>
            {hasShots && currentShot ? (
              <>
                <div className="tm-media-frame">
                  <Image
                    key={currentShot.src}
                    src={currentShot.src}
                    alt={currentShot.alt}
                    width={currentShot.width}
                    height={currentShot.height}
                    sizes="(max-width: 960px) 100vw, 62vw"
                    className={switched ? "tm-art is-switched" : "tm-art"}
                  />
                </div>
                {plate.shots.length > 1 && (
                  <div className="tm-shot-tabs" role="group" aria-label={`${plate.title} screens`}>
                    {plate.shots.map((shot, idx) => (
                      <button
                        key={shot.label}
                        type="button"
                        className="tm-shot-tab hp-lbl"
                        aria-pressed={idx === shotIdx}
                        onClick={() => {
                          setShotIdx(idx);
                          setSwitched(true);
                        }}
                      >
                        {shot.label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              /* Bespoke obsidian architectural schematic plate for RentDavao (Android + Firebase RTDB) */
              <div className="tm-arch-plate">
                <div className="tm-arch-head hp-lbl">
                  <span className="tm-arch-badge">ANDROID 8.0+ · JAVA</span>
                  <span>VERSION 1.0 · IN DEVELOPMENT</span>
                </div>

                <div className="tm-arch-center">
                  <div className="tm-arch-id">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local SVG brand mark (outside /photos image optimizer pattern) */}
                    <img src={plate.logo} alt={`${plate.title} mark`} width={44} height={44} loading="lazy" />
                    <div>
                      <strong translate="no">RentDavao</strong>
                      <span className="hp-lbl">Davao City peer-to-peer rental marketplace</span>
                    </div>
                  </div>

                  <svg
                    className="tm-arch-diagram"
                    viewBox="0 0 640 164"
                    fill="none"
                    role="img"
                    aria-label="RentDavao system pipeline: Android feature activities and on-device image compression syncing with Firebase Auth and Realtime Database"
                  >
                    <rect x="8" y="42" width="154" height="72" rx="4" className="tm-d-node" />
                    <text x="85" y="73" textAnchor="middle" className="tm-d-title">
                      ANDROID CLIENT
                    </text>
                    <text x="85" y="94" textAnchor="middle" className="tm-d-sub">
                      Feature Activities
                    </text>

                    <line x1="162" y1="78" x2="238" y2="78" className="tm-d-wire" />
                    <circle cx="200" cy="78" r="3" className="tm-d-dot" />

                    <rect x="238" y="42" width="164" height="72" rx="4" className="tm-d-node" />
                    <text x="320" y="73" textAnchor="middle" className="tm-d-title">
                      IMAGE COMPRESSOR
                    </text>
                    <text x="320" y="94" textAnchor="middle" className="tm-d-sub">
                      On-device scaleDown()
                    </text>

                    <line x1="402" y1="64" x2="478" y2="42" className="tm-d-wire" />
                    <line x1="402" y1="92" x2="478" y2="116" className="tm-d-wire is-red" />

                    <rect x="478" y="14" width="154" height="54" rx="4" className="tm-d-node" />
                    <text x="555" y="38" textAnchor="middle" className="tm-d-title">
                      FIREBASE AUTH
                    </text>
                    <text x="555" y="55" textAnchor="middle" className="tm-d-sub">
                      Verified sessions
                    </text>

                    <rect x="478" y="92" width="154" height="54" rx="4" className="tm-d-node is-accent" />
                    <text x="555" y="116" textAnchor="middle" className="tm-d-title">
                      REALTIME DB
                    </text>
                    <text x="555" y="133" textAnchor="middle" className="tm-d-sub">
                      Live sync · no refresh
                    </text>
                  </svg>
                </div>

                {plate.categories && (
                  <div className="tm-arch-cats hp-lbl">
                    <span>{plate.categories.join(" · ")}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Precision SVG architectural leader lines connecting media anchors to margin callouts */}
          <svg
            className="tm-call-svg"
            viewBox="0 0 1000 625"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {plate.callouts.map((c, idx) => {
              const ax = flip ? 270 + c.x * 7.3 : c.x * 7.3;
              const ay = c.y * 6.25;
              const ly = c.top * 6.25 + 14;
              const elbowX = flip ? 252 : 748;
              const endX = flip ? 236 : 764;
              const d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${elbowX} ${ay.toFixed(1)} L ${elbowX} ${ly.toFixed(1)} L ${endX} ${ly.toFixed(1)}`;
              const isHot = hotCall === idx;
              const isDim = hotCall !== null && !isHot;
              return (
                <g
                  key={c.title}
                  className={isHot ? "is-hot" : isDim ? "is-dim" : undefined}
                  style={{ ["--i" as string]: idx }}
                >
                  <path d={d} pathLength={1} />
                  <circle cx={ax} cy={ay} r={3.6} />
                </g>
              );
            })}
          </svg>

          {/* Side margin callout annotations (hover/focus highlights matching SVG leader in #E50920) */}
          {plate.callouts.map((c, idx) => (
            <div
              key={c.title}
              tabIndex={0}
              className={hotCall === idx ? "tm-call is-hot" : "tm-call"}
              style={{ top: `${c.top}%`, ["--i" as string]: idx }}
              onMouseEnter={() => setHotCall(idx)}
              onMouseLeave={() => setHotCall(null)}
              onFocus={() => setHotCall(idx)}
              onBlur={() => setHotCall(null)}
            >
              <span className="tm-call-n hp-lbl" aria-hidden="true">
                0{idx + 1}
              </span>
              <b>{c.title}</b>
              <span>{c.body}</span>
            </div>
          ))}
        </div>

        <div className="tm-figcap hp-lbl">
          <span>
            Fig. {plate.num} — {plate.figCaption}
          </span>
          {plate.site ? (
            <a href={plate.site} target="_blank" rel="noreferrer">
              {plate.site.replace(/^https?:\/\//, "")} <span className="arw-ne" aria-hidden="true">↗</span>
            </a>
          ) : plate.source ? (
            <a href={plate.source} target="_blank" rel="noreferrer">
              GitHub repository <span className="arw-ne" aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function WorkPlates({ plates, moreItem }: WorkPlatesProps) {
  return (
    <>
      {plates.map((plate, idx) => (
        <PlateItem key={plate.id} plate={plate} flip={idx % 2 === 1} />
      ))}

      {moreItem && (
        <div className="tm-idx" id="more-work" data-reveal="">
          <div className="tm-ih hp-lbl">
            <span>More work</span>
            <span>01 · open row</span>
          </div>
          <details className="tm-w">
            <summary>
              <span className="tm-w-yr hp-lbl">{moreItem.year}</span>
              <span className="tm-w-nm" data-lit="">
                {moreItem.title}
              </span>
              <span className="tm-w-ro hp-lbl">
                <b>{moreItem.role}</b>
              </span>
              <span className="tm-w-aw">
                <span>{moreItem.summary}</span>
                <i aria-hidden="true">+</i>
              </span>
            </summary>
            <div className="tm-w-body">
              <div className="tm-w-spec" aria-hidden="true">
                <div className="tm-w-spec-top hp-lbl">
                  <span>System palette</span>
                  <span>03 tokens</span>
                </div>
                <div className="tm-w-swatches hp-lbl">
                  <div className="tm-swatch">
                    <i className="tm-chip-sq is-bg" />
                    <span>#090909</span>
                    <small>Canvas</small>
                  </div>
                  <div className="tm-swatch">
                    <i className="tm-chip-sq is-fg" />
                    <span>#F2F2F2</span>
                    <small>Reading</small>
                  </div>
                  <div className="tm-swatch">
                    <i className="tm-chip-sq is-red" />
                    <span>#E50920</span>
                    <small>Signal</small>
                  </div>
                </div>
                <div className="tm-w-spec-foot hp-lbl">
                  <span>Host Grotesk · Martian Mono</span>
                  <span>WebGL / GLSL</span>
                </div>
              </div>
              <div className="tm-w-t">
                <p>{moreItem.blurb}</p>
                <dl className="tm-dl">
                  <dt className="hp-lbl">Design &amp; build</dt>
                  <dd>
                    <ul className="tm-choices">
                      {moreItem.choices.slice(0, 3).map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </dd>
                  <dt className="hp-lbl">Stack</dt>
                  <dd className="hp-lbl tm-stack-line" translate="no">
                    <b>{moreItem.stack.join(" · ")}</b>
                  </dd>
                </dl>
                <div className="tm-plate-acts hp-lbl">
                  <Link className="hp-u" href={`/work/${moreItem.id}`}>
                    Case study <span className="arw" aria-hidden="true">→</span>
                  </Link>
                  {moreItem.source && (
                    <a className="hp-u" href={moreItem.source} target="_blank" rel="noreferrer">
                      GitHub <span className="arw-ne" aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </details>
        </div>
      )}
    </>
  );
}
