import type { Metadata } from "next";
import { HomeHeader } from "@/components/hp/HomeHeader";
import { Hero } from "@/components/hp/Hero";
import { PageEffects } from "@/components/hp/PageEffects";
import { About, Certifications, Experience, GetInTouch, Github, HomeFooter, Projects, Stack } from "@/components/hp/Sections";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { pageMetadata } from "@/data/site";

export const metadata: Metadata = pageMetadata(
  "Andrei Sanchez | Software developer",
  "Andrei Sanchez is a software developer in Davao City who builds full-stack web apps with Next.js and Supabase, and Android apps in Java.",
);

/**
 * Homepage:
 * 3-act procedural WebGL hero (01 Liquid -> 02 Sculpture -> 03 Pisces) handing off through
 * a single obsidian veil into a full-width 12-column Temrysh editorial architecture from
 * Selected Work all the way to Contact.
 */
export default function HomePage() {
  return (
    <div className="hp">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <HomeHeader />
      <RevealObserver />
      <PageEffects />
      <main id="main">
        <Hero />
        <Projects />
        <div className="hp-rest">
          <About />
          <Experience />
          <Stack />
          <Certifications />
          <Github />
          <GetInTouch />
        </div>
      </main>
      <HomeFooter />
    </div>
  );
}
