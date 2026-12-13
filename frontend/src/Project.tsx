import { useState, useRef } from "react";
import { ArrowRight, ExternalLink, X } from "lucide-react";
export type Project = {
  id: string;
  name: string;
  skills: string[];
  value: string;
  featured: boolean;
  links: { label: string; url: string }[];
  flow?: string[];
  analysis?: string;
  limitation?: string;
};
export function ProjectDetails({
  disabled,
  project,
  ask,
}: {
  disabled: boolean;
  project: Project;
  ask: (text: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [stage, setStage] = useState(0);
  const notes: Record<string, string[]> = {
    "ai-data-analyst-agent": [
      "A CSV provides the rows and columns behind a question.",
      "The agent decides how to answer using SQL, Python or computed statistics.",
      "Generated SQL or Python is checked before execution. Validation has bounded retries.",
      "DuckDB-WASM handles queries and Pyodide runs Python in a browser worker.",
      "The answer draws from the computed results.",
    ],
    "agentic-rag-assistant": [
      "The assistant can call search tools to find supporting material.",
      "Keyword retrieval looks for exact terms. Vector search also surfaces similar meanings.",
      "The two rankings are combined using the reciprocal of adjusted rank positions.",
      "A second ranking step prioritizes relevant passages.",
      "The assistant checks whether citations support its answer.",
    ],
    "cryptex-file-sharing": [
      "Limits and optional known-hash checks apply to uploads.",
      "Senders can opt into end-to-end encryption.",
      "The project supports MongoDB and Supabase storage.",
      "Tokens identify shared files. Encryption is a separate option.",
      "Visibility settings control public and private sharing.",
    ],
  };
  const demo: Record<string, string> = {
    "ai-data-analyst-agent": "https://ai-data-analyst-agent-one.vercel.app/",
    "agentic-rag-assistant": "https://agentic-rag-assistant-seven.vercel.app/",
  };
  return (
    <>
      <button
        className="details"
        aria-haspopup="dialog"
        onClick={() => {
          setStage(0);
          dialog.current?.showModal();
        }}
      >
        {project.flow?.length ? "Architecture" : "View details"}{" "}
        <ArrowRight size={15} />
      </button>
      <dialog
        ref={dialog}
        className="sheet blueprint"
        aria-label={project.name + " details"}
      >
        <div className="bar">
          <h3>{project.name}</h3>
          <button
            onClick={() => dialog.current?.close()}
            aria-label="Close details"
          >
            <X size={18} />
          </button>
        </div>
        <p>{project.value}</p>
        <small>{project.skills.join(" · ")}</small>
        <div className="deep">
          {project.flow?.length ? (
            <>
              <h3>How it works</h3>
              <div className="pipeline" aria-label="Architecture stages">
                {project.flow.map((step, i) => (
                  <button
                    key={step}
                    aria-pressed={stage === i}
                    onClick={() => setStage(i)}
                  >
                    <span>{i + 1}</span>
                    {step}
                  </button>
                ))}
              </div>
              <p aria-live="polite" className="stepNote">
                {notes[project.id]?.[stage] || project.flow[stage]}
              </p>
              <h3>Engineering trade-offs</h3>
              <p>{project.analysis}</p>
            </>
          ) : null}
          <p>{project.limitation}</p>
          {project.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
              {l.label}
              <ExternalLink size={14} />
            </a>
          ))}
          {demo[project.id] && (
            <a target="_blank" rel="noreferrer" href={demo[project.id]}>
              Open demo <ExternalLink size={14} />
            </a>
          )}
          {project.featured && (
            <button
              disabled={disabled}
              onClick={() => {
                dialog.current?.close();
                ask(project.name + " CI results");
              }}
            >
              Check recorded CI results
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}

export function Comparison({ projects }: { projects: Project[] }) {
  const [left, right] = projects;
  if (!left || !right) return null;
  const common = left.skills.filter((s) => right.skills.includes(s));
  return (
    <section className="comparison" aria-label="Comparison">
      <h3>Side by side</h3>
      <p>Shared technologies · {common.join(", ") || "None listed"}</p>
      <div>
        {projects.map((p) => (
          <div key={p.id}>
            <strong>{p.name}</strong>
            <p>{p.value}</p>
            <h4>Distinct technologies</h4>
            <p>
              {p.skills.filter((t) => !common.includes(t)).join(", ") ||
                "None listed"}
            </p>
            {p.analysis && (
              <>
                <h4>Trade-offs</h4>
                <p>{p.analysis}</p>
              </>
            )}
            <a href={p.links[0].url} target="_blank" rel="noreferrer">
              Read source <ExternalLink size={14} />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
