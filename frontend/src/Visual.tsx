import { ProjectLinks } from "./Preview";
import { ProjectIcon } from "./Identity";
import type { Project } from "./Project";
import type { Profile } from "./Recruiter";
export function Visual({
  cards,
  profile,
  links,
  question,
  ask,
}: {
  cards: Project[];
  profile?: Profile | null;
  links: { url: string }[];
  question: string;
  ask: (q: string) => void;
}) {
  const cites = (p: Project) =>
    p.links.some((l) => links.some((r) => r.url === l.url));
  // A shared résumé citation cannot identify a specific project.
  const explicit = cards.filter((p) =>
    links.some((l) =>
      l.url.startsWith("https://github.com/Zephyrex21/" + p.id + "/"),
    ),
  );
  const general =
    /^(?:h[i]+|hello|hey|who are you|what can you do|tell me about yourself)|overview|candidate profile|who is saurabh/i.test(
      question.trim(),
    );
  const picks =
    general &&
    profile &&
    cites(profile) &&
    !cards.some((c) => question.toLowerCase().includes(c.name.toLowerCase()))
      ? cards.filter((c) => c.featured)
      : explicit;
  if (picks.length)
    return (
      <div className="insights">
        {picks.map((p) => (
          <details
            key={p.id}
            open={
              picks.length === 1 && /flow|architecture|stack/i.test(question)
            }
          >
            <summary>
              <ProjectIcon id={p.id} />
              {p.name}
            </summary>
            <ProjectLinks project={p} />
            <p>{p.skills.join(" · ")}</p>
            {!!p.flow?.length && (
              <ol>
                {p.flow.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
            <button
              onClick={() => ask("What are the trade-offs in " + p.name + "?")}
            >
              Explore trade-offs ↗
            </button>
          </details>
        ))}
      </div>
    );
  if (
    profile &&
    cites(profile) &&
    /skills|education|overview|university|studies/i.test(question)
  )
    return (
      <div className="insights">
        <details open>
          <summary>NSUT · B.Tech · 2024–2028 (expected)</summary>
          <div className="chips">
            {profile.skills.map((s) => (
              <button
                key={s}
                onClick={() => ask("Which projects use " + s + "?")}
              >
                {s}
              </button>
            ))}
          </div>
        </details>
      </div>
    );
  return null;
}
