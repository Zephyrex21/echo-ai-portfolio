export type Requirement = {
  requirement: string;
  status: string;
  discussion: string;
  unresolved: string;
  evidence: {
    link: { label: string; url: string };
    name: string;
    terms: string[];
  }[];
};
export function Report({ rows }: { rows: Requirement[] }) {
  const count = (label: string) =>
    rows.filter((r) => r.status === label).length;
  const full = count("Documented"),
    partial = count("Partial");
  const topics = new Map<string, Set<string>>();
  for (const row of rows)
    for (const item of row.evidence) {
      const set = topics.get(item.name) || new Set();
      item.terms.forEach((term) => set.add(term));
      topics.set(item.name, set);
    }
  return (
    <div className="reportCard">
      <div className="bar">
        <h3>Requirement coverage</h3>
        <button onClick={() => window.print()}>Print / PDF</button>
      </div>
      <div className="coverage">
        <strong
          style={{
            background: `conic-gradient(var(--accent) ${(100 * full) / rows.length}%,#df9542 0 ${(100 * (full + partial)) / rows.length}%,var(--line) 0)`,
          }}
        >
          <span>{Math.round((100 * full) / rows.length)}%</span>
        </strong>
        <div>
          <small>Fully documented</small>
          <h3>
            {full} of {rows.length} requirements
          </h3>
        </div>
      </div>
      <div className="matchMatrix">
        {rows.map((r, i) => (
          <div key={i}>
            <span>{r.requirement}</span>
            <small>{r.status}</small>
          </div>
        ))}
      </div>
      <div className="meter">
        <i style={{ width: (100 * full) / rows.length + "%" }} />
        <i style={{ width: (100 * partial) / rows.length + "%" }} />
      </div>
      <p>
        {full} documented · {partial} partial · {rows.length - full - partial}{" "}
        not documented
      </p>
      <small>
        {Math.round((100 * full) / rows.length)}% of listed requirements have
        full term matches. Partial rows count separately. This measures evidence
        coverage only.
      </small>
      {topics.size > 0 && (
        <>
          <h3>Evidence to discuss</h3>
          {Array.from(topics)
            .sort((a, b) => b[1].size - a[1].size)
            .slice(0, 3)
            .map(([name, terms]) => (
              <p key={name}>
                {name} · {[...terms].join(", ")}
              </p>
            ))}
        </>
      )}
    </div>
  );
}
