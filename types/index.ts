/* -------------------------------------------------------------- Images */

export type Shot = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** A short name for the page shown, read out on the laptop in Selected Work ("Home"). */
  label?: string;
};

/** A portrait with its archive label. */
export type Print = Shot & {
  file: string;
  label: string;
};

/** A labelled picture that the footer index can link to. */
export type Photo = Print & {
  id: string;
};

export type CaseShot = Shot & {
  caption: string;
};

export type FrameImages = {
  frame: number;
  dither: Shot;
  photo: Shot;
};

/* ------------------------------------------------------------- Content */

export type Profile = {
  first: string;
  last: string;
  location: string;
};

/** The first screen: the headline, one line per entry, and the one sentence under it. */
export type StageContent = {
  headline: string[];
  sentence: string;
};

export type HeroContent = {
  role: [string, string];
  lede: string[];
  /** The statement under the first name, then a small technical descriptor. */
  statement: { lines: [string, string]; descriptor: string };
  body: string;
  notes: Array<{ title: string; text: string; link: string; href: string }>;
};

export type AboutContent = {
  headline: [string, string];
  paragraphs: string[];
  /**
   * Your own answers, in your own words. Only entries listed here appear.
   * Questions to start from:
   *   Which came first, the code or the camera?
   *   What is the first thing you built that actually worked?
   *   What does a shoot teach you that a classroom doesn't?
   *   What did winning your title take?
   *   What do you do when you are doing neither?
   *   What do you want to be making in five years?
   */
  interview: Array<{ question: string; answer: string }>;
};

export type Project = {
  /** Also the case-study address: /work/{id}. Each id needs a page in app/work/{id}. */
  id: string;
  title: string;
  /** What kind of project it is, such as "School project · Web app". */
  category: string;
  /** A few words on where it stands, shown as a tag on the card. */
  label: string;
  blurb: string;
  why: string;
  /** Leave out when it hasn't been written yet; the case study shows a placeholder.
   *  Separate paragraphs with a blank line. */
  role?: string;
  choices: string[];
  stack: string[];
  /** Where the project stands today, stated plainly. */
  status?: string;
  /** The picture on the project's card: a screenshot, or a logo shown on black. */
  cover: Shot & { kind: "screenshot" | "logo"; caption?: string };
  /** Live link. */
  href?: string;
  /** Code link. Leave out for private repositories. */
  source?: string;
  /** Real screenshots for Selected Work, the main one first. Leave empty to show the cover logo as a poster. */
  shots: Shot[];
  /** What Selected Work says about the project, in three short lines. Only what is true. */
  pitch: {
    /** One decision worth naming. */
    call: string;
    /** Where it stands today. */
    now: string;
    /** An optional typeset list, shown on a project without screenshots (what can be rented). */
    list?: { label: string; items: string[] };
  };
};

/** A case-study screenshot, or a marked gap where one still needs to be added. */
export type CaseShotSlot = CaseShot | { todo: string };

/**
 * A case study built from data. Optional parts that are left out show as a marked
 * placeholder on the page, so nothing has to be invented to fill a gap.
 */
export type CaseStudyContent = {
  /** The project's id in data/projects.ts. */
  id: string;
  /** One line under the title. */
  tagline?: string;
  lead: CaseShotSlot;
  intro: Array<{ label: string; text?: string; todo?: string }>;
  status: string;
  goals?: string[];
  timeline?: string;
  tech: string[];
  techNote?: string;
  direction: string[];
  shots: CaseShotSlot[];
  features: string[];
  implementation: Array<{ label: string; text: string }>;
  challenges?: Array<{ title: string; challenge: string; solution: string }>;
  /** Key learnings, one paragraph each. */
  learnings?: string[];
  /** An optional extra section, one paragraph each. */
  approach?: string[];
  futureIntro?: string;
  future?: string[];
  closing?: string;
  linkNote?: string;
};

export type SkillGroup = {
  category: string;
  note?: string;
  items: string[];
  /** How the group is laid out: a grid of tiles, wide tiles, large panels, or a compact strip. */
  layout: "tiles" | "wide" | "panels" | "compact";
  /** "familiar": known but not used in a project here, shown smaller and quieter. */
  level?: "familiar";
};

export type ExperienceContent = {
  note: string;
  /** What I bring to a project: each line is something built, with its tools and the proof. */
  lines: Array<{
    title: string;
    /** The title as the big line shows it, either side of its picture. */
    display: [string, string];
    /** The real picture set into the big line: a screenshot, a logo or a photograph. */
    chip: { src: string; fit?: "cover" | "contain"; position?: string };
    text: string;
    /** Only what the projects use. */
    tools: string[];
    proof?: { label: string; href: string };
  }>;
};

export type PageantTitle = {
  name: string;
  year: string;
  lang?: string;
};

export type Brand = {
  name: string;
  note?: string;
};

export type ContactDetails = {
  lead: string;
  email: string;
  links: Array<{ label: string; handle: string; href: string }>;
  /** The resume PDF in public/, linked from the navigation. Leave empty to hide the link. */
  resume: string;
};

/* ---------------------------------------------------------- Navigation */

export type NavSection = {
  id: string;
  label: string;
};

export type SectionHeadingText = {
  title: string;
  /** The script word set across the poster title: "the projects", and so on. */
  script: string;
};


/* ----------------------------------------------------------- Case stories */

/** A decision in a case study: what the problem was, and how it was handled. */
export type StoryDecision = { title: string; problem: string; call: string; shot?: CaseShot };

/**
 * A case study told as a story, in four chapters: the problem, the approach,
 * the decisions and the outcome. Built in data/stories.ts from the case-study files.
 */
export type CaseStory = {
  /** The project's id in data/projects.ts. */
  id: string;
  tagline: string;
  /** My part, in a few words, for the cover. */
  part: string;
  /** The cover picture. Without one, the cover is set as a type poster. */
  lead?: CaseShot;
  problem: {
    lead: string;
    notes: Array<{ label: string; text: string }>;
    goals?: string[];
    goalsLabel?: string;
  };
  approach: {
    role: string[];
    flow?: { steps: string[]; text: string; structure?: string };
    tech: string[];
    techNote?: string;
    direction: string[];
    features?: string[];
    /** Features split into what really works and what is only shown. */
    split?: Array<{ title: string; note: string; items: string[] }>;
    shots: CaseShot[];
  };
  decisions: {
    items: StoryDecision[];
    choices?: string[];
    build: Array<{ label: string; text: string }>;
    code?: { caption: string; source: string };
  };
  outcome: {
    status: string;
    timeline?: string;
    learnings: string[];
    approach?: { title: string; paragraphs: string[] };
    futureIntro?: string;
    future?: string[];
    closing?: string;
    linkNote?: string;
  };
};
