"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ContentImage } from "@/components/ui/ContentImage";
import { prints } from "@/data/photos";
import { profile, stage } from "@/data/profile";
import { mountStage } from "./stage/engine";

const SCENES = [
  ["00", "Portrait"],
  ["01", "Arm · stack"],
  ["02", "Camera · shoot"],
  ["03", "Drone · fly"],
] as const;

/**
 * The first screen, on black. It opens on the black-suit portrait, untouched; each scroll
 * then brings a machine to play with: a robot arm, a camera rig and a drone (see
 * stage/engine.ts). The printed portrait under the canvas is what shows before WebGL is
 * ready, and instead of it where there is no WebGL.
 */
export function Stage() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    const canvas = root?.querySelector<HTMLCanvasElement>("[data-gl]");
    if (!root || !canvas) return;
    const start = () => {
      root.classList.remove("no-gl", "gl-lost");
      return mountStage(root, prints.dark.src);
    };
    let dispose = start();
    // A GPU can drop the context (sleep, a background tab on a phone, a driver reset). The
    // canvas then paints blank, so show the printed portrait until the browser restores it.
    const lost = (event: Event) => {
      event.preventDefault();
      root.classList.add("gl-lost");
    };
    const restored = () => {
      dispose();
      dispose = start();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      dispose();
    };
  }, []);

  return (
    <section id="home" ref={ref} className="stage" data-ground="black" data-scene="0" aria-labelledby="stage-title">
      <ContentImage className="stage-print" image={prints.dark} priority sizes="(orientation: portrait) 80vw, 45vw" />
      <canvas className="stage-gl" data-gl aria-hidden="true" />
      <div className="stage-flash" data-flash aria-hidden="true" />

      <div className="stage-copy">
        {/* --fit is the longest line, so the type is sized to fit it on every screen. */}
        <h1 id="stage-title" className="stage-title" style={{ "--fit": Math.max(...stage.headline.map((line) => line.length)) } as CSSProperties}>
          <span className="sr-only">
            {profile.first} {profile.last}:{" "}
          </span>
          {/* One mask per line: the lines rise into place on arrival (stage.css). */}
          {stage.headline.map((line, i) => (
            <span key={line} className="stage-ln" style={{ "--i": i } as CSSProperties}>
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <p className="stage-lead">{stage.sentence}</p>
      </div>

      <div className="stage-out t-meta">
        <span data-out>00 Portrait</span>
        <button type="button" className="stage-sq" data-prev aria-label="Previous scene">
          ↑
        </button>
        <button type="button" className="stage-sq" data-next aria-label="Next scene">
          ↓
        </button>
      </div>

      <div className="stage-side">
        <div className="stage-vf" data-vf aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <span className="ch" />
          <span className="st" data-vf-status>
            Viewfinder · searching
          </span>
        </div>
        <div className="stage-strip" data-strip aria-hidden="true" />
        <div className="stage-task" data-task>
          <p className="tk">Task</p>
          <p className="tt" data-task-title />
          <div className="row">
            <span data-task-status />
            <button type="button" data-task-reset>
              Reset
            </button>
          </div>
        </div>
      </div>

      <nav className="stage-idx" aria-label="Scenes">
        {SCENES.map(([n, name], i) => (
          <button key={n} type="button" data-scene-index className={i === 0 ? "on" : undefined}>
            <b>{n}</b>
            <small>{name}</small>
          </button>
        ))}
      </nav>

      <div className="stage-foot t-meta" aria-hidden="true">
        <span className="xy" data-xy>
          x 0.000 y 0.000
        </span>
        <span className="hint" data-hint>
          Scroll to start.
        </span>
      </div>

      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="stage-label" data-label aria-hidden="true" />
      ))}
    </section>
  );
}
