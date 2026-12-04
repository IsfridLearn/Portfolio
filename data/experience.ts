import type { ExperienceContent } from "@/types";

// What I bring to a project. Each line is something I have built, with the tools that
// project really uses and a link to the proof. The last line is the camera side.
export const experience: ExperienceContent = {
  note: "Practiced through school and personal projects.",
  lines: [
    {
      title: "Web apps, end to end",
      text: "Accounts, a database, image storage and an admin dashboard, built in Next.js and TypeScript.",
      tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase"],
      proof: { label: "Isfridia", href: "/work/isfridia" },
    },
    {
      title: "Android apps",
      text: "Java on Android, with Firebase sign-in and a live database.",
      tools: ["Java", "Android", "Firebase"],
      proof: { label: "RentDavao", href: "/work/rentdavao" },
    },
    {
      title: "Interfaces and user flows",
      text: "Screens and flows for a Human-Computer Interaction class, built in plain HTML, CSS and JavaScript.",
      tools: ["HTML", "CSS", "JavaScript"],
      proof: { label: "DabaShare", href: "/work/dabashare" },
    },
    {
      title: "On camera",
      text: "Model, brand ambassador and pageant titleholder.",
      tools: ["Holy Cross of Davao College", "Avi Glow", "Casino Ethyl Alcohol"],
      // Beyond the screen is off the page for now; put back { label: "Beyond the screen", href: "/#beyond" } with it.
    },
  ],
};
