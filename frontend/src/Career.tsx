import { useState } from "react";
import type { Project } from "./Project";
const events = [
  [
    "2024",
    "Education",
    "Started B.Tech",
    "Computer Science and Data Science at Netaji Subhas University of Technology, Delhi.",
    "",
  ],
  [
    "2026",
    "Portfolio",
    "Applied AI",
    "Inspect the December portfolio snapshot. Compare the browser analyst with the hybrid retrieval assistant.",
    "ai-data-analyst-agent",
  ],
  [
    "2026",
    "Portfolio",
    "Data science",
    "Look at model explanations in HeatWatch and patient-level evaluation in PulseLab.",
    "urban-heat-mitigation",
  ],
  [
    "2026",
    "Portfolio",
    "Software systems",
    "Trace a private file transfer in Cryptex or step through a routing simulation.",
    "cryptex-file-sharing",
  ],
  [
    "2028",
    "Education",
    "Expected graduation",
    "The degree is in progress. Graduation in 2028 is expected.",
    "",
  ],
];
export function Career({ cards }: { cards: Project[] }) {
  const [filter, pick] = useState("All milestones"),
    [index, jump] = useState(0);
  const e = events[index];
  const project = cards.find((c) => c.id === e[4]);
  return (
    <div className="career">
      <small>Academic & project timeline</small>
      <h3>Saurabh’s journey</h3>
      <div className="chips">
        {["All milestones", "Education", "Portfolio"].map((f) => (
          <button
            key={f}
            aria-pressed={f === filter}
            onClick={() => {
              pick(f);
              jump(f === "Portfolio" ? 1 : 0);
            }}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="stations">
        {events.map(([year, group, title], i) =>
          filter === "All milestones" || filter === group ? (
            <button
              key={title}
              aria-pressed={i === index}
              onClick={() => jump(i)}
            >
              <small>{year}</small>
              {title}
            </button>
          ) : null,
        )}
      </div>
      <article className="sourceRow" aria-live="polite">
        <strong>
          {e[0]} · {e[2]}
        </strong>
        <p>{e[3]}</p>
        {project && (
          <a href={project.links[0].url} target="_blank" rel="noreferrer">
            {project.name} ↗
          </a>
        )}
      </article>
      <small>
        Portfolio dates reflect the evidence review. They do not establish
        project start dates or employment.
      </small>
    </div>
  );
}
