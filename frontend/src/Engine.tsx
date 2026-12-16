import { Choice } from "./Choice";
import { useState } from "react";
import { Bench } from "./Bench";
import type { Project } from "./Project";
const steps = [
  [
    "Question",
    "The browser sends your question and up to eight previous messages to the API. It can include your selected project when you ask a follow-up.",
  ],
  [
    "Retrieval",
    "The service checks project names and interview topics. It can rank portfolio records by concept and keyword overlap.",
  ],
  [
    "Evidence",
    "The candidate profile and project records carry source links, skills and limitations. Unsupported details should be checked with Saurabh.",
  ],
  [
    "Answer",
    "An optional external model can draft an answer. The server checks record IDs, numbers and other constraints. It can fall back to curated passages if generation fails.",
  ],
  [
    "Citations",
    "The API attaches source links from its registry. Open Source notes in chat to compare an answer with the documented work. A citation alone cannot prove every claim.",
  ],
];
export default function Engine({
  cards,
  request,
}: {
  cards: Project[];
  request: (path: string) => Promise<Response>;
}) {
  const [at, set] = useState(0),
    [example, pick] = useState(cards[0]?.id);
  const project = cards.find((c) => c.id === example) || cards[0];
  return (
    <div className="engine6">
      <section className="labPanel">
        <small>Inside ECHO · System overview</small>
        <h3>How an answer reaches you</h3>
        <p>Browser → API → portfolio records → checked response → browser</p>
        <div className="pipeline6">
          {steps.map(([name], i) => (
            <button key={name} aria-pressed={at === i} onClick={() => set(i)}>
              <small>0{i + 1}</small>
              {name}
            </button>
          ))}
        </div>
        <div className="note6" key={at} aria-live="polite">
          <strong>{steps[at][0]}</strong>
          <p>{steps[at][1]}</p>
          <button onClick={() => set((at + 1) % steps.length)}>
            Next stage →
          </button>
        </div>
        <div className="compare6">
          <div>
            <small>Project records</small>
            <h3>{cards.length}</h3>
          </div>
          <div>
            <small>Distinct skill tags</small>
            <h3>{new Set(cards.flatMap((c) => c.skills)).size}</h3>
          </div>
        </div>
        {project && (
          <details>
            <summary>Inspect a knowledge record</summary>
            <Choice
              value={project.id}
              label="Knowledge record"
              options={cards.map((c) => c.id)}
              names={Object.fromEntries(cards.map((c) => [c.id, c.name]))}
              onChange={pick}
            />
            <p>{project.value}</p>
            <p>{project.limitation}</p>
            {project.links.map((l) => (
              <a href={l.url} key={l.url} target="_blank" rel="noreferrer">
                {l.label} ↗{" "}
              </a>
            ))}
          </details>
        )}
        <details>
          <summary>Privacy and fallback behaviour</summary>
          <p>
            The browser saves conversations only if enabled. Job requirements go
            to the API for matching. Shared deck links carry project IDs and the
            selected role. Online speech and coaching send text to external
            services when used. The public diagnostics below contain aggregate
            timings and fixed test questions.
          </p>
          <p>
            Saved portfolio records can be viewed offline. Chat requires a
            connection to the API.
          </p>
        </details>
      </section>
      <Bench request={request} />
    </div>
  );
}
