import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { Requirement } from "./Report";
type Brief = {
  generated: boolean;
  items: {
    name: string;
    text: string;
    source: { url: string };
    skills: string[];
  }[];
};
export function Tailor({
  rows,
  request,
}: {
  rows: Requirement[];
  request: (body: unknown) => Promise<Response>;
}) {
  const [resume, edit] = useState(""),
    [draft, set] = useState<Brief>(),
    [state, notice] = useState("");
  const required = Array.from(
    new Set(rows.flatMap((r) => r.evidence.flatMap((e) => e.terms))),
  );
  const mentioned = required.filter((term) =>
    new RegExp(
      "(?<![a-z0-9+])" +
        term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "(?![a-z0-9+])",
      "i",
    ).test(resume),
  );
  const missing = required.filter((t) => !mentioned.includes(t));
  async function generate() {
    notice("Preparing highlights…");
    try {
      const res = await request({ required, mentioned });
      set(await res.json());
      notice("");
    } catch {
      notice("Could not prepare highlights. Try again.");
    }
  }
  if (!required.length) return null;
  return (
    <details className="reportCard tailor">
      <summary>Résumé review &amp; role highlights</summary>
      <p>
        Paste a résumé excerpt to check which matched skills appear by name.
        Text stays in this tab. Generating highlights shares only recognized
        skill labels and public project evidence with ECHO and, when enabled, an
        external writing service.
      </p>
      <textarea
        aria-label="Résumé excerpt"
        placeholder="Optional résumé excerpt"
        autoComplete="off"
        maxLength={15000}
        disabled={state.startsWith("Preparing")}
        value={resume}
        onChange={(e) => {
          edit(e.target.value);
          set(undefined);
          notice("");
        }}
      />
      {resume.trim() && (
        <>
          <p>Named in the résumé · {mentioned.join(", ") || "None"}</p>
          <p>
            Review for inclusion ·{" "}
            {missing.join(", ") || "All matched terms are present"}
          </p>
        </>
      )}
      <button
        className="primary"
        disabled={state.startsWith("Preparing")}
        onClick={generate}
      >
        <Sparkles size={16} />
        Generate highlights
      </button>
      <p role="status">{state}</p>
      {draft && (
        <>
          <small>
            {draft.generated
              ? "Draft · Verify each detail before use"
              : "Reviewed project descriptions · Local results"}
          </small>
          {draft.items.map((i) => (
            <div key={i.name}>
              <a href={i.source.url} target="_blank" rel="noreferrer">
                {i.name} · {i.skills.join(", ")}
              </a>
              <p>{i.text}</p>
            </div>
          ))}
          {!draft.items.length && (
            <p>
              Only the profile lists these skills. No supporting project was
              found.
            </p>
          )}
        </>
      )}
    </details>
  );
}
