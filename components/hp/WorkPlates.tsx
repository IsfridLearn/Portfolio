"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Token } from "@/lib/tint";
import type { Shot } from "@/types";

export type PlateHighlight = {
  title: string;
  body: string;
};

export type WorkPlateData = {
  id: string;
  num: string;
  year: string;
  layout: "flagship" | "split-left" | "split-right";
  title: string;
  subtitle: string;
  category: string;
  live: boolean;
  lead: string;
  why: string;
  pitchCall: string;
  statusNote: string;
  role?: string;
  choices: string[];
  stack: string[];
  logo: string;
  shots: Shot[];
  categories?: string[];
  site?: string;
  source?: string;
  figCaption: string;
  highlights: PlateHighlight[];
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

function CodeDrawer({
  code,
  copied,
  onCopy,
}: {
  code: WorkPlateData["code"];
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <details className="tm-d">
      <summary className="hp-lbl">
        <span>
          Source · <b translate="no">{code.file}</b>
        </span>
        <i aria-hidden="true">+</i>
      </summary>
      <div className="tm-code-wrap">
        <div className="tm-code-bar hp-lbl">
          <a href={code.href} target="_blank" rel="noreferrer" translate="no">
            {code.file} · {code.lines}{" "}
            <span className="arw-ne" aria-hidden="true">
              ↗
            </span>
          </a>
          <button type="button" className="tm-copy-btn hp-lbl" onClick={onCopy}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre className="hp-code tm-code" translate="no">
          <code>
            {code.lineTokens.map((tokens, i) => (
              <span key={i} className="hp-cl">
                <span className="hp-ln" aria-hidden="true">
                  {code.startLine + i}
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
  );
}

function DecisionsDrawer({ plate }: { plate: WorkPlateData }) {
  return (
    <details className="tm-d">
      <summary className="hp-lbl">
        <span>Engineering decisions ({plate.choices.length})</span>
        <i aria-hidden="true">+</i>
      </summary>
      <div className="tm-dec-wrap">
        <ul className="tm-choices">
          {plate.choices.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </details>
  );
}

function PlateActions({ plate }: { plate: WorkPlateData }) {
  return (
    <div className="tm-plate-acts hp-lbl">
      <Link className="hp-btn tm-cta-case" href={`/work/${plate.id}`}>
        Case study{" "}
        <span className="arw" aria-hidden="true">
          →
        </span>
      </Link>
      {plate.site && (
        <a className="hp-u tm-act-sec" href={plate.site} target="_blank" rel="noreferrer">
          Live site{" "}
          <span className="arw-ne" aria-hidden="true">
            ↗
          </span>
        </a>
      )}
      {plate.source && (
        <a className="hp-u tm-act-sec" href={plate.source} target="_blank" rel="noreferrer">
          GitHub{" "}
          <span className="arw-ne" aria-hidden="true">
            ↗
          </span>
        </a>
      )}
    </div>
  );
}

function RentDavaoBlueprint({ plate }: { plate: WorkPlateData }) {
  return (
    <div className="tm-arch-plate">
      <div className="tm-arch-head hp-lbl">
        <span className="tm-arch-badge">ANDROID 8.0+ · JAVA</span>
        <span>VERSION 1.0 · IN DEVELOPMENT</span>
      </div>

      <div className="tm-arch-center">
        <div className="tm-arch-id">
          {/* eslint-disable-next-line @next/next/no-img-element -- local SVG brand mark (outside /photos image optimizer pattern) */}
          <img src={plate.logo} alt={`${plate.title} mark`} width={48} height={48} loading="lazy" />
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
          <rect x="8" y="42" width="154" height="72" rx="2" className="tm-d-node" />
          <text x="85" y="73" textAnchor="middle" className="tm-d-title">
            ANDROID CLIENT
          </text>
          <text x="85" y="94" textAnchor="middle" className="tm-d-sub">
            Feature Activities
          </text>

          <line x1="162" y1="78" x2="238" y2="78" className="tm-d-wire" />
          <circle cx="200" cy="78" r="3" className="tm-d-dot" />

          <rect x="238" y="42" width="164" height="72" rx="2" className="tm-d-node" />
          <text x="320" y="73" textAnchor="middle" className="tm-d-title">
            IMAGE COMPRESSOR
          </text>
          <text x="320" y="94" textAnchor="middle" className="tm-d-sub">
            On-device scaleDown()
          </text>

          <line x1="402" y1="64" x2="478" y2="42" className="tm-d-wire" />
          <line x1="402" y1="92" x2="478" y2="116" className="tm-d-wire is-red" />

          <rect x="478" y="14" width="154" height="54" rx="2" className="tm-d-node" />
          <text x="555" y="38" textAnchor="middle" className="tm-d-title">
            FIREBASE AUTH
          </text>
          <text x="555" y="55" textAnchor="middle" className="tm-d-sub">
            Verified sessions
          </text>

          <rect x="478" y="92" width="154" height="54" rx="2" className="tm-d-node is-accent" />
          <text x="555" y="116" textAnchor="middle" className="tm-d-title">
            REALTIME DB
          </text>
          <text x="555" y="133" textAnchor="middle" className="tm-d-sub">
            Live sync · no refresh
          </text>
        </svg>

        <div className="tm-arch-notes">
          {plate.highlights.map((h, i) => (
            <div key={h.title} className="tm-arch-note">
              <span className="hp-lbl">
                0{i + 1} · {h.title}
              </span>
              <p>{h.body}</p>
            </div>
          ))}
        </div>
      </div>

      {plate.categories && (
        <div className="tm-arch-cats hp-lbl">
          <span>Categories</span>
          <span>{plate.categories.join(" · ")}</span>
        </div>
      )}
    </div>
  );
}

function PlateItem({ plate }: { plate: WorkPlateData }) {
  const [shotIdx, setShotIdx] = useState(0);
  const [switched, setSwitched] = useState(false);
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

  /* ----------------------------------------------------------------------
     01 · FLAGSHIP FULL-WIDTH EDITORIAL SHOWCASE (Domestic Grid + BuenaSuerte)
     Native ~2:1 uncropped widescreen plate with top Swiss metadata header bar
     and cleanly separated technical depth strip underneath.
     ---------------------------------------------------------------------- */
  if (plate.layout === "flagship") {
    const aspectRatio = currentShot ? `${currentShot.width} / ${currentShot.height}` : "16 / 9";
    return (
      <article
        id={`plate-${plate.id}`}
        className="tm-plate tm-plate-flagship"
        data-reveal=""
        aria-labelledby={`plate-${plate.id}-h`}
      >
        {/* Top Swiss 4-column metadata bar */}
        <header className="tm-flag-head">
          <div className="tm-flag-meta hp-lbl">
            <span>
              <b>Pl. {plate.num}</b> · {plate.year}
            </span>
            <span className="tm-sub">
              <span className={plate.live ? "hp-dot" : "hp-ring"} aria-hidden="true" />
              <span>{plate.subtitle}</span>
            </span>
          </div>

          <h3 id={`plate-${plate.id}-h`} className="tm-plate-h3 tm-flag-title" data-lit="" translate="no">
            <Link href={`/work/${plate.id}`}>{plate.title}</Link>
          </h3>

          <div className="tm-flag-desc">
            <p className="tm-lead">{plate.lead}</p>
            <p className="tm-stack-bracket hp-lbl" translate="no">
              [ {plate.stack.join(" · ")} ]
            </p>
          </div>

          <div className="tm-flag-acts">
            <PlateActions plate={plate} />
          </div>
        </header>

        {/* Full-width uncropped native-ratio screenshot showcase */}
        <div className="tm-flag-stage">
          <div className="tm-media tm-media-native" style={{ aspectRatio }}>
            {hasShots && currentShot && (
              <div className="tm-media-frame">
                <Image
                  key={currentShot.src}
                  src={currentShot.src}
                  alt={currentShot.alt}
                  width={currentShot.width}
                  height={currentShot.height}
                  sizes="(max-width: 960px) 100vw, 1340px"
                  className={switched ? "tm-art is-switched" : "tm-art"}
                  priority
                />
              </div>
            )}
          </div>

          {/* Clean below-frame screen switcher & caption bar (zero UI overlap) */}
          <div className="tm-stage-bar">
            {plate.shots.length > 1 ? (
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
                    0{idx + 1} {shot.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="hp-lbl tm-stage-cap">Fig. {plate.num}</span>
            )}

            <div className="tm-stage-cap hp-lbl">
              <span>
                Fig. {plate.num} — {plate.figCaption}
              </span>
              {plate.site && (
                <a href={plate.site} target="_blank" rel="noreferrer">
                  {plate.site.replace(/^https?:\/\//, "")}{" "}
                  <span className="arw-ne" aria-hidden="true">
                    ↗
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Separated editorial engineering overview (high-signal scan + expandable depth) */}
        <div className="tm-flag-foot">
          <div className="tm-flag-spec">
            <div>
              <span className="hp-lbl tm-spec-k">01 · Problem</span>
              <p>{plate.why}</p>
            </div>
            <div>
              <span className="hp-lbl tm-spec-k">02 · Core architecture</span>
              <p>{plate.pitchCall}</p>
            </div>
            <div>
              <span className="hp-lbl tm-spec-k">03 · Status</span>
              <p>{plate.statusNote}</p>
            </div>
          </div>

          <div className="tm-flag-drawers">
            <DecisionsDrawer plate={plate} />
            <CodeDrawer code={plate.code} copied={copied} onCopy={copyCode} />
          </div>
        </div>
      </article>
    );
  }

  /* ----------------------------------------------------------------------
     02 & 03 · ASYMMETRIC SPLIT COMPOSITIONS (Jonas Emmertsen + Epok Design)
     - split-left:  Uncropped 16:10 screenshot left (1/8) + spec right (8/13)
     - split-right: Spec left (1/6) + Architectural System Plate right (6/13)
     ---------------------------------------------------------------------- */
  const isMediaLeft = plate.layout === "split-left";
  const aspectRatio = currentShot ? `${currentShot.width} / ${currentShot.height}` : "16 / 10";

  return (
    <article
      id={`plate-${plate.id}`}
      className={isMediaLeft ? "tm-plate tm-plate-split is-media-left" : "tm-plate tm-plate-split is-media-right"}
      data-reveal=""
      aria-labelledby={`plate-${plate.id}-h`}
    >
      {/* Jonas Emmertsen-style dark architectural mono bar framing both tracks */}
      <div className="tm-strip-head hp-lbl" aria-hidden="true">
        <div className="tm-strip-cell is-primary">
          <span className={plate.live ? "hp-dot" : "hp-ring"} />
          <span>
            {plate.num} / {plate.category} · {plate.live ? "Live preview" : "In development"}
          </span>
        </div>
        <div className="tm-strip-cell is-secondary">
          <span>{hasShots ? "Live interface · uncropped 16:10" : "System topology · Android 8.0+"}</span>
          <span>{plate.year}</span>
        </div>
      </div>

      {/* Text & engineering specification column */}
      <div className="tm-split-txt">
        <div className="tm-split-id">
          <h3 id={`plate-${plate.id}-h`} className="tm-plate-h3" data-lit="" translate="no">
            <Link href={`/work/${plate.id}`}>{plate.title}</Link>
          </h3>
          <div className="tm-sub hp-lbl">
            <span className={plate.live ? "hp-dot" : "hp-ring"} aria-hidden="true" />
            <span>{plate.subtitle}</span>
          </div>
        </div>

        <p className="tm-lead">{plate.lead}</p>

        <p className="tm-stack-bracket hp-lbl" translate="no">
          [ {plate.stack.join(" · ")} ]
        </p>

        <dl className="tm-brief">
          <div>
            <dt className="hp-lbl">Problem</dt>
            <dd>{plate.why}</dd>
          </div>
          <div>
            <dt className="hp-lbl">Architecture</dt>
            <dd>{plate.pitchCall}</dd>
          </div>
        </dl>

        <PlateActions plate={plate} />

        <div className="tm-split-drawers">
          <DecisionsDrawer plate={plate} />
          <CodeDrawer code={plate.code} copied={copied} onCopy={copyCode} />
        </div>
      </div>

      {/* Prominent uncropped media / system topology column */}
      <div className="tm-split-fig">
        {hasShots && currentShot ? (
          <>
            <div className="tm-media tm-media-native" style={{ aspectRatio }}>
              <div className="tm-media-frame">
                <Image
                  key={currentShot.src}
                  src={currentShot.src}
                  alt={currentShot.alt}
                  width={currentShot.width}
                  height={currentShot.height}
                  sizes="(max-width: 960px) 100vw, 760px"
                  className={switched ? "tm-art is-switched" : "tm-art"}
                />
              </div>
            </div>
            <div className="tm-stage-bar">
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
                      0{idx + 1} {shot.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="tm-stage-cap hp-lbl">
                <span>
                  Fig. {plate.num} — {plate.figCaption}
                </span>
                {plate.site && (
                  <a href={plate.site} target="_blank" rel="noreferrer">
                    {plate.site.replace(/^https?:\/\//, "")}{" "}
                    <span className="arw-ne" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="tm-media is-arch">
              <RentDavaoBlueprint plate={plate} />
            </div>
            <div className="tm-stage-bar">
              <div className="tm-stage-cap hp-lbl">
                <span>
                  Fig. {plate.num} — {plate.figCaption}
                </span>
                {plate.source && (
                  <a href={plate.source} target="_blank" rel="noreferrer">
                    GitHub repository{" "}
                    <span className="arw-ne" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </article>
  );
}

export function WorkPlates({ plates, moreItem }: WorkPlatesProps) {
  return (
    <>
      {plates.map((plate) => (
        <PlateItem key={plate.id} plate={plate} />
      ))}

      {moreItem && (
        <div className="tm-idx" id="more-work" data-reveal="">
          <div className="tm-ih hp-lbl">
            <span>More work</span>
            <span>04 · expandable index</span>
          </div>
          <details className="tm-w">
            <summary>
              <span className="tm-w-yr hp-lbl">{moreItem.year}</span>
              <span className="tm-w-nm" data-lit="">
                {moreItem.title}
              </span>
              <span className="tm-w-ro hp-lbl" translate="no">
                [ {moreItem.stack.join(" · ")} ]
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
                  <Link className="hp-btn tm-cta-case" href={`/work/${moreItem.id}`}>
                    Case study{" "}
                    <span className="arw" aria-hidden="true">
                      →
                    </span>
                  </Link>
                  {moreItem.source && (
                    <a className="hp-u tm-act-sec" href={moreItem.source} target="_blank" rel="noreferrer">
                      GitHub{" "}
                      <span className="arw-ne" aria-hidden="true">
                        ↗
                      </span>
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
