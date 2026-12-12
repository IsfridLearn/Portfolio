import Link from "next/link";
import { AppPreview } from "@/components/hp/AppPreview";
import { Portrait } from "@/components/hp/Portrait";
import { contact } from "@/data/contact";
import { projects } from "@/data/projects";

const isfridia = projects.find((p) => p.id === "isfridia");
const dabashare = projects.find((p) => p.id === "dabashare");
const links = contact.links.filter((link) => link.href.trim() !== "");

// Compact monochrome marks set inline inside the stack prose (zero pill clutter).
const NextMark = () => (
  <svg viewBox="0 0 256 256" aria-hidden="true">
    <circle cx="128" cy="128" r="128" fill="#F2F2F2" />
    <path d="M212.6 224 98.3 76.8H76.8v102.4H94V98.7l105.1 135.7a128 128 0 0 0 13.5-10.4Z" fill="#090909" />
    <rect x="163.6" y="76.8" width="17" height="102.4" fill="#090909" />
  </svg>
);
const SupabaseMark = () => (
  <svg viewBox="0 0 256 263" aria-hidden="true" fill="#F2F2F2">
    <path d="M149.6 258.6c-6.7 8.4-20.3 3.8-20.5-7L126.7 93.6h106.3c19.2 0 30 22.2 18 37.3Z" opacity=".6" />
    <path d="M106.4 4.4c6.7-8.5 20.3-3.8 20.5 7l1 158H23c-19.2 0-30-22.2-18-37.3Z" />
  </svg>
);
const JavaMark = () => (
  <svg viewBox="0 0 256 346" aria-hidden="true" fill="#F2F2F2">
    <path d="M82.6 267.5s-13.2 7.7 9.4 10.3c27.4 3.1 41.4 2.7 71.5-3 0 0 7.9 5 19 9.3-67.6 29-153-1.7-99.9-16.6M74.3 229.7s-14.8 10.9 7.8 13.3c29.2 3 52.3 3.3 92.3-4.4 0 0 5.5 5.6 14.2 8.7-81.7 23.9-172.8 1.9-114.3-17.6M143.9 165.5c16.7 19.2-4.4 36.4-4.4 36.4s42.3-21.8 22.9-49.2c-18.1-25.5-32-38.2 43.3-81.8 0 0-118.2 29.5-61.8 94.6M233.4 295.4s9.8 8-10.8 14.3c-39 11.8-162.4 15.4-196.7.5-12.3-5.4 10.8-12.8 18-14.4 7.6-1.6 12-1.3 12-1.3-13.7-9.7-88.6 18.9-38 27.1 137.8 22.4 251.3-10.1 215.5-26.2M88.9 190.5s-62.8 14.9-22.2 20.3c17.1 2.3 51.2 1.8 83-.9 26-2.2 52.1-6.9 52.1-6.9s-9.2 3.9-15.8 8.5c-63.8 16.7-186.9 8.9-151.4-8.2 30-14.5 54.3-12.8 54.3-12.8M201.5 253.4c64.8-33.7 34.8-66 13.9-61.7-5.1 1.1-7.4 2-7.4 2s1.9-3 5.5-4.3c41.4-14.5 73.2 42.9-13.4 65.7 0 0 1-.9 1.4-1.7M162.4.4s35.9 35.9-34 91.1c-56.1 44.3-12.8 69.5 0 98.4-32.7-29.5-56.8-55.5-40.6-79.7C111.4 74.6 176.9 57.4 162.4.4M95.3 344.7c62.2 4 157.7-2.2 159.9-31.6 0 0-4.3 11.2-51.4 20-53.1 10-118.6 8.8-157.4 2.4 0 0 8 6.6 48.9 9.2" />
  </svg>
);

/**
 * Hero: clear typographic hierarchy (Name → Role → concise bio with inline stack text
 * and interactive app chips → primary Email CTA + links), anchored beside the portrait
 * and bridged cleanly into Selected Work.
 */
export function Hero() {
  const resume = contact.resume.trim();
  const email = contact.email.trim();
  return (
    <section className="hp-hero" id="top" aria-labelledby="hp-name">
      <div className="hp-hgrid">
        <Portrait />
        <div className="hp-txt">
          <h1 id="hp-name" className="hp-name hp-rv hp-h2d" translate="no">
            Andrei<br /> Sanchez
          </h1>
          <p className="hp-role hp-lbl hp-rv hp-h3">Software developer · Davao City</p>
          <p className="hp-bio hp-rv hp-h4">
            I build full-stack web apps with{" "}
            <span className="hp-tech" translate="no">
              <NextMark />
              Next.js
            </span>{" "}
            and{" "}
            <span className="hp-tech" translate="no">
              <SupabaseMark />
              Supabase
            </span>
            , and Android apps in{" "}
            <span className="hp-tech" translate="no">
              <JavaMark />
              Java
            </span>
            .
          </p>
          <p className="hp-bio hp-bio-apps hp-rv hp-h5">
            Two are live,{" "}
            {isfridia?.shots[0] && <AppPreview name="Isfridia" logo={isfridia.cover.src} shot={isfridia.shots[0]} href="/work/isfridia" />} and{" "}
            {dabashare?.shots[0] && <AppPreview name="DabaShare" logo={dabashare.cover.src} shot={dabashare.shots[0]} href="/work/dabashare" />}, and
            right now I&rsquo;m building{" "}
            <Link className="hp-chip hp-chip-btn" href="/work/rentdavao">
              <span className="hp-dot" aria-hidden="true" />
              <span translate="no">RentDavao</span>
              <span className="hp-chip-cue" aria-hidden="true">↗</span>
            </Link>
            .
          </p>
          <div className="hp-links hp-rv hp-h6">
            {email && (
              <a className="hp-cta" href="#contact">
                Email me
              </a>
            )}
            {links.map((link) => (
              <a key={link.label} className="hp-u" href={link.href} target="_blank" rel="noreferrer">
                {link.label} <span className="arw-ne" aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
            {resume && (
              <a className="hp-u" href={resume} target="_blank" rel="noreferrer">
                Resume <span className="arw-ne" aria-hidden="true">↗</span>
                <span className="sr-only"> (PDF, opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="hp-bridge hp-rv hp-h7">
        <span className="hp-bridge-note hp-lbl">2 live web apps · 1 Android app in build</span>
        <a className="hp-u hp-bridge-go hp-lbl" href="#projects">
          Selected work <span className="arw-d" aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
