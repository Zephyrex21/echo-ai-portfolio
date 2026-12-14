import type { Requirement } from "./Report";
import { useEffect, useState, useRef } from "react";
import {
  Presentation as Screen,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { tracks } from "./Focus";
import type { Project } from "./Project";
import { Artwork } from "./Artwork";

const params = new URLSearchParams(location.hash.slice(1));
const role = params.get("role") || "";
export const shared = {
  ids: [
    ...new Set(
      (params.get("brief") || "")
        .split(",")
        .filter((id) => /^[a-z0-9-]{1,100}$/.test(id)),
    ),
  ].slice(0, 5),
  focus: Object.hasOwn(tracks, role) ? role : "General",
};
export function Presentation({
  portfolio,
  rows,
  focus,
}: {
  rows: Requirement[];
  portfolio: Project[];
  focus: string;
}) {
  const [full, expand] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, set] = useState(0),
    [status, report] = useState("");
  const slides = portfolio.slice(0, 5),
    n = slides.length;
  const project = slides[index % n];
  const url =
    location.origin +
    location.pathname +
    "#" +
    new URLSearchParams({
      brief: slides.map((p) => p.id).join(","),
      role: focus,
    });
  function open() {
    set(0);
    dialog.current?.showModal();
  }
  useEffect(() => {
    report("");
    if (n && location.hash.startsWith("#brief=") && shared.ids.length) {
      open();
      history.replaceState(null, "", location.pathname + location.search);
    }
  }, [url, n]);
  if (!project) return <p>Select a project to present.</p>;
  const matched = rows.flatMap((row) =>
    row.evidence.filter((e) => e.name === project.name).flatMap((e) => e.terms),
  );
  const terms = Array.from(new Set(matched));
  function move(d: number) {
    set((index + n + d) % n);
    dialog.current?.scrollTo(0, 0);
  }
  return (
    <div className="showcase">
      <div className="bar">
        <button className="primary" onClick={open}>
          <Screen size={16} />
          Present {n} projects
        </button>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              report("Link copied");
            } catch {
              report("Select and copy the link");
            }
          }}
        >
          Copy presentation link
        </button>
        <small>Shares role and public project selection only.</small>
      </div>
      <output>{status}</output>
      {status.startsWith("Select") && (
        <input
          aria-label="Presentation link"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
      )}
      <dialog
        className={"deck" + (full ? " wideDeck" : "")}
        onClose={() => expand(false)}
        ref={dialog}
        aria-label="Project presentation"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <div className="bar">
          <strong>Saurabh Raj Shekhar</strong>
          <small>{focus}</small>
          <button aria-pressed={full} onClick={() => expand(!full)}>
            {full ? "Exit full screen" : "Full screen"}
          </button>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <div className="slideNav">
          {slides.map((p, i) => (
            <button
              key={p.id}
              aria-label={"Present " + p.name}
              aria-current={p.id === project.id ? "step" : undefined}
              onClick={() => move(i - (index % n))}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <article key={project.id} className="slide" aria-live="polite">
          <Artwork id={project.id} />
          <small>
            Project {(index % n) + 1} of {n}
          </small>
          <h2>{project.name}</h2>
          {rows.length > 0 && (
            <div className="roleCue">
              <small>Role map · Private to this tab</small>
              <p>
                {terms.length
                  ? "Matching skills · " + terms.join(" · ")
                  : "No skills matched this project directly."}
              </p>
              {terms.length > 0 && (
                <small>
                  Ask how {terms[0]} fits into{" "}
                  {project.flow?.[0] || project.name} and what the team would
                  test.
                </small>
              )}
            </div>
          )}
          <p>{project.value}</p>
          <strong>{project.skills.join(" · ")}</strong>
          {project.limitation && <p>{project.limitation}</p>}
          <div className="bar">
            {project.links.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                {l.label} ↗
              </a>
            ))}
          </div>
        </article>
        <div className="bar">
          <button onClick={() => move(-1)}>
            <ChevronLeft size={16} />
            Previous
          </button>
          <progress
            value={(index % n) + 1}
            max={n}
            aria-label="Slide position"
          />
          <button onClick={() => move(1)}>
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </dialog>
    </div>
  );
}
