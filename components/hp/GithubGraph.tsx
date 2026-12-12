import { githubUser } from "@/data/home";

type Day = { date: string; level: number };
type Graph = { total: number; days: Day[] };

const countFormat = new Intl.NumberFormat("en-US");
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/**
 * Reads the public contribution calendar GitHub shows on the profile, refreshed once a day.
 * Returns null when it can't be read, and renders a graceful fallback link instead of an empty void.
 */
async function getGraph(): Promise<Graph | null> {
  try {
    const res = await fetch(`https://github.com/users/${githubUser}/contributions`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
    const days = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*?data-level="(\d)"/g)]
      .map(([, date, level]) => ({ date, level: Number(level) }))
      .sort((a, b) => a.date.localeCompare(b.date));
    if (!total || days.length < 300) return null;
    return { total: Number(total[1].replace(/,/g, "")), days };
  } catch {
    return null;
  }
}

const month = (iso: string) => monthFormat.format(new Date(`${iso}T00:00:00Z`));

/** The contribution graph in white levels on black, with the real yearly count and legend. */
export async function GithubGraph() {
  const graph = await getGraph();
  if (!graph) {
    return (
      <p className="hp-gh-fallback">
        Contribution calendar unavailable right now — view full activity on{" "}
        <a className="hp-u" href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer">
          GitHub <span className="arw-ne" aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        .
      </p>
    );
  }
  // GitHub starts the grid on a Sunday; pad so each column is one week.
  const pad = new Date(`${graph.days[0].date}T00:00:00Z`).getUTCDay();
  const first = graph.days[0].date;
  const last = graph.days[graph.days.length - 1].date;
  const formattedTotal = countFormat.format(graph.total);
  return (
    <>
      <div className="hp-gh" role="img" aria-label={`GitHub contribution graph: ${formattedTotal} contributions from ${month(first)} to ${month(last)}`}>
        {Array.from({ length: pad }, (_, i) => (
          <i key={`p${i}`} className="hp-gh-pad" />
        ))}
        {graph.days.map((day) => (
          <i key={day.date} className={`l${day.level}`} />
        ))}
      </div>
      <div className="hp-gh-meta">
        <p className="hp-gh-n hp-lbl">
          <b>{formattedTotal} contributions</b> in the last year · {month(first)} to {month(last)}
        </p>
        <span className="hp-gh-leg hp-lbl" aria-hidden="true">
          <span>Less</span>
          <i className="l0" />
          <i className="l1" />
          <i className="l2" />
          <i className="l3" />
          <i className="l4" />
          <span>More</span>
        </span>
      </div>
    </>
  );
}
