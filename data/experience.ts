import type { ExperienceContent } from "@/types";

// What I bring to a project. Each line is something I have built, with the tools that
// project really uses and a link to the proof. The last line is the camera side.
export const experience: ExperienceContent = {
  note: "Practiced through school and personal projects.",
  lines: [
    {
      title: "Web apps, end to end",
      display: ["Web", "apps"],
      chip: { src: "/photos/work-isfridia-home.webp", position: "left top" },
      text: "End to end: accounts, a database, image storage and an admin dashboard, built in Next.js and TypeScript.",
      tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase"],
      proof: { label: "Isfridia", href: "/work/isfridia" },
    },
    {
      title: "Android apps",
      display: ["Android", "apps"],
      chip: { src: "/logos/rentdavao.svg", fit: "contain" },
      text: "Java on Android, with Firebase sign-in and a live database.",
      tools: ["Java", "Android", "Firebase"],
      proof: { label: "RentDavao", href: "/work/rentdavao" },
    },
    {
      title: "Data and realtime features",
      display: ["Data", "& realtime"],
      chip: { src: "/photos/work-daba-live-landing.webp", position: "left top" },
      text: "Database design, access rules, matching and realtime chat, tested end to end. Rebuilt from my class prototype.",
      tools: ["Next.js", "Supabase", "PostgreSQL", "Vitest"],
      proof: { label: "DabaShare", href: "/work/dabashare" },
    },
    {
      title: "On camera",
      display: ["On", "camera"],
      chip: { src: "/photos/chip-stage.webp", position: "center" },
      text: "Model, brand ambassador and pageant titleholder.",
      tools: ["Holy Cross of Davao College", "Avi Glow", "Casino Ethyl Alcohol"],
      // Beyond the screen is off the page for now; put back { label: "Beyond the screen", href: "/#beyond" } with it.
    },
  ],
};
