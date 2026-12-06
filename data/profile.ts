import type { AboutContent, HeroContent, Profile, StageContent } from "@/types";

// Only facts you have told me are used. Anything not filled in yet is left
// empty, and the matching part of the page simply does not appear.

export const profile: Profile = {
  first: "Andrei",
  last: "Sanchez",
  location: "Davao City",
};

export const stage: StageContent = {
  headline: ["Software", "developer in", "Davao City."],
  sentence:
    "I build full-stack web apps with Next.js and Supabase, and Android apps in Java. Second-year IT student in Davao City; on the side, I host and model.",
};

export const hero: HeroContent = {
  role: ["Software", "Developer"],
  lede: [
    "Second-year BSIT student at Holy Cross of Davao College, learning to build for the web one project at a time.",
    "So far I've built DabaShare, a skill-exchange site for students; Isfridia, a manhwa reading site; and RentDavao, an Android rental app.",
  ],
  statement: { lines: ["Software", "Developer"], descriptor: "Web and Android apps" },
  body: "Some of my time is on camera. Some of it is in code. DabaShare is a solo school project, written in plain HTML, CSS and JavaScript modules. This portfolio runs on Next.js and React, and its look comes from the camera side of my life.",
  notes: [
    {
      title: "Building",
      text: "DabaShare, Isfridia, RentDavao and this portfolio, each with its own case study.",
      link: "See the work",
      href: "#work",
    },
    {
      title: "What I bring",
      text: "What I build, the tools I use for it, and the work that shows it.",
      link: "See what I bring",
      href: "#bring",
    },
    {
      title: "Elsewhere",
      text: "Model, brand ambassador and pageant titleholder.",
      link: "Beyond the Screen",
      href: "#beyond",
    },
  ],
};

export const about: AboutContent = {
  headline: ["I build software.", "Some of my time is on camera."],
  paragraphs: [
    "I started coding because a finished web page felt like a magic trick, and I wanted to see how it was done. Modeling had already taught me that anything that looks effortless has hours of unseen work behind it. Code turned out to work the same way.",
    "I study IT at Holy Cross of Davao College. DabaShare started as a plain-JavaScript prototype for a class, and I later rebuilt it as a full app with Next.js and Supabase. I've also built Isfridia in Next.js and RentDavao in Java for Android, and directed this portfolio.",
    "Away from code, I'm a Brand Champion for my college: I host its events and make its videos. I also judge pageants and model for local brands.",
  ],
  interview: [],
};
