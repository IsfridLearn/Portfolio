import type { Project } from "@/types";


/** The project's case-study page. */
export function caseStudyHref(project: Project): string {
  return `/work/${project.id}`;
}

// Add a project here and it appears on the page, in this order: strongest first.
// Only write what is true.
// Each project also needs a case-study page in app/work/{id}.
export const projects: Project[] = [
  {
    id: "isfridia",
    title: "Isfridia",
    category: "Web app",
    label: "Live",
    blurb:
      "A manhwa reading site with accounts, bookmarks, reading progress and an admin dashboard. Its catalog comes from MangaDex and links to official chapters.",
    why: "Readers jump between sites to find manhwa and keep track of where they stopped. I wanted one place to discover titles and follow your reading, run from my own admin dashboard.",
    role: [
      "I built Isfridia on my own, front to back: the reading screens, the Supabase database and sign-in, and the admin tools.",
      "That covers accounts, bookmarks, reading progress and the comic catalog, and deploying the whole thing on Vercel.",
    ].join("\n\n"),
    choices: [
      "Public pages are cached, and personal details such as bookmarks and reading progress load separately for each reader.",
      "Supabase row-level security decides what each visitor, reader and admin can see and change.",
      "Titles from the MangaDex catalog only link to official chapters on the publisher's site; fan translations are never imported.",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
    status: "Live on Vercel.",
    cover: {
      kind: "logo",
      src: "/logos/isfridia.svg",
      alt: "The Isfridia logo, a capital I on a white rounded tile",
      width: 512,
      height: 512,
    },
    href: "https://isfridia.vercel.app",
    source: "https://github.com/IsfridLearn/Isfridia",
    pitch: {
      call: "Supabase row-level security decides what each visitor, reader and admin can see and change.",
      now: "Live on Vercel, and still being improved.",
    },
    shots: [
      {
        src: "/photos/work-isfridia-home.webp",
        label: "Home",
        alt: "Isfridia's homepage, with genre buttons and a Trending This Week row of manhwa covers",
        width: 1802,
        height: 917,
      },
      {
        src: "/photos/work-isfridia-comic.webp",
        label: "Comic",
        alt: "A comic's page on Isfridia, with the cover, genres, synopsis and Start reading button",
        width: 1790,
        height: 895,
      },
      {
        src: "/photos/work-isfridia-comics.webp",
        label: "Comics",
        alt: "Isfridia's Comics page, with filters above a grid of manhwa covers",
        width: 1843,
        height: 890,
      },
    ],
  },
  {
    id: "rentdavao",
    title: "RentDavao",
    category: "Android app",
    label: "In development",
    blurb:
      "A rental marketplace app for Davao City, where people can rent properties, vehicles, gadgets and more, or list their own things to earn from.",
    why: "Renting and lending in Davao City should be easier. RentDavao puts things to rent in one place and gives people and businesses a way to earn from what they already own.",
    role: [
      "I built RentDavao on my own: the screens, the app logic and the Firebase connection.",
      "From authentication and Realtime Database listeners to on-device image compression, I structured, wired and tested each feature across the app.",
    ].join("\n\n"),
    choices: [
      "Activities and fragments are grouped by feature: sign-in, listings, the main tabs and the profile.",
      "Firebase handles accounts and stores listings in a Realtime Database, so changes reach every phone without a refresh.",
      "Photos are shrunk on the phone and saved as text inside each listing.",
    ],
    stack: ["Java", "Android", "Firebase"],
    status:
      "Version 1.0 of an Android app, still in development. It runs on Android 8.0 and newer; there is no store release yet.",
    cover: {
      kind: "logo",
      src: "/logos/rentdavao.svg",
      alt: "The RentDavao logo, a faceted eagle",
      width: 785,
      height: 705,
      caption: "Rent anything in Davao",
    },
    source: "https://github.com/IsfridLearn/RentDavao",
    pitch: {
      call: "Firebase Realtime Database, so new and edited listings reach every phone without a refresh.",
      now: "Version 1.0, still in development. No store release yet.",
      list: { label: "Rent it in Davao", items: ["Properties", "Vehicles", "Gadgets", "Events", "Equipment", "Fashion"] },
    },
    shots: [],
  },
  {
    id: "dabashare",
    title: "DabaShare",
    category: "Web app",
    label: "Live",
    blurb:
      "A skill-exchange app for Davao City students: take each other's courses, get matched with study partners, message and join study sessions.",
    why: "Students who need help with a subject and students who can teach it have no shared place to find each other. It began as my final project for a Human-Computer Interaction class.",
    role: "Solo. I built the class prototype in plain JavaScript, then rebuilt it as a full app: the database and its access rules, sign-in, every feature and the tests.",
    status:
      "Live. Sign-up, courses, matching, messaging and study sessions work end to end. Payments for paid courses and email notifications are not built yet.",
    choices: [
      "Row-level security on the database decides who can read and change each row; blocked students can't see each other.",
      "Matching runs in the database and returns the reasons with every suggestion.",
      "Messages arrive in realtime, and the send form still works without JavaScript.",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    cover: {
      kind: "logo",
      src: "/logos/dabashare.svg",
      alt: "The DabaShare app icon",
      width: 512,
      height: 512,
    },
    href: "https://dabashare.vercel.app",
    source: "https://github.com/IsfridLearn/DabaShare",
    pitch: {
      call: "Matching runs in the database and explains every suggestion: who can teach you, who wants to learn from you, and who can swap.",
      now: "Live. Payments and email notifications are not built yet.",
    },
    shots: [
      {
        src: "/photos/work-daba-live-landing.webp",
        label: "Home",
        alt: "DabaShare's live landing page: Learn from the student next to you, with buttons to create an account or sign in",
        width: 1600,
        height: 1000,
      },
      {
        src: "/photos/work-daba-live-login.webp",
        label: "Sign in",
        alt: "DabaShare's live sign-in page, with how it works beside the email and password form",
        width: 1600,
        height: 1000,
      },
    ],
  },
  {
    id: "portfolio",
    title: "This portfolio",
    category: "Personal site",
    label: "Live",
    blurb:
      "My personal developer portfolio built in Next.js, TypeScript and plain CSS: real project screenshots, repository code snippets and case studies.",
    why: "My first version leaned on template content and didn't say clearly what I build. I wanted a fast, focused site that shows my real apps, real code and how to reach me.",
    role: "I designed and built the portfolio end to end: layout, typography, project case studies, interactive project deck and accessibility.",
    choices: [
      "Three fixed colours: black #090909, white #FFFFFF and a restrained red #E50920 accent for active states, underlines and focus rings.",
      "One centered column with a fanned project deck that flips over to show real snippets from each project's repository.",
      "Host Grotesk for reading and headings, and Martian Mono for small labels and code snippets across every route.",
      "Pure CSS motion focused on the project deck and subtle state feedback, with full prefers-reduced-motion support.",
      "All project facts and copy live in dedicated TypeScript data files, keeping updates clean and easy to verify.",
    ],
    stack: ["Next.js", "React", "TypeScript", "CSS"],
    cover: {
      kind: "screenshot",
      src: "/photos/print-dark.webp",
      alt: "Portrait of Andrei Sanchez",
      width: 896,
      height: 1187,
    },
    href: "https://andreisanchez.vercel.app",
    source: "https://github.com/IsfridLearn/Portfolio",
    pitch: {
      call: "Three colours with three jobs: black for the canvas, white for reading, and red as the restrained signal.",
      now: "Live on Vercel.",
    },
    shots: [],
  },
];
