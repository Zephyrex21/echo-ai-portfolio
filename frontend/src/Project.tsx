import { Preview } from "./Preview";
import { Flow } from "./Flow";
import { Artwork } from "./Artwork";
import { useState, useRef, useEffect, lazy, Suspense } from "react";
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
const Sample = lazy(async () => {
  const { demos } = await import("./Play");
  return {
    default: ({ id, cards }: { id: string; cards: Project[] }) => {
      const Demo = demos[id];
      return Demo ? <Demo cards={cards} /> : null;
    },
  };
});
export function ProjectDetails({
  disabled,
  project: initial,
  cards,
  collection,
  ask,
}: {
  disabled: boolean;
  project: Project;
  cards: Project[];
  collection: Project[];
  ask: (text: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, open] = useState(false);
  useEffect(() => {
    if (opened) dialog.current?.showModal();
  }, [opened]);
  const [stage, setStage] = useState(0);
  const [project, show] = useState(initial),
    [sample, run] = useState(false);
  const start = useRef(0);
  function move(step: number) {
    const index = collection.findIndex((c) => c.id === project.id);
    show(collection[(index + step + collection.length) % collection.length]);
    setStage(0);
    run(false);
    dialog.current?.scrollTo(0, 0);
  }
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
  return (
    <>
      <button
        className="details"
        aria-haspopup="dialog"
        onClick={() => {
          setStage(0);
          show(initial);
          run(false);
          open(true);
        }}
      >
        {project.flow?.length ? "Architecture" : "View details"}{" "}
        <ArrowRight size={15} />
      </button>
      <dialog
        ref={dialog}
        onClose={() => open(false)}
        className="sheet blueprint"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const diff = start.current - e.changedTouches[0].clientX;
          if (
            !(e.target as HTMLElement).closest(".mapView") &&
            !sample &&
            Math.abs(diff) > 90
          )
            move(Math.sign(diff));
        }}
        onKeyDown={(e) => {
          if (!sample && e.key === "ArrowLeft") move(-1);
          if (!sample && e.key === "ArrowRight") move(1);
        }}
        aria-label={project.name + " details"}
      >
        {opened && (
          <>
            <div className="bar">
              <h3>{project.name}</h3>
              <button
                onClick={() => dialog.current?.close()}
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>
            <div className="bar">
              <button onClick={() => move(-1)}>← Previous</button>
              <small>
                {collection.indexOf(project) + 1} / {collection.length}
              </small>
              <button onClick={() => move(1)}>Next →</button>
            </div>
            <Artwork key={project.id} id={project.id} />
            <p>{project.value}</p>
            <Preview project={project} />
            <small>{project.skills.join(" · ")}</small>
            <div className="deep">
              {project.flow?.length ? (
                <>
                  <h3>How it works</h3>
                  <Flow
                    key={project.id}
                    steps={project.flow}
                    stage={stage}
                    setStage={setStage}
                  />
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
              <h3>Scope and evidence</h3>
              {project.links
                .filter((l) => l.url.includes("#L"))
                .map((l) => (
                  <a
                    className="sourceLine"
                    key={l.url}
                    href={l.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {l.label === "Provider code" ? "Provider code" : "README"} ·{" "}
                    {l.url.split("#")[1]} ↗
                  </a>
                ))}
              <p>{project.limitation}</p>
              <div className="chips">
                <button
                  disabled={disabled}
                  onClick={() => {
                    dialog.current?.close();
                    ask("Explain " + project.name);
                  }}
                >
                  Ask about this project
                </button>
                {(project.featured ||
                  [
                    "vision-interpretability-studio",
                    "routelab-network-routing-simulator",
                  ].includes(project.id)) && (
                  <button aria-pressed={sample} onClick={() => run(!sample)}>
                    {sample ? "Close example" : "Try example here"}
                  </button>
                )}
              </div>
              {sample && (
                <div className="labPanel">
                  <small>Interactive example · Sample data</small>
                  <Suspense fallback="Loading…">
                    <Sample id={project.id} cards={cards} />
                  </Suspense>
                </div>
              )}
              <h3>Related work</h3>
              <div className="chips">
                {collection
                  .filter(
                    (p) =>
                      p !== project &&
                      p.skills.some((s) => project.skills.includes(s)),
                  )
                  .slice(0, 3)
                  .map((p) => (
                    <button
                      key={p.id}
                      onClick={() =>
                        move(
                          collection.indexOf(p) - collection.indexOf(project),
                        )
                      }
                    >
                      {p.name}
                    </button>
                  ))}
              </div>
              {project.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                  {l.label}
                  <ExternalLink size={14} />
                </a>
              ))}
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
          </>
        )}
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
