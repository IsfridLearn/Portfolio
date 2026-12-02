"use client";

import { useState } from "react";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";

/**
 * The stack as a board of tools set large. Choosing a tool lights the projects whose
 * own stack lists it, so the list points at real work. Tools no project lists say so.
 */
export function StackBoard() {
  const [picked, setPicked] = useState<string | null>(null);
  // A tool chosen by click or tap stays chosen; one only pointed at clears on leaving.
  const [locked, setLocked] = useState(false);
  const hits = picked ? projects.filter((project) => project.stack.includes(picked)).map((project) => project.title) : [];
  const note = !picked
    ? "Hover, focus or tap a tool. The projects that use it light up."
    : hits.length
      ? `Used in ${hits.join(" and ")}.`
      : "Part of how I work; no single project lists it.";

  return (
    <section id="stack" className="ox-stack" aria-labelledby="stack-title">
      <header className="scene-head">
        <div>
          <p className="mono-label">
            <b>Scene 02</b> Stack
          </p>
          <h2 id="stack-title">What I build with, and where it went.</h2>
        </div>
        <p>Grouped by what each tool does.</p>
      </header>

      <div className={`st-grid${picked ? " picking" : ""}`} onPointerLeave={() => !locked && setPicked(null)}>
        <div>
          {skillGroups.map((group) => (
            <div key={group.category} className="st-row">
              <p className="st-cat">{group.category}</p>
              <div className="st-tools">
                {group.items.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="tool"
                    aria-pressed={picked === item}
                    onPointerEnter={(event) => event.pointerType === "mouse" && !locked && setPicked(item)}
                    onFocus={() => setPicked(item)}
                    onClick={() => {
                      const release = locked && picked === item;
                      setLocked(!release);
                      setPicked(release ? null : item);
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <aside className={`st-panel${picked ? " picking" : ""}`} aria-live="polite">
          <p className="st-sel">{picked ?? "Choose a tool"}</p>
          <p className="st-note">{note}</p>
          <ul className="st-projects">
            {projects.map((project) => (
              <li key={project.id} className={hits.includes(project.title) ? "hit" : undefined}>
                {project.title}
                <span>{project.category}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
