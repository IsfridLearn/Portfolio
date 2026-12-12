import type { CaseStudyContent } from "@/types";

// Case studies built from data. Every statement was checked against the project's code
// or its own notes. A missing optional section (goals, challenges, learnings, future) is
// simply not shown; only a missing screenshot shows as a marked placeholder. Never fill a
// gap with anything made up.

export const portfolioCase: CaseStudyContent = {
  id: "portfolio",
  lead: { todo: "Current portfolio screenshots" },
  intro: [
    { label: "What it is", text: "My personal software developer portfolio, built in Next.js, TypeScript and plain CSS." },
    {
      label: "The idea",
      text: "My first version leaned on template content and didn't show what I actually build. I wanted a calm, fast site built around real apps, real code snippets and direct contact.",
    },
    {
      label: "Who it's for",
      text: "Clients, recruiters, and internship or job leads reviewing my web and Android software development work.",
    },
  ],
  status: "live, deployed on Vercel.",
  timeline: "Started in October 2026 and kept current as new projects ship.",
  goals: [
    "Show who I am, what stack I build with and my live apps within the first screen.",
    "Back every project claim with real screens, real repository code snippets and honest status.",
    "Keep one unified dark look — black #090909, white #FFFFFF and restrained red #E50920 — across the homepage and every case study.",
    "Work reliably on small phones, keyboard-only navigation and reduced motion.",
  ],
  tech: ["Next.js", "React", "TypeScript", "CSS"],
  techNote:
    "Built on the Next.js App Router and styled with plain CSS. Fonts (Host Grotesk and Martian Mono) load once through next/font, images use next/image, and all motion runs in lightweight CSS without external animation libraries.",
  direction: [
    "Strict monochrome palette: black #090909 ground, #111111 / #171717 layered surfaces, #F2F2F2 off-white ink and #E50920 reserved for active states, hover underlines and focus rings.",
    "Host Grotesk for headings and body copy; Martian Mono for small metadata and repository code snippets.",
    "One centered column with a fanned project deck that flips over to real code from each repository.",
    "Pure CSS motion concentrated on the project deck and state feedback, with full prefers-reduced-motion support.",
  ],
  shots: [],
  features: [
    "A focused first screen with portrait, bio, interactive app previews and direct links to email, GitHub, LinkedIn and resume",
    "A fanned project deck with keyboard, arrow-button and swipe navigation plus a 3D flip revealing real repository snippets",
    "Experience, grouped stack, verifiable certifications and a server-rendered GitHub contribution calendar",
    "Unified dark case studies covering the problem, approach, technical decisions and outcome for every project",
    "One-click email copy with accessible status announcements on both the homepage and every case study",
  ],
  implementation: [
    {
      label: "Content files",
      text: "Project facts, code snippets and case studies live in typed data files (data/home.ts, data/projects.ts, data/case-studies.ts, data/dabashare.ts) so updates stay isolated from UI components.",
    },
    {
      label: "Components",
      text: "Server components handle static content and the daily-revalidated GitHub calendar; small client islands handle interactive previews, deck navigation, email copying and the local Davao clock.",
    },
    {
      label: "Styles & motion",
      text: "Plain CSS split cleanly by concern (base, header, footer, homepage, story) with compositor-friendly transitions and native smooth scrolling.",
    },
    {
      label: "Accessibility",
      text: "Keyboard navigation across popovers, deck cards and mobile drawers, WCAG AA contrast, 44px minimum tap targets and intentional reduced-motion fallbacks.",
    },
  ],
  challenges: [
    {
      title: "Unifying the homepage and case studies",
      challenge:
        "Earlier iterations left the homepage and the /work case studies on two different typography and color systems, creating visual whiplash and loading five font families.",
      solution:
        "Consolidated both onto Host Grotesk, Martian Mono and the #090909 dark surface system with a shared header, shared footer and a direct email bar at the end of every case study.",
    },
    {
      title: "Making interactive controls clear on touch and keyboard",
      challenge:
        "Hover-only cues, focus-trapped popovers and clipped side cards on narrow phones made projects and previews harder to discover without a mouse.",
      solution:
        "Separated interactive app chips from static stack badges, added explicit prev/next and swipe deck controls, fixed focus transitions on card flips and kept all tap targets at 44px or above.",
    },
    {
      title: "Keeping every claim true",
      challenge:
        "As the site evolved from earlier experiments, stale descriptions and outdated architecture notes stayed behind in metadata and case studies.",
      solution:
        "Audited every page against the live repositories and removed obsolete descriptions so every statement matches the code.",
    },
  ],
  learnings: [
    "Consistency across every route matters as much as the hero screen — a strong homepage loses trust if case studies look like a different site.",
    "Purposeful, minimal CSS motion feels sharper and loads faster than heavy scroll libraries wired across static pages.",
    "Testing keyboard flows, 390px viewports and reduced motion early prevents subtle interaction bugs from compounding.",
  ],
  futureIntro: "What I plan for the site next:",
  future: [
    "Add RentDavao Android screenshots once the first build screens are finalized.",
    "Capture updated screenshots of the unified portfolio for this case study.",
  ],
  closing: "The site is live, and I keep it updated as my projects change.",
};

export const rentdavaoCase: CaseStudyContent = {
  id: "rentdavao",
  lead: {
    src: "/logos/rentdavao.svg",
    alt: "The RentDavao logo, a faceted eagle",
    caption: "The RentDavao logo",
    width: 785,
    height: 705,
  },
  intro: [
    {
      label: "What it does",
      text: "A rental marketplace app for Davao City. People can find and rent properties, vehicles, gadgets and other items, or list what they own and earn from rentals.",
    },
    {
      label: "The idea",
      text: "Make renting and lending easier and more accessible in Davao City, with renters and owners connected in one place.",
    },
    { label: "Who it's for", text: "Renters, and the people and businesses who own things to rent out, in the Davao community." },
  ],
  status: "version 1.0 of an Android app, still in development. It runs on Android 8.0 and newer, with no store release yet.",
  goals: [
    "Put rentals across Davao City in one convenient app.",
    "Give people and businesses a way to list what they own and earn from it.",
    "Let renters deal directly with owners.",
  ],
  tech: ["Java", "Android", "Firebase"],
  techNote:
    "Firebase Authentication with email and Google sign-in, Firebase Realtime Database and Material components. It runs on Android 8.0 and newer.",
  direction: [
    "A palette called Midnight Sage: near-black ink, a warm off-white page and a sage-green accent, with its own dark-mode version.",
    "Plus Jakarta Sans as the app's typeface.",
    "A faceted eagle as the logo, with a version for dark screens such as the splash screen.",
    "Three onboarding pages: rent instead of buying, let idle things earn, and deal directly with the owner.",
    "Pulsing skeleton cards while listings load.",
  ],
  shots: [
    { todo: "Home, with the featured carousel and category chips" },
    { todo: "A listing's details page" },
    { todo: "The form for posting a listing" },
    { todo: "Profile or My Listings" },
  ],
  features: [
    "Sign up and log in with email and password, or with a Google account",
    "Home: the newest rentals in a featured carousel and the rest in a grid, updating as listings change",
    "Browse: search by words and filter by category: Properties, Vehicles, Gadgets, Events, Equipment and Fashion",
    "Post a listing with a photo, price, rental period, location and contact number, and edit it later",
    "My Listings: only your own listings, with edit and delete",
    "Listing details: owners get an Edit button, and everyone else can call the owner if a number was given",
    "Favorites: heart a listing to save it on your phone",
    "Profile: change your name and phone number",
    "Light and dark mode",
  ],
  implementation: [
    {
      label: "Structure",
      text: "Activities and fragments grouped by feature, in auth, listing, main and profile packages, with shared helpers in util.",
    },
    {
      label: "Accounts and privacy",
      text: "Private details are saved under users/{uid}. Only the name and photo go under publicProfiles/{uid}, so other users never see an email or phone number.",
    },
    {
      label: "Live data",
      text: "Home and My Listings listen to the Realtime Database, so new and edited listings appear without a refresh.",
    },
    {
      label: "Photos",
      text: "Photos are turned upright, shrunk on the phone and saved as text inside each listing in the Realtime Database.",
    },
    {
      label: "Search",
      text: "Realtime Database can't search inside text, so Browse matches the words against the listings on the phone.",
    },
    {
      label: "Favorites",
      text: "Saved on the phone for each user, not in Firebase.",
    },
  ],
  challenges: [
    {
      title: "Keeping private account data separate from listings",
      challenge:
        "Every listing needs an owner, and renters need a way to see who posted it without exposing private account credentials or contact details.",
      solution:
        "Split user records in Firebase between private users/{uid} nodes and minimal publicProfiles/{uid} entries so private data stays out of public reads.",
    },
    {
      title: "Getting the parts to work together",
      challenge:
        "Sign-in, the database, listings and profiles all depend on each other. A listing needs an owner, and an owner needs an account.",
      solution:
        "Working through those connections is how I really learned Firebase, and how an app that stores real people's details has to be put together.",
    },
  ],
  learnings: [
    "Code that compiles isn't code that works — every screen and listener has to be tested end to end on real Android flows.",
    "I learned how an Android app is structured by feature package, how Firebase sign-in and the Realtime Database work, and why emails and phone numbers have to stay out of public data.",
    "Handling image resizing on-device keeps Realtime Database entries compact and fast on mobile connections.",
  ],
};

export const isfridiaCase: CaseStudyContent = {
  id: "isfridia",
  tagline: "A reading space built around the love of manhwa.",
  lead: {
    src: "/logos/isfridia.svg",
    alt: "The Isfridia logo, a capital I on a white rounded tile",
    caption: "The Isfridia logo",
    width: 512,
    height: 512,
  },
  intro: [
    {
      label: "What it is",
      text: "A manhwa reading site: browse a catalog, bookmark titles, keep a reading history and pick up where you left off.",
    },
    {
      label: "The idea",
      text: "A dark, focused reading site, with its comics published and managed from its own admin dashboard.",
    },
    {
      label: "Who it's for",
      text: "People who read manhwa and want one simple place to find titles, follow updates and pick up where they left off, without having to learn how the site works. Admins get their own dashboard for comics, chapters and releases.",
    },
  ],
  status: "live at isfridia.vercel.app, deployed on Vercel.",
  goals: [
    "Let anyone browse the catalog without an account.",
    "Give readers accounts with bookmarks, favorites, reading history and saved progress.",
    "Run the whole catalog, from comics and chapters to covers and users, from an admin dashboard.",
    "Only show content the site is allowed to show.",
  ],
  tech: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
  techNote:
    "Next.js App Router with React, Supabase for the database, sign-in and image storage, and Zod for checking input. Built to deploy on Vercel.",
  direction: [
    "Dark only: near-black blue-grey backgrounds with one accent, a glacier blue, a nod to the name, since “is” means ice.",
    "Bricolage Grotesque for headings and Inter for reading.",
    "Covers in a 2:3 frame, and cards that lift slightly on hover, with reduced motion respected.",
    "A reader with three widths, space reserved for every page image so nothing jumps, and controls at the bottom on phones.",
  ],
  shots: [
    {
      src: "/photos/work-isfridia-home.webp",
      alt: "Isfridia's homepage, with genre buttons and a Trending This Week row of five manhwa covers ranked by followers",
      caption: "Home: browse by genre, and Trending This Week",
      width: 1802,
      height: 917,
    },
    {
      src: "/photos/work-isfridia-comic.webp",
      alt: "A comic's page on Isfridia, with the cover, genres, status, release year, latest chapter, synopsis and Start reading button",
      caption: "A comic's page, with Start reading and the bookmark button",
      width: 1790,
      height: 895,
    },
    {
      src: "/photos/work-isfridia-comics.webp",
      alt: "Isfridia's Comics page, with filters for title or author, genre, status, type and sort order above a grid of manhwa covers",
      caption: "Comics: the whole library, filtered by genre, status or type",
      width: 1843,
      height: 890,
    },
    {
      src: "/photos/work-isfridia-genres.webp",
      alt: "Isfridia's Genres page, a grid of genre tiles from Action to Wuxia, each showing how many series it has",
      caption: "Genres, each with its number of series",
      width: 1799,
      height: 889,
    },
  ],
  features: [
    "Browse by genre, latest updates, popular and recently added, with search and filters",
    "A reader with saved progress for signed-in readers and view counting after five seconds of reading",
    "Accounts with sign-up, login, password reset, bookmarks, favorites and reading history",
    "Account page with profile editing and a download of your own data",
    "Admin dashboard for comics, chapters, page and cover uploads, genres, users and a trash bin",
    "Scheduled chapters that stay hidden until their release time",
    "A MangaDex catalog that lists titles and links only to official chapters on the publisher's site",
    "Trending This Week, ranked from each title's weekly follower growth on MangaDex",
  ],
  implementation: [
    {
      label: "Caching",
      text: "Public pages are cached, and anything personal, such as bookmark state or continue reading, loads separately for each reader.",
    },
    {
      label: "Security",
      text: "Supabase row-level security rules decide what visitors, readers and admins can read and change, and a test script checks those rules against the Supabase database.",
    },
    {
      label: "Content sources",
      text: "Titles, covers and descriptions come from MangaDex's public API, with MangaDex credited on the site. Chapters hosted on MangaDex are fan translations, so they are never imported; only official chapters appear, as links to the publisher. The built-in reader is for comics uploaded through the admin dashboard. Isfridia doesn't claim rights to any catalog title or cover.",
    },
    {
      label: "Images",
      text: "Covers are converted on the server with sharp and stored in Supabase Storage, with page sizes saved so the reader never shifts.",
    },
    {
      label: "Testing",
      text: "Scripts check sign-in, the access rules, the admin tools, the reader and the library against a running copy of the site, alongside unit tests for the cover and chapter helpers.",
    },
  ],
  challenges: [
    {
      title: "Keeping reader data separate from public content",
      challenge:
        "Comic pages are public, but bookmarks, reading history and reading progress belong to one reader. Getting that split right mattered more than any single screen.",
      solution:
        "Supabase row-level security decides what visitors, readers and admins can see and change. Signing in only proves who you are; the rules decide what you're allowed to do.",
    },
    {
      title: "Building a reader that feels comfortable to use",
      challenge:
        "Showing comic pages is easy. Making them comfortable to read for an hour is harder. I added three reader widths, saved each page's size so nothing jumps while images load, and moved the controls to the bottom on phones.",
      solution:
        "Small choices like these decide whether a reading site feels good or annoying, because people stay on it for a long time.",
    },
    {
      title: "Managing content and scheduled releases",
      challenge:
        "Running a comic site is more than uploading a cover. There are chapters, pages, genres, users and release dates to manage.",
      solution:
        "I built admin tools for all of it, including chapters that stay hidden until their release time. The admin side turned out to be as much work as the part readers see.",
    },
    {
      title: "Handling external content responsibly",
      challenge:
        "The MangaDex catalog helps readers find titles, but many chapters hosted there are fan translations.",
      solution:
        "So Isfridia never imports them. It only links to official chapters on the publisher's site, and its own reader is used only for comics published through Isfridia. Deciding what not to show was part of the job.",
    },
  ],
  learnings: [
    "Isfridia was the first time I built a whole application rather than a set of pages.",
    "I worked with Next.js, TypeScript, Supabase sign-in, database permissions, storage, image processing and deployment.",
    "Features are more connected than they look. One bookmark touches sign-in, the database, per-reader state and the screen that shows it.",
    "I learned to plan security and data structure at the start, not bolt them on at the end.",
  ],
  futureIntro:
    "What I want to work on next:",
  future: [
    "Improving the overall reading experience, especially on mobile.",
    "Refining the discovery and trending sections.",
    "Making the admin workflow easier to manage.",
    "Continuing to improve loading performance and image handling.",
    "Strengthening testing around authentication, permissions, and reading features.",
    "Improving the experience for readers who return to the platform regularly.",
  ],
  closing:
    "Isfridia is live, but I don't consider it finished. I'm still improving it.",
};
