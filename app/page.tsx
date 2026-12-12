import type { Metadata } from "next";
import { HomeHeader } from "@/components/hp/HomeHeader";
import { Hero } from "@/components/hp/Hero";
import { About, Certifications, Experience, GetInTouch, Github, HomeFooter, Projects, Stack } from "@/components/hp/Sections";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { pageMetadata } from "@/data/site";

export const metadata: Metadata = pageMetadata(
  "Andrei Sanchez | Software developer",
  "Andrei Sanchez is a software developer in Davao City who builds full-stack web apps with Next.js and Supabase, and Android apps in Java.",
);

/**
 * The homepage, one centered column on black: the portrait and bio, the project deck,
 * experience, stack, certifications, GitHub and the close.
 */
export default function HomePage() {
  return (
    <div className="hp">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <HomeHeader />
      <RevealObserver />
      <main id="main">
        <Hero />
        <div className="hp-col">
          <Projects />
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
