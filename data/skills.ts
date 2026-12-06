import type { SkillGroup } from "@/types";

// Ordered by how much each is used in the projects on this site. Everything above
// "Also familiar with" is used in at least one of them; that last row is not.
export const skillGroups: SkillGroup[] = [
  {
    category: "Programming languages",
    items: ["TypeScript", "JavaScript", "Java", "HTML", "CSS"],
    layout: "tiles",
  },
  {
    category: "Frontend",
    items: ["Next.js", "React", "Tailwind CSS", "Responsive layouts"],
    layout: "wide",
  },
  {
    category: "Backend and databases",
    note: "Accounts, databases and storage for Isfridia, DabaShare and RentDavao.",
    items: ["Supabase", "PostgreSQL", "Firebase", "Zod"],
    layout: "panels",
  },
  {
    category: "Development tools",
    note: "Where I write, test, track and ship code.",
    items: ["Git", "GitHub", "Visual Studio Code", "Android Studio", "Vercel", "Vitest"],
    layout: "compact",
  },
  {
    category: "AI-assisted development",
    note: "Assistants in my workflow for explanations, debugging and drafting code. I review and test what they produce.",
    items: ["ChatGPT", "Claude"],
    layout: "compact",
  },
  {
    category: "Also familiar with",
    items: ["C++", "Figma", "Canva"],
    layout: "compact",
    level: "familiar",
  },
];
