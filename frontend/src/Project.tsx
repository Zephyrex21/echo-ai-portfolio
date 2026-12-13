import { useState } from "react";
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
  project,
  ask,
}: {
  project: Project;
  ask: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const demo: Record<string, string> = {
    "ai-data-analyst-agent": "https://ai-data-analyst-agent-one.vercel.app/",
    "agentic-rag-assistant": "https://agentic-rag-assistant-seven.vercel.app/",
  };
  return (
    <>
      <button
        className="details"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Hide details" : "Explore project"}
        {open ? <X size={16} /> : <ArrowRight size={16} />}
      </button>
      {open && (
        <div className="deep">
          {project.flow?.length ? (
            <>
              <h3>How it works</h3>
              <ol>
                {project.flow.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <h3>Engineering trade-offs</h3>
              <p>{project.analysis}</p>
            </>
          ) : null}
          <small>{project.limitation}</small>
          {demo[project.id] && (
            <a target="_blank" rel="noreferrer" href={demo[project.id]}>
              Open demo <ExternalLink size={14} />
            </a>
          )}
          {project.featured && (
            <button onClick={() => ask(project.name + " CI results")}>
              Check recorded CI results
            </button>
          )}
        </div>
      )}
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
