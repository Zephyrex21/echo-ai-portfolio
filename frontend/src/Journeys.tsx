import { useState } from "react";
import { Artwork } from "./Artwork";
import { rank } from "./Focus";
import type { Project } from "./Project";
import "./journeys.css";

const paths = {
  "AI engineering":
    "Which evidence would reveal a confident but incorrect result?",
  "Data science":
    "What assumptions could change the result on a different dataset?",
  "Full stack": "What happens if a request fails halfway through?",
};
type Path = keyof typeof paths;
export function Journeys({
  cards,
  apply,
}: {
  cards: Project[];
  apply: (track: string, ids: string[]) => void;
}) {
  const [track, set] = useState<Path>("AI engineering"),
    [i, step] = useState(0);
  const picks = rank(cards, track).slice(0, 3),
    c = picks[i];
  if (!c) return null;
  return (
    <details className="journeys labPanel">
      <summary>Guided recruiter review · Three projects by role</summary>
      <div className="chips">
        {(Object.keys(paths) as Path[]).map((t) => (
          <button
            key={t}
            aria-pressed={track === t}
            onClick={() => {
              set(t);
              step(0);
            }}
          >
            {t} review
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div key={track + i} className="journeyScene">
          <Artwork id={c.id} />
          <div>
            <small>
              0{i + 1} / 0{picks.length} · {track}
            </small>
            <h3>{c.name}</h3>
            <p>{c.value}</p>
            <strong>
              {
                [
                  "Follow the design",
                  "Check the boundary",
                  "Ask in the interview",
                ][i]
              }
            </strong>
            <p>
              {
                [
                  c.flow?.join(" → ") || c.analysis || c.skills.join(" · "),
                  c.limitation ||
                    "Request a reproducible test before inferring production performance.",
                  paths[track],
                ][i]
              }
            </p>
            {c.links[0] && (
              <a href={c.links[0].url} target="_blank" rel="noreferrer">
                Inspect {c.name} ↗
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="chips">
        <button disabled={!i} onClick={() => step(i - 1)}>
          Back one project
        </button>
        {i + 1 < picks.length ? (
          <button className="primary" onClick={() => step(i + 1)}>
            Next project in review
          </button>
        ) : (
          <button
            className="primary"
            onClick={(e) => {
              apply(
                track,
                picks.map((p) => p.id),
              );
              const panel = e.currentTarget.closest("details");
              if (panel) {
                panel.open = false;
                panel.querySelector("summary")?.focus();
              }
            }}
          >
            Replace brief selection with these projects
          </button>
        )}
      </div>
    </details>
  );
}
