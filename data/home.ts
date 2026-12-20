import { projects } from "@/data/projects";
import type { Project } from "@/types";

// Everything on the homepage that is not already in projects.ts. Only facts that are true:
// project dates are when each repository was created on GitHub, certificates come from
// the resume, and the code snippets are copied unchanged from each repository.

const byId = (id: string): Project => {
  const project = projects.find((p) => p.id === id);
  if (!project) throw new Error(`No project "${id}" in data/projects.ts`);
  return project;
};

export type CodeSnippet = {
  /** File name shown on the card. */
  file: string;
  /** The lines copied, as on GitHub ("L192–202"). */
  lines: string;
  /** The same lines on GitHub. */
  href: string;
  /** Words tinted red (keywords of the language). */
  keywords: string[];
  /** Copied unchanged from the repository, indentation trimmed to the first line. */
  code: string;
};

export type DeckCard = {
  project: Project;
  /** The card title after the name ("manhwa reader"). */
  kind: string;
  /** One line on what it is. */
  line: string;
  /** Two tools on the card. */
  tools: [string, string];
  live: boolean;
  /** The ASCII-code version of the screenshot (scripts/make-ascii.mjs). */
  ascii?: { src: string; width: number; height: number };
  source: CodeSnippet;
};

export const deck: DeckCard[] = [
  {
    project: byId("isfridia"),
    kind: "manhwa reader",
    line: "A manhwa reading site with accounts, bookmarks, reading progress and an admin dashboard.",
    tools: ["Next.js", "Supabase"],
    live: true,
    ascii: { src: "/photos/ascii-isfridia.webp", width: 720, height: 366 },
    source: {
      file: "row_level_security.sql",
      lines: "L192–202",
      href: "https://github.com/IsfridLearn/Isfridia/blob/HEAD/supabase/migrations/20261117130100_row_level_security.sql#L192-L202",
      keywords: ["create", "policy", "on", "for", "select", "insert", "to", "using", "with", "check", "and", "exists", "from", "where"],
      code: `create policy "Users read own bookmarks"
  on public.bookmarks for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Users add own bookmarks"
  on public.bookmarks for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.comics c where c.id = bookmarks.comic_id)
  );`,
    },
  },
  {
    project: byId("dabashare"),
    kind: "skill exchange",
    line: "A skill-exchange app for Davao City students: courses, study-partner matching and messaging.",
    tools: ["Next.js", "Supabase"],
    live: true,
    ascii: { src: "/photos/ascii-dabashare.webp", width: 720, height: 450 },
    source: {
      file: "chat-window.tsx",
      lines: "L67–81",
      href: "https://github.com/IsfridLearn/DabaShare/blob/HEAD/src/components/messages/chat-window.tsx#L67-L81",
      keywords: ["const", "as", "if"],
      code: `const channel = supabase
  .channel(\`conversation:\${conversationId}\`)
  .on(
    "postgres_changes",
    { event: "INSERT", schema: "public", table: "messages", filter: \`conversation_id=eq.\${conversationId}\` },
    (payload) => {
      const m = payload.new as ChatMessage & { conversation_id: string };
      setMessages((current) => mergeSorted(current, [m]));
      if (m.sender_id !== meId) {
        markRead();
        if (!nearBottom.current) setUnseen((n) => n + 1);
      }
    },
  )
  .subscribe();`,
    },
  },
  {
    project: byId("rentdavao"),
    kind: "rentals",
    line: "An Android rental marketplace for Davao City: rent properties, vehicles and gadgets, or list your own.",
    tools: ["Java", "Firebase"],
    live: false,
    source: {
      file: "ImageCompressor.java",
      lines: "L74–82",
      href: "https://github.com/IsfridLearn/RentDavao/blob/HEAD/app/src/main/java/com/example/rentdavao/util/ImageCompressor.java#L74-L82",
      keywords: ["private", "static", "int", "if", "return", "float", "true"],
      code: `private static Bitmap scaleDown(Bitmap bitmap) {
    int largestSide = Math.max(bitmap.getWidth(), bitmap.getHeight());
    if (largestSide <= MAX_DIMENSION) {
        return bitmap;
    }
    float scale = (float) MAX_DIMENSION / largestSide;
    return Bitmap.createScaledBitmap(bitmap, Math.round(bitmap.getWidth() * scale),
            Math.round(bitmap.getHeight() * scale), true);
}`,
    },
  },
];

export type TimelineRow = {
  kind: "education" | "experience" | "milestone";
  when: string;
  title: string;
  /** Linked when there is a case study. */
  href?: string;
  state: string;
  detail: string;
};

export const timeline: TimelineRow[] = [
  { kind: "education", when: "2025–2029", title: "BS Information Technology", state: "second year", detail: "Holy Cross of Davao College" },
  { kind: "milestone", when: "Nov 2026", title: "Isfridia", href: "/work/isfridia", state: "live", detail: "Next.js, Supabase · built solo" },
  { kind: "milestone", when: "Nov 2026", title: "RentDavao", href: "/work/rentdavao", state: "in development", detail: "Java, Firebase · built solo" },
  { kind: "milestone", when: "Oct 2026", title: "This portfolio", href: "/work/portfolio", state: "live", detail: "Next.js, TypeScript" },
  { kind: "milestone", when: "May 2026", title: "DabaShare", href: "/work/dabashare", state: "live", detail: "HCI class project, rebuilt in Next.js" },
  { kind: "experience", when: "3 weeks", title: "ICT Office Intern", state: "on-the-job training", detail: "Jose Maria College" },
];

export type AboutFacts = {
  headline: string;
  summary: string[];
  facts: Array<{ label: string; value: string }>;
};

export const about: AboutFacts = {
  headline: "Building full-stack web & Android software with structure and restraint.",
  summary: [
    "I'm Andrei Sanchez, a second-year BS Information Technology student at Holy Cross of Davao College in Davao City. I build complete applications end to end—shipping Isfridia and DabaShare live on the web with Next.js and Supabase, and building RentDavao for Android in Java and Firebase.",
    "Working through authentication, relational schemas, and row-level security taught me to plan structure and access rules before styling the screens. Right now I'm finishing RentDavao's core Android flows and open to internships or client projects where I can contribute to production software.",
  ],
  facts: [
    { label: "Based in", value: "Davao City, PH (UTC+8)" },
    { label: "Degree", value: "BS Information Technology, 2nd year" },
    { label: "Focus", value: "Full-stack web & Android apps" },
  ],
};

export type StackItem = { name: string; primary?: boolean };
export type StackGroup = { label: string; note: string; items: StackItem[] };

export const stackRows: StackGroup[] = [
  {
    label: "Programming Languages",
    note: "Type-safe application logic for web and native Android.",
    items: [
      { name: "TypeScript", primary: true },
      { name: "JavaScript", primary: true },
      { name: "Java", primary: true },
      { name: "HTML" },
      { name: "CSS" },
    ],
  },
  {
    label: "Frontend",
    note: "Server-rendered React interfaces, layout systems, and styling.",
    items: [
      { name: "Next.js", primary: true },
      { name: "React", primary: true },
      { name: "Tailwind CSS" },
    ],
  },
  {
    label: "Backend & Databases",
    note: "Relational schemas, row-level security, realtime sync, and server validation.",
    items: [
      { name: "Supabase", primary: true },
      { name: "PostgreSQL", primary: true },
      { name: "Firebase", primary: true },
      { name: "Zod" },
    ],
  },
  {
    label: "Tools & Workflow",
    note: "Version control, local Android builds, automated tests, and deployments.",
    items: [
      { name: "Git" },
      { name: "GitHub" },
      { name: "VS Code" },
      { name: "Android Studio" },
      { name: "Vercel" },
      { name: "Vitest" },
    ],
  },
];

export type Certificate = { issuer: string; title: string; date: string; verify?: string };

export const certificates: Certificate[] = [
  {
    issuer: "CodeSignal",
    title: "Next.js API Routes: The First Step",
    date: "Dec 2026",
    verify: "https://codesignal.com/learn/certificates/cmx91xb5e002p07l2zcns3cgx/courses/1801",
  },
  { issuer: "Cisco Networking Academy", title: "Introduction to Modern AI", date: "Dec 2026" },
  { issuer: "Cisco · OpenEDG JS Institute", title: "JavaScript Essentials 1", date: "May 2026" },
];

export const githubUser = "IsfridLearn";
export const footerLine = "Andrei Sanchez · Built with Next.js";
