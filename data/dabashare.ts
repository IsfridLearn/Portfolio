import type { CaseShot } from "@/types";

const shot = (src: string, alt: string, caption: string): CaseShot => ({ src, alt, caption, width: 1600, height: 1000 });
const proto = (name: string, alt: string, caption: string) => shot(`/photos/work-daba-${name}.webp`, alt, caption);

// Checked against the DabaShare repository (github.com/IsfridLearn/DabaShare):
// its code, migrations, tests and docs/FEATURES.md, and the live site's public pages.
// The original class prototype is kept in the repo's prototype/ folder.
export const dabashareCase = {
  title: "DabaShare",
  script: "case study",
  tagline: "From a class prototype to a working app for students.",
  intro: [
    {
      label: "What it does",
      text: "A skill-exchange app for college students in Davao City. Students list what they can teach and want to learn, take each other's courses, get matched with study partners, message each other and join study sessions.",
    },
    {
      label: "The problem",
      text: "Students who need help with a subject and students who can teach it have no shared place to find each other, especially across different universities.",
    },
    {
      label: "Who it's for",
      text: "College students across Davao City who want help with a subject, want to teach a skill, or want people to study with.",
    },
  ],
  status: {
    label: "Status:",
    text: "live at dabashare.vercel.app. Sign-up, profiles, courses, matching, messaging, study sessions, notifications and the home feed work end to end. Collecting payment for paid courses, email notifications and a moderator screen are not built yet.",
  },
  objectives: [
    "Let students find tutors and study partners from any school in the city.",
    "Offer student-run courses, free or by request.",
    "Explain every match, so students know why someone was suggested.",
    "Keep each student's data, messages and blocks private.",
  ],
  role: "Solo. It started in May 2026 as my final project for a Human-Computer Interaction class, built in plain HTML, CSS and JavaScript. In November I rebuilt it as a full app with Next.js, TypeScript and Supabase, using AI-assisted tools, and kept the original prototype in the repository.",
  tech: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "Zod", "Vitest"],
  techNote:
    "Next.js App Router on Vercel. Supabase provides the Postgres database, sign-in, file storage and realtime updates, with row-level security on the tables. Zod checks every form on the server.",
  flow: ["Sign up", "Profile", "Courses", "Matches", "Messages", "Sessions"],
  flowText:
    "New students confirm their email, then fill in what they can teach and want to learn. From there they can take a course, message a match or join a session, and the Home feed shows what classmates are sharing.",
  structure:
    "Each area (courses, matching, messages, sessions, notifications, the feed) has its own routes in the app and its own module in src/lib. The database schema is built from 19 migrations, each with its own access rules.",
  decisions: [
    "Course search, filters and pages live in the URL, so a filtered list can be shared or bookmarked.",
    "Free courses enroll instantly; paid courses send a request the tutor accepts or declines.",
    "Every match card says why the two of you were matched.",
    "A meeting link is only shown to the host and accepted participants, and only while the session is upcoming or live.",
    "The message form still works without JavaScript.",
  ],
  shots: {
    landing: shot(
      "/photos/work-daba-live-landing.webp",
      "DabaShare's live landing page: Learn from the student next to you, with buttons to create an account or sign in and a row of Davao City universities",
      "The live landing page",
    ),
    login: shot(
      "/photos/work-daba-live-login.webp",
      "DabaShare's live sign-in page, with how it works on the left and the email and password form on the right",
      "Sign-in on the live app",
    ),
    courses: proto("courses", "The original DabaShare prototype's course page, with a search bar, price filters and a grid of sample courses", "The May 2026 prototype: courses from sample data"),
  },
  features: {
    works: {
      title: "Works on the live app",
      note: "Tested end to end on a production build.",
      items: [
        "Sign-up with email confirmation, login, password change and account deletion",
        "Profiles with teach and learn skills, interests and a public page",
        "Courses: create, edit, publish or archive; search and filter by university, price, category and level",
        "Free enrollment, paid-course requests and a tutor's request queue",
        "Ranked matches with the reasons shown, and a Message button on every card",
        "One-to-one messaging with realtime delivery and unread counts",
        "Study sessions and webinars with capacity, approval and invitations",
        "Notifications, a home feed with posts, follows and likes, and report and block",
      ],
    },
    simulated: {
      title: "Not built yet",
      note: "Planned, with nothing behind it today.",
      items: [
        "Collecting payment for paid courses",
        "Email or push notifications",
        "A moderator screen for reports (admins use the Supabase dashboard)",
        "Editing posts, comments and images in posts",
      ],
    },
  },
  implementation: [
    {
      label: "Architecture",
      text: "Next.js App Router with server components and server actions. Each feature keeps its queries, actions and validation together in src/lib.",
    },
    {
      label: "Data and access",
      text: "Postgres on Supabase, built from 19 migrations. Row-level security decides who can read and change each row, and blocked students can't see each other.",
    },
    {
      label: "Realtime",
      text: "Chats and the inbox subscribe to Supabase Realtime, so new messages arrive without a refresh.",
    },
    {
      label: "Validation and limits",
      text: "Zod checks form input on the server. Messages are limited to 20 a minute and reports to 20 a day.",
    },
    {
      label: "Testing",
      text: "Unit tests with Vitest, an SQL smoke test for the access rules and an end-to-end script that runs against a production build.",
    },
  ],
  code: {
    caption: "student_matching.sql: how suggest_matches() scores a match",
    source: `-- Score:
--   3 per skill they teach that you want to learn
--   3 per skill they want to learn that you teach
--   2 bonus when both directions match (a real skill swap)
--   1 per shared learning interest
--   1 per category of their published courses that you're interested in
--   1 for the same university
-- A suggestion needs at least one skill, interest or course-category overlap;
-- the same university alone is not a match.`,
  },
  learnings: [
    {
      title: "Turning a prototype into a real app",
      challenge:
        "The first DabaShare only looked like it worked. Sign-in accepted any password, matches were the same four sample people for everyone, and chat replies were picked from five canned lines.",
      learned:
        "Rebuilding it meant designing a real database, real accounts and rules for who can see what. The screens were the easy part.",
    },
    {
      title: "Matches that explain themselves",
      challenge: "A list of suggested people isn't useful if students can't tell why someone was suggested.",
      learned:
        "Matching runs in the database and scores teach and learn overlaps, skill swaps, shared interests and university, then returns the reasons with each match.",
    },
    {
      title: "Keeping students safe",
      challenge: "An app where strangers message each other needs more than a login.",
      learned:
        "Students can report and block each other, blocks hide them both ways, and rate limits stop spam. Meeting links stay hidden from anyone not accepted.",
    },
  ],
  keyLearnings: [
    "Building the same idea twice showed me the difference between an interface that looks finished and an app that actually stores people's data.",
    "I learned to design the database and its access rules first, then build the screens on top.",
    "Testing against a production build caught problems that never showed up in development.",
  ],
  futureIntro: "What I want to work on next:",
  future: [
    "Collect payment for paid courses, once the legal and age questions are answered.",
    "Email notifications.",
    "A moderator screen for reports.",
    "Editing posts, and comments on posts.",
  ],
  closing: "DabaShare is live and still growing. The class prototype it started from is still in the repository.",
  repository: "https://github.com/IsfridLearn/DabaShare",
  linkNote: "",
};
