import { Interview } from "./Interview";
import { Choice } from "./Choice";
import { useState } from "react";
import type { Project } from "./Project";
import { ArrowUpRight } from "lucide-react";

const prompts: Record<string, string[]> = {
  "ai-data-analyst-agent": [
    "How would you test a generated SQL query before execution?",
    "What happens when the CSV exceeds available browser memory?",
    "How would you explain an incorrect answer to an analyst?",
  ],
  "agentic-rag-assistant": [
    "When can keyword search beat vector search?",
    "How would you measure the cost of reranking?",
    "What evidence would change your confidence in a citation?",
  ],
  "cryptex-file-sharing": [
    "How do file tokens differ from encryption keys?",
    "How would you test interrupted transfers?",
    "What should people know before sharing a file?",
  ],
};
export function Studio({
  request,
  initial,
  disabled,
  cards,
  ask,
}: {
  disabled: boolean;
  request: (path: string, body: unknown) => Promise<Response>;
  initial?: string;
  cards: Project[];
  ask: (q: string) => void;
}) {
  const [skill, select] = useState(initial || "Python"),
    [chosen, pick] = useState(""),
    [role, setRole] = useState(0);
  const matches = cards.filter((p) => p.skills.includes(skill));
  const project = matches.find((p) => p.id === chosen) || matches[0];
  const skills = Array.from(new Set(cards.flatMap((c) => c.skills))).sort();
  const labels = ["Technical", "Systems", "Recruiter"];
  const questions =
    project &&
    (prompts[project.id] || [
      "How does " + skill + " contribute to " + project.name + "?",
      "Which part of " + project.name + " would you test first under load?",
      "What problem does " + project.name + " solve for its users?",
    ]);
  return (
    <main className="studio">
      <h2>Interview Studio</h2>
      <p>
        Choose a skill, follow its project links and explore a discussion
        question.
      </p>
      <div className="workbench">
        <div>
          <div className="picker">
            Skill
            <Choice
              label="Skill"
              value={skill}
              options={skills}
              onChange={(v) => {
                select(v);
                pick("");
              }}
            />
          </div>
          <div className="network" aria-label="Skill to project connections">
            <strong>{skill}</strong>
            <div>
              {matches.map((p) => (
                <button
                  key={p.id}
                  aria-pressed={p === project}
                  onClick={() => pick(p.id)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        {project && (
          <section className="practice" key={project.id + role}>
            <small>
              {project.name} · {skill}
            </small>
            <div className="follow">
              {labels.map((t, i) => (
                <button
                  key={t}
                  aria-pressed={role === i}
                  onClick={() => setRole(i)}
                >
                  {t}
                </button>
              ))}
            </div>
            <h3>{questions[role]}</h3>
            <details>
              <summary>Review the evidence</summary>
              <p>{project.value}</p>
              <a href={project.links[0].url} target="_blank" rel="noreferrer">
                Open source <ArrowUpRight size={15} />
              </a>
              <p>
                Follow-up · What would you measure to validate that approach?
              </p>
            </details>
            <button
              className="primary"
              disabled={disabled}
              onClick={() => ask("How does " + project.name + " work?")}
            >
              Explore with ECHO
            </button>
            <Interview
              key={skill}
              role={labels[role]}
              project={project.id}
              start={questions[role]}
              request={request}
            />
          </section>
        )}
      </div>
    </main>
  );
}
