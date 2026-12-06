import type { CaseShot, CaseStudyContent } from "@/types";

// Case studies built from data. Every statement was checked against the project's code
// or its own notes. A missing optional section (goals, challenges, learnings, future) is
// simply not shown; only a missing screenshot shows as a marked placeholder. Never fill a
// gap with anything made up.

const portfolioShot = (name: string, alt: string, caption: string): CaseShot => ({
  src: `/photos/work-portfolio${name}.webp`,
  alt,
  caption,
  width: 1600,
  height: 1000,
});

export const portfolioCase: CaseStudyContent = {
  id: "portfolio",
  lead: portfolioShot(
    "-opening",
    "The opening screen of this portfolio: a robot arm in red and grey beside the headline Software developer in Davao City, with the task to stack three blocks on a red pad",
    "The first screen: the robot arm, the first of three machines to play with",
  ),
  intro: [
    { label: "What it is", text: "My personal site: one person and two sides, the code and the camera, introduced on one page." },
    {
      label: "The idea",
      text: "My first version leaned on template content and didn't say who I am. I wanted a site that introduces me, what I do and what I'm learning.",
    },
    {
      label: "Who it's for",
      text: "People hiring a developer, and brands, agencies and event organisers looking for a model.",
    },
  ],
  status: "live, deployed on Vercel.",
  timeline: "Started in October 2026, with the first commit on 3 October, and still being updated.",
  goals: [
    "Say who I am and what I build within the first screen.",
    "Show every project with its real screens, its stack and an honest status.",
    "Keep one look, black, off-white and red, across the whole site.",
    "Work on a small phone and with reduced motion, not only on a laptop.",
  ],
  tech: ["Next.js", "React", "TypeScript", "CSS", "GSAP", "Lenis", "WebGL"],
  techNote:
    "Built on the Next.js App Router and styled with plain CSS. Fonts load through next/font, and the portrait and case-study images through next/image. The machines on the first screen are drawn in plain WebGL, without a 3D library. GSAP drives the scroll transitions and Lenis smooths the scrolling.",
  direction: [
    "Black, off-white and one red, and the red marks the one action that matters on each screen.",
    "Archivo for headlines, Geist for reading and Geist Mono for the small facts and numbers.",
    "Each section sets its own ground, black or off-white, and the header changes with it.",
    "Motion has a job: titles rise once, the laptop opens as you arrive, and everything holds still under reduced motion.",
  ],
  shots: [
    portfolioShot(
      "-laptop",
      "Selected work: a laptop on off-white, open on Isfridia's home screen, beside the project's name, summary and facts",
      "Selected work: one laptop carries every project",
    ),
    portfolioShot(
      "-line",
      "Contact on black: Write to me, the email address on a thin signal line with a red pulse, and buttons to copy it or open a mail app",
      "Contact: the address on a live line that pulses when it is copied",
    ),
  ],
  features: [
    "A first screen that opens on my portrait, then three machines to play with: stack blocks with a robot arm, take sharp frames with a camera rig and fly a drone through gates",
    "Selected work on one laptop built in CSS 3D: it opens as you arrive, scrolls each project's real screens and swaps projects with a red wipe, and a phone stands up beside it for the Android app",
    "What I bring: each thing I build, with its tools and a link to the proof",
    "A contact section where the address sits on a live signal line, beside my portrait",
    "A case study for every project, told as the problem, the approach, the decisions and the outcome",
    "Smooth scrolling with Lenis, with every animation off under reduced motion",
  ],
  implementation: [
    {
      label: "Content files",
      text: "Almost all text lives in data files such as profile.ts and projects.ts, so updating the content rarely means touching components. A few interface labels, such as the machines' tasks, are still written in the components.",
    },
    {
      label: "Components",
      text: "The homepage is built from section components, the first screen, the work, about and contact, inside a shared shell with the header and footer.",
    },
    {
      label: "Styles",
      text: "Plain CSS split by part in the styles folder, with shared colors, fonts and spacing set once.",
    },
    {
      label: "The machines",
      text: "The arm, the camera rig and the drone come from a small WebGL engine written for the site. The pointer becomes a ray into the scene, so each machine works at the cursor itself. Where a device has no WebGL, or drops it, the portrait shows instead.",
    },
    {
      label: "The laptop",
      text: "The laptop is HTML and CSS, not a 3D model: each face is an element turned into place, and its screen shows the projects' real screenshots.",
    },
  ],
  challenges: [
    {
      title: "Finding the right first screen",
      challenge:
        "The first version opened on a 3D playing card. It looked striking, but it didn't fit the look I wanted or say anything about me.",
      solution:
        "It was replaced with my portrait and three small machines to play with. A first screen should say who you are, not just look impressive.",
    },
    {
      title: "A stack section that looked messy",
      challenge: "The first skills section was a grid of columns and boxes, and it was hard to look at.",
      solution:
        "It was redesigned as a few big lines of type, one per group. Fewer, larger elements read better than many small boxes.",
    },
    {
      title: "Small phones broke the layout",
      challenge: "On 360-pixel phones, long words crowded the edges and a case-study title was cut off.",
      solution:
        "Type was sized to fit the screen and the longest word, and every page is now checked down to 360 pixels. Testing on the smallest phone matters, not just on a laptop.",
    },
    {
      title: "Keeping every claim true",
      challenge:
        "An audit found text that no longer matched the code: DabaShare was still called a prototype after it went live, and Tailwind CSS was listed although the styles are plain CSS.",
      solution:
        "Every claim on the site was checked against the real repositories and corrected. A portfolio only convinces if every claim can be checked.",
    },
  ],
  learnings: [
    "Directing a site is its own skill: deciding what it should say, choosing what to cut and judging every change in the browser.",
    "Working with AI assistance, the code came quickly. The hard part was knowing what I wanted and noticing when something was wrong.",
    "Accessibility and small screens have to be checked from the start; fixing them at the end takes longer.",
  ],
  futureIntro: "What I plan for the site next:",
  future: [
    "Easier-to-read controls on the first screen and larger tap targets on phones.",
    "Faster loading, by loading the project screenshots only when they're needed.",
    "Screenshots from inside DabaShare and RentDavao.",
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
      title: "Building with AI in the loop",
      challenge:
        "AI tools changed how I worked. Instead of starting every problem from zero, I could ask for a few approaches, get unfamiliar code explained and work through errors faster.",
      solution:
        "But code that compiles isn't code that works. Every piece still had to be read, tested in the app and often fixed before it stayed.",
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
    "I got comfortable building with AI tools without handing over responsibility for the code.",
    "I treat generated code as a draft: something to read, test and fix, not something to paste in and trust.",
    "I learned how an Android app is structured, how Firebase sign-in and the Realtime Database work, and why emails and phone numbers have to stay out of public data.",
  ],
  approach: [
    "AI was part of how I built RentDavao, but the goal was always an app that works.",
    "I use it to try ideas and fix problems faster. The decisions, and the bugs, are still mine.",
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
