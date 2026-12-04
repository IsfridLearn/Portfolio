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
      "A web-based manhwa reading platform where people can read for free, with accounts, bookmarks and an admin dashboard for publishing comics.",
    why: "I wanted a reading site for original manhwa, run from my own dashboard, where readers don't have to pay to read.",
    role: [
      "I developed Isfridia, working across the frontend, backend integration, database structure, authentication, and administrative tools.",
      "I handled the interface and reading experience, connected the application to Supabase, and worked on the systems that manage accounts, bookmarks, reading progress, and comic content.",
      "I also worked on the deployment and the overall structure of the application using Next.js.",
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
    label: "Version 1.0",
    blurb:
      "A rental marketplace app for Davao City, where people can rent properties, vehicles, gadgets and more, or list their own things to earn from.",
    why: "Renting and lending in Davao City should be easier. RentDavao puts things to rent in one place and gives people and businesses a way to earn from what they already own.",
    role: [
      "Overall Developer · AI-Assisted Development",
      "I was responsible for developing RentDavao as an Android application, working across its interface, application logic, Firebase integration, and overall functionality.",
      "AI tools were part of my development workflow. I used AI assistance to help explore implementation approaches, draft and refine code, work through errors, and speed up parts of the development process.",
      "But building the application still required me to understand how its different parts worked together, review the generated code, make implementation decisions, and test the resulting functionality.",
      "This experience helped me see AI as more than just a tool for generating code. Used properly, it can become part of the development process, helping me work through problems and turn ideas into functioning software.",
    ].join("\n\n"),
    choices: [
      "Activities and fragments are grouped by feature: sign-in, listings, the main tabs and the profile.",
      "Firebase handles accounts and stores listings in a Realtime Database, so changes reach every phone without a refresh.",
      "Photos are shrunk on the phone and saved as text inside each listing.",
    ],
    stack: ["Java", "Android", "Firebase"],
    status:
      "Version 1.0 of an Android app. The code is in a private repository.",
    cover: {
      kind: "logo",
      src: "/logos/rentdavao.svg",
      alt: "The RentDavao logo, a faceted eagle",
      width: 785,
      height: 705,
      caption: "Rent anything in Davao",
    },
    pitch: {
      call: "Firebase Realtime Database, so new and edited listings reach every phone without a refresh.",
      now: "Version 1.0. The code is in a private repository.",
      list: { label: "Rent it in Davao", items: ["Properties", "Vehicles", "Gadgets", "Events", "Equipment", "Fashion"] },
    },
    shots: [],
  },
  {
    id: "dabashare",
    title: "DabaShare",
    category: "School project · Web app",
    label: "Front-end prototype",
    blurb:
      "A skill-exchange site where students across Davao City universities can find tutors, trade skills and join study sessions.",
    why: "Students who need help with a subject and students who can teach it have no shared place to find each other. I built this as my final project for a Human-Computer Interaction class.",
    role: "A solo school project. I built the screens, the styling and the JavaScript.",
    status:
      "A front-end prototype. Sign-in is simulated, and the courses, matches and messages are sample data. There is no backend yet.",
    choices: [
      "I split the JavaScript into ES modules by feature: auth, courses, profile, messages and webinars, with one entry file wiring up navigation and events.",
      "Shared values such as the active user and selected filters live in a single state module, so the features don't pass them around.",
      "Course cards, match cards, webinars and conversations are rendered from data arrays instead of being written by hand in the HTML.",
      "Navigation swaps views inside one page, and courses can be narrowed by search and by free or paid.",
    ],
    stack: ["HTML", "CSS", "JavaScript"],
    cover: {
      kind: "logo",
      src: "/logos/dabashare.svg",
      alt: "The DabaShare app icon",
      width: 512,
      height: 512,
    },
    source: "https://github.com/IsfridLearn/DabaShare-FinalProject",
    pitch: {
      call: "JavaScript split into ES modules by feature, with one state module for the active user and filters.",
      now: "A front-end prototype: sign-in is simulated and the data is sample data.",
    },
    shots: [
      {
        src: "/photos/work-daba-courses.webp",
        label: "Courses",
        alt: "DabaShare's course page, with a search bar, price filters and a grid of student-run courses",
        width: 1600,
        height: 1000,
      },
      {
        src: "/photos/work-daba-match.webp",
        label: "Matches",
        alt: "DabaShare's profile page, listing what a student can teach and wants to learn beside suggested matches",
        width: 1600,
        height: 1000,
      },
      {
        src: "/photos/work-daba-phone.webp",
        label: "Messages",
        alt: "DabaShare's messages screen on a phone, zoomed out because the layout is wider than the screen",
        width: 780,
        height: 1688,
      },
    ],
  },
  {
    id: "portfolio",
    title: "This portfolio",
    category: "Personal site",
    label: "Live",
    blurb:
      "My personal site: the code and the camera, introduced on one page and built in Next.js.",
    why: "My first version leaned on template content and didn't say who I am. I wanted a site that introduces me, what I do and what I'm learning.",
    role: "I set the creative direction, chose the photos, supplied the facts and reviewed every change in the browser.",
    choices: [
      "Black, off-white and one red, and the red marks the one action that matters on each screen.",
      "The first screen opens on my portrait, then hands the scroll to three small machines to play with: a robot arm, a camera rig and a drone, drawn in plain WebGL without a 3D library.",
      "Selected work is one laptop built from CSS 3D faces: it opens as you arrive, scrolls each project's real screens and swaps projects with a red wipe.",
      "Archivo for headlines, Geist for reading and Geist Mono for the small index marks.",
      "All the text lives in dedicated content files, so updating the site never means touching components.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
    cover: {
      kind: "screenshot",
      src: "/photos/work-portfolio-opening.webp",
      alt: "The opening screen of this portfolio: a robot arm in red and grey beside the headline Developer and creative technologist, with the task to stack three blocks on a red pad",
      width: 1600,
      height: 1000,
    },
    source: "https://github.com/IsfridLearn/my-app",
    pitch: {
      call: "Three colours with three jobs: black for the work, off-white for reading, and red as the one signal.",
      now: "Live on Vercel.",
    },
    shots: [
      {
        src: "/photos/work-portfolio-opening.webp",
        alt: "The opening screen of this portfolio: a robot arm in red and grey beside the headline Developer and creative technologist, with the task to stack three blocks on a red pad",
        width: 1600,
        height: 1000,
        label: "Opening",
      },
      {
        src: "/photos/work-portfolio-laptop.webp",
        alt: "Selected work: a laptop on off-white, open on Isfridia's home screen, beside the project's name, summary and facts",
        width: 1600,
        height: 1000,
        label: "Selected work",
      },
      {
        src: "/photos/work-portfolio-line.webp",
        alt: "Contact on black: Write to me, the email address on a thin signal line with a red pulse, and buttons to copy it or open a mail app",
        width: 1600,
        height: 1000,
        label: "Contact",
      },
    ],
  },
];
