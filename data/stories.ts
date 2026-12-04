import { isfridiaCase, portfolioCase, rentdavaoCase } from "@/data/case-studies";
import { dabashareCase } from "@/data/dabashare";
import { projects } from "@/data/projects";
import type { CaseShot, CaseShotSlot, CaseStory, CaseStudyContent } from "@/types";

// Every case study, told in the same four chapters. The words all come from the
// case-study files; this only puts them in story order.

const project = (id: string) => {
  const found = projects.find((entry) => entry.id === id);
  if (!found) throw new Error(`No project with the id "${id}" in data/projects.ts`);
  return found;
};
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const realShots = (slots: CaseShotSlot[]) => slots.filter((slot): slot is CaseShot => !("todo" in slot));
// Role paragraphs, without a bare label line such as "Overall Developer · AI-Assisted Development".
const paragraphs = (text = "") => text.split("\n\n").filter((part) => /[.!?]$/.test(part.trim()));
const notes = (content: CaseStudyContent) =>
  content.intro.slice(1).flatMap((fact) => (fact.text ? [{ label: fact.label, text: fact.text }] : []));

function fromContent(content: CaseStudyContent, extra: Pick<CaseStory, "tagline" | "part"> & { lead?: CaseShot; approachShots: CaseShot[]; decisionShots?: Record<number, CaseShot> }): CaseStory {
  const owner = project(content.id);
  return {
    id: content.id,
    tagline: extra.tagline,
    part: extra.part,
    lead: extra.lead,
    problem: { lead: content.intro[0]?.text ?? owner.blurb, notes: notes(content), goals: content.goals, goalsLabel: "Goals" },
    approach: {
      role: paragraphs(owner.role),
      tech: content.tech,
      techNote: content.techNote,
      direction: content.direction,
      features: content.features,
      shots: extra.approachShots,
    },
    decisions: {
      items: (content.challenges ?? []).map((item, i) => ({ title: item.title, problem: item.challenge, call: item.solution, shot: extra.decisionShots?.[i] })),
      choices: content.challenges ? undefined : owner.choices,
      build: content.implementation,
    },
    outcome: {
      status: sentence(content.status),
      timeline: content.timeline,
      learnings: content.learnings ?? [],
      approach: content.approach ? { title: "Development approach", paragraphs: content.approach } : undefined,
      futureIntro: content.futureIntro,
      future: content.future,
      closing: content.closing,
      linkNote: content.linkNote,
    },
  };
}

const [isfHome, isfComic, isfComics, isfGenres] = realShots(isfridiaCase.shots);

const isfridia = fromContent(isfridiaCase, {
  tagline: isfridiaCase.tagline ?? "",
  part: "Frontend, database, sign-in and the admin tools",
  lead: isfHome,
  approachShots: [isfComics, isfGenres].filter(Boolean),
  decisionShots: { 0: isfComic },
});

const rentdavao = fromContent(rentdavaoCase, {
  tagline: project("rentdavao").cover.caption ?? project("rentdavao").blurb,
  part: "The interface, the app logic and Firebase",
  approachShots: realShots(rentdavaoCase.shots),
});

const portfolio = fromContent(portfolioCase, {
  tagline: "One person, two sides: the code and the camera.",
  part: "Creative direction, the photographs, the facts and the review",
  lead: "todo" in portfolioCase.lead ? undefined : portfolioCase.lead,
  approachShots: realShots(portfolioCase.shots),
});

const d = dabashareCase;
const dabashare: CaseStory = {
  id: "dabashare",
  tagline: d.tagline,
  part: "Solo: the screens, the styling and the JavaScript",
  lead: d.shots.courses,
  problem: { lead: d.intro[0].text, notes: d.intro.slice(1), goals: d.objectives, goalsLabel: "Objectives" },
  approach: {
    role: [d.role],
    flow: { steps: d.flow, text: d.flowText, structure: d.structure },
    tech: d.tech,
    techNote: d.techNote,
    direction: d.decisions,
    split: [d.features.works, d.features.simulated],
    shots: [d.shots.login, d.shots.match, d.shots.messages, d.shots.post, d.shots.webinars],
  },
  decisions: {
    items: d.learnings.map((item, i) => ({ title: item.title, problem: item.challenge, call: item.learned, shot: i === 2 ? d.shots.phone : undefined })),
    build: d.implementation,
    code: d.code,
  },
  outcome: {
    status: sentence(d.status.text),
    learnings: d.keyLearnings,
    futureIntro: d.futureIntro,
    future: d.future,
    closing: d.closing,
    linkNote: d.linkNote,
  },
};

export const stories: Record<string, CaseStory> = { isfridia, rentdavao, dabashare, portfolio };
