import { useState } from "react";
import type { Project } from "./Project";
import { Bookmark, Network, NotebookText } from "lucide-react";
import { Flow } from "./Flow";

export function ComposerHints({
  cards,
  value,
  fill,
}: {
  cards: Project[];
  value: string;
  fill: (s: string) => void;
}) {
  const [skip, dismiss] = useState("");
  const query = value.trim().toLowerCase();
  if (query.length < 3 || skip === value || query.endsWith("?")) return null;
  const found = cards
    .filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        query.includes(c.name.toLowerCase()) ||
        query.endsWith(c.id) ||
        query
          .split(/\s+/)
          .some(
            (w) => w.length >= 3 && c.name.toLowerCase().split(" ").includes(w),
          ),
    )
    .slice(0, 2);
  if (!found.length) return null;
  return (
    <div className="hints6" aria-label="Suggested questions">
      {found.map((c) => (
        <button
          key={c.id}
          onClick={() => fill("How does " + c.name + " work?")}
        >
          How does {c.name} work?
        </button>
      ))}
      <button aria-label="Dismiss suggestions" onClick={() => dismiss(value)}>
        ×
      </button>
    </div>
  );
}

type Link = { label: string; url: string };
export function Footnotes({
  links,
  cards,
  profile,
  saved,
  toggle,
}: {
  links: Link[];
  cards: Project[];
  profile?: Project;
  saved: boolean;
  toggle: () => void;
}) {
  const [preview, set] = useState(false),
    [diagram, expand] = useState(false);
  const [stage, step] = useState(0);
  const matches = cards.filter((c) =>
    links.some((l) =>
      l.url.startsWith("https://github.com/Zephyrex21/" + c.id + "/"),
    ),
  );
  const card = matches[0];
  return (
    <div className="tools6">
      <div className="sixActions">
        <button aria-pressed={saved} onClick={toggle}>
          <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
          {saved ? "Bookmarked" : "Bookmark"}
        </button>
        {!!links.length && (
          <button aria-expanded={preview} onClick={() => set(!preview)}>
            <NotebookText size={14} />
            Source notes
          </button>
        )}
        {!!card?.flow?.length && (
          <button aria-expanded={diagram} onClick={() => expand(!diagram)}>
            <Network size={14} />
            Diagram
          </button>
        )}
      </div>
      {preview && (
        <div className="note6">
          {links.map((l, i) => {
            let url: URL;
            try {
              url = new URL(l.url);
              if (url.protocol !== "https:") return null;
            } catch {
              return null;
            }
            const source =
              matches.find((c) => l.url.includes("/" + c.id + "/")) ||
              [...cards, ...(profile ? [profile] : [])].find((c) =>
                c.links.some((link) => link.url === l.url),
              );
            return (
              <article key={i}>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.label} ↗
                </a>
                <small>
                  {url.hostname} {l.url.split("#")[1]}
                </small>
                <p>
                  {source?.value ||
                    "Open the original record for the full context."}
                </p>
              </article>
            );
          })}
        </div>
      )}
      {diagram && card?.flow && (
        <div className="note6">
          <strong>{card.name}</strong>
          <Flow steps={card.flow} stage={stage} setStage={step} />
          <p>
            {stage + 1} / {card.flow.length} · {card.flow[stage]}
          </p>
        </div>
      )}
    </div>
  );
}
