import { useState } from "react";
type Hit = {
  reviewed: string;
  lines: string;
  id: string;
  name: string;
  title: string;
  text: string;
  link: { label: string; url: string };
};
export function Research({
  request,
}: {
  request: (path: string, body: unknown) => Promise<Response>;
}) {
  const [term, edit] = useState(""),
    [hits, show] = useState<Hit[]>([]),
    [status, say] = useState("");
  const busy = status === "Searching…";
  async function search(query: string) {
    edit(query);
    say("Searching…");
    show([]);
    try {
      const rows: Hit[] = await (
        await request("/api/library", { query })
      ).json();
      show(rows);
      say(
        rows.length
          ? rows.length + " matching sections"
          : "No reviewed section matches. Try a technology or a project name.",
      );
    } catch {
      say("Search unavailable. Please try again.");
    }
  }
  return (
    <section className="labPanel research">
      <small>Project library</small>
      <h3>Find the engineering behind a feature</h3>
      <p>
        Search reviewed README summaries by related concepts and technical
        terms.
      </p>
      <form
        className="bar"
        onSubmit={(e) => {
          e.preventDefault();
          if (term.trim() && !busy) search(term.trim());
        }}
      >
        <input
          type="search"
          placeholder="Try storing files privately…"
          aria-label="Search documentation"
          maxLength={300}
          value={term}
          onChange={(e) => edit(e.target.value)}
        />
        <button className="primary" disabled={busy || !term.trim()}>
          Search sources
        </button>
      </form>
      <div className="chips">
        {[
          "Query a spreadsheet",
          "Heart signals",
          "Shortest paths",
          "Prompt compression",
        ].map((s) => (
          <button key={s} disabled={busy} onClick={() => search(s)}>
            {s}
          </button>
        ))}
      </div>
      <p role="status">{status}</p>
      {hits.map((h) => (
        <article className="sourceRow" key={h.id}>
          <small>
            {h.name} · Reviewed {h.reviewed}
          </small>
          <h3>{h.title}</h3>
          <p>{h.text}</p>
          <a href={h.link.url} target="_blank" rel="noreferrer">
            README · lines {h.lines} ↗
          </a>
        </article>
      ))}
    </section>
  );
}
