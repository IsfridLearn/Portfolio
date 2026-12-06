import type { CaseShot } from "@/types";

const dabaShot = (name: string, alt: string, caption: string): CaseShot => ({
  src: `/photos/work-daba-${name}.webp`,
  alt,
  caption,
  width: 1600,
  height: 1000,
});

// Every statement here was checked against the DabaShare source code.
export const dabashareCase = {
  title: "DabaShare",
  script: "case study",
  tagline: "Making skill-sharing between students easier.",
  intro: [
    {
      label: "What it does",
      text: "A skill-exchange site where students can browse peer-run courses, list what they can teach and want to learn, message each other and join study sessions.",
    },
    {
      label: "The problem",
      text: "Students who need help with a subject and students who can teach it have no shared place to find each other.",
    },
    {
      label: "Who it's for",
      text: "College students across Davao City who want to learn something new or teach what they already know: getting help with a subject, teaching a skill or finding people to study with. I wanted it to connect students from different universities, not just match them with tutors.",
    },
  ],
  status: {
    label: "Status:",
    text: "front-end prototype. It runs on sample data with simulated sign-in and no backend, and nothing is saved after a refresh.",
  },
  objectives: [
    "Let students exchange skills and find tutors from other schools.",
    "Offer student-run courses, both free and paid.",
    "Show each student who can teach what they want to learn.",
    "Give students one place for courses, messages and study sessions.",
  ],
  role: "A solo school project, built as my final project for a Human-Computer Interaction class. I built the screens, the styling and the JavaScript.",
  tech: ["HTML", "CSS", "JavaScript (ES modules)"],
  techNote: "It has no framework, build step or backend. It runs as static files from any web server.",
  flow: ["Sign in", "Courses", "Profile & Match", "Messages", "Webinars"],
  flowText:
    "Signing in opens Courses, and the navigation bar moves between the four main screens. The Chat button on a match jumps straight to that person's conversation.",
  structure:
    "One HTML file holds six screens: sign-in, sign-up, courses, profile, webinars and messages, plus two dialogs for posting a course and scheduling a webinar. A single active class decides which screen is showing.",
  decisions: [
    "Sign-in sits beside a short explanation of the product, so a new visitor learns what it is first.",
    "Search, price and university filters share one bar above the course grid.",
    "Profile & Match keeps what you teach, what you want to learn and your matches on one screen.",
    "Messages pairs a fixed conversation list with the open chat.",
    "Colours and greys are defined once as CSS variables.",
  ],
  shots: {
    courses: dabaShot("courses", "DabaShare's course page, with a search bar, price filters and a grid of student-run courses", "Courses: search, filters and the card grid"),
    login: dabaShot("login", "DabaShare's sign-in screen, with a product explanation beside the form", "Sign-in, beside the product explanation"),
    match: dabaShot("match", "DabaShare's profile page, listing what a student can teach and wants to learn beside suggested matches", "Profile & Match, with sample people"),
    messages: dabaShot("messages", "DabaShare's messages screen, with a conversation list beside an open chat", "Messages, with sample conversations"),
    post: dabaShot("post", "DabaShare's dialog for posting a new course", "The post-a-course dialog"),
    webinars: dabaShot("webinars", "DabaShare's webinars page, with cards for upcoming study groups and sessions", "Webinars and study groups"),
    phone: {
      src: "/photos/work-daba-phone.webp",
      alt: "DabaShare's messages screen on a phone, zoomed out because the layout is wider than the screen",
      caption: "On a phone: the two-column layout doesn't stack yet",
      width: 780,
      height: 1688,
    } satisfies CaseShot,
  },
  features: {
    works: {
      title: "Works in the browser",
      note: "Real logic that runs when you use it. Changes last until the page is refreshed.",
      items: [
        "Course search by title or level",
        "Price and university filters, combined with search",
        "Posting a new course, with required-field checks",
        "Adding and removing skill tags",
        "Sending chat messages in a conversation",
        "Opening a conversation from a match",
        "Switching screens and webinar tabs",
      ],
    },
    simulated: {
      title: "Simulated",
      note: "Present in the interface, with nothing real behind it yet.",
      items: [
        "Sign-in accepts any email and password",
        "Sign-up only shows a confirmation",
        "Enroll and Join Session only show a confirmation",
        "Scheduling a webinar only shows a confirmation",
        "Chat replies are picked from five canned lines",
        "Matches are the same four sample people for everyone",
        "Course ratings are sample numbers",
      ],
    },
  },
  implementation: [
    {
      label: "Architecture",
      text: "There are no components in the framework sense. Nine JavaScript files, about 650 lines: App.js wires up events, auth, courses, profile, messages and webinars hold the features, and data, dom and state are shared.",
    },
    {
      label: "State management",
      text: "state.js exports one appState object for the active user, the price filter and the open conversation, plus cached references to common elements.",
    },
    {
      label: "Reusable pieces",
      text: "buildCourseCard, buildMatchCard, buildWebinarCard and buildConvItem each turn a data object into HTML. dom.js holds the shared helpers for selecting elements, switching screens, toasts and closing dialogs.",
    },
    {
      label: "Data handling",
      text: "data.js holds sample arrays: 9 courses, 4 matches, 3 conversations and 6 webinars. A posted course or sent message is pushed into those arrays in memory, then the screen is rendered again.",
    },
    {
      label: "Events",
      text: "Lists use event delegation. The listener sits on the parent grid, so buttons on cards rendered later still work.",
    },
    {
      label: "Responsive behavior",
      text: "Card grids use auto-fill columns and tag rows wrap, so they reflow. There are no media queries, and fixed two-column layouts such as Profile and Messages don't stack on a phone.",
    },
  ],
  code: {
    caption: "courses.js, getFilteredCourses: search, price and university in one pass",
    source: `return courseList.filter(course => {
  const matchesQuery = !query
    || course.title.toLowerCase().includes(query)
    || course.level.toLowerCase().includes(query);

  const matchesPrice = appState.priceFilter === 'all'
    || (appState.priceFilter === 'free' && course.price === 0)
    || (appState.priceFilter === 'paid' && course.price > 0);

  const matchesUni = uniVal === 'all' || course.uni === uniVal;

  return matchesQuery && matchesPrice && matchesUni;
});`,
  },
  learnings: [
    {
      title: "Building interactions without a framework",
      challenge:
        "Keeping several screens, cards rendered from data and lots of buttons working together in plain JavaScript meant paying close attention to event listeners.",
      learned:
        "I split the features into ES modules and used event delegation for cards added after the page loads. It wasn't always tidy, but now I know what frameworks do for you.",
    },
    {
      title: "Making the interface feel like a working platform",
      challenge:
        "With no backend yet, every course, profile, match and conversation is sample data.",
      learned:
        "It showed me the gap between an interface that looks finished and a system that actually stores people's data. Some parts work in the browser; others are only a demonstration.",
    },
    {
      title: "Learning where the design falls short",
      challenge:
        "Building every screen showed me problems I hadn't planned for. Some layouts work on a desktop but not on a phone, especially Profile and Messages.",
      learned: "It reminded me that a design isn't finished just because it looks right on one screen size.",
    },
  ],
  keyLearnings: [
    "Even without a framework, an interactive web app has a lot of moving parts.",
    "I practiced organizing ES modules, keeping shared state in one place, rendering content from data, filtering it and handling user input.",
    "Most of all, I learned to think about the whole app, not one screen at a time. Courses, profiles and messages should feel like one product.",
  ],
  futureIntro: "Next, I want to take DabaShare past the prototype stage:",
  future: [
    "Implement a proper backend and database.",
    "Add real user registration and authentication.",
    "Allow students to create and manage their own profiles.",
    "Store courses, conversations, and study sessions.",
    "Develop a more meaningful student matching system.",
    "Improve the mobile layouts, especially Profile and Messages.",
    "Add proper input handling and validation throughout the application.",
  ],
  closing:
    "For now, DabaShare is a working front-end prototype, and the project where I learned how interactive web apps fit together.",
  repository: "https://github.com/IsfridLearn/DabaShare-FinalProject",
  linkNote: "No live demo is published yet.",
};
