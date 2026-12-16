import { useState } from "react";
import type { Requirement as Row } from "./Report";

function terms(rows: Row[]) {
  return [...new Set(rows.flatMap((r) => r.evidence.flatMap((e) => e.terms)))];
}
function unique(a: Row[], b: Row[]) {
  const other = terms(b);
  return (
    terms(a)
      .filter((t) => !other.includes(t))
      .join(" · ") || "None"
  );
}
function prompt(r: Row) {
  const item = r.evidence[0];
  return item
    ? "In " +
        item.name +
        ", what trade-off came with using " +
        item.terms.join(" and ") +
        ", and how would you test it?"
    : "Which concrete example could establish experience with “" +
        r.requirement +
        "”?";
}
export function RoleDesk({
  rows,
  raw,
  reset,
}: {
  rows: Row[];
  raw: string;
  reset: () => void;
}) {
  const [saved, save] = useState<Row[]>([]),
    [at, pick] = useState(0);
  const current = rows[at] || rows[0];
  const support = new Map<string, number>();
  for (const row of rows)
    for (const e of row.evidence)
      support.set(e.name, (support.get(e.name) || 0) + 1);
  const strongest = [...support].sort((a, b) => b[1] - a[1])[0];
  if (!current && !saved.length) return null;
  return (
    <section className="desk6">
      <small>Role comparison · Private to this tab</small>
      {!!saved.length && (
        <>
          <div className="compare6">
            {[saved, rows].map((set, i) => (
              <div key={i}>
                <strong>{i ? "Current role" : "Saved role"}</strong>
                {set.length ? (
                  <>
                    <p>
                      {set.filter((r) => r.status === "Documented").length} /{" "}
                      {set.length} documented
                    </p>
                    <small>
                      {set.filter((r) => r.status === "Partial").length} partial
                      ·{" "}
                      {set.filter((r) => r.status === "Not documented").length}{" "}
                      missing
                    </small>
                    <p>Unique skills · {unique(set, i ? saved : rows)}</p>
                    <details>
                      <summary>Requirements</summary>
                      {set.map((r) => (
                        <p key={r.requirement}>
                          {r.requirement} · {r.status}
                        </p>
                      ))}
                    </details>
                  </>
                ) : (
                  <p>Map a second role to compare.</p>
                )}
              </div>
            ))}
          </div>
          {!!rows.length && (
            <p>
              Shared skills ·{" "}
              {terms(rows)
                .filter((t) => terms(saved).includes(t))
                .join(" · ") || "None"}
            </p>
          )}
          <button onClick={() => save([])}>Forget saved role</button>
        </>
      )}
      {current && (
        <>
          <h3>Explore evidence</h3>
          <p>
            {strongest
              ? strongest[0] +
                " has linked evidence for " +
                strongest[1] +
                " of " +
                rows.length +
                " requirements. Start there and verify individual ownership."
              : "No linked examples yet. Ask for a work sample before drawing conclusions."}
          </p>
          <div className="marked6" aria-label="Highlighted requirements">
            {raw.split(/([\n;,•])/).map((line, i) => {
              const index = rows.findIndex(
                (r) => r.requirement === line.replace(/^[\s*-]+|[\s*-]+$/g, ""),
              );
              const row = rows[index];
              return row ? (
                <button
                  key={i}
                  data-match={row.status}
                  aria-pressed={current === row}
                  onClick={() => pick(index)}
                >
                  {line}
                  <small>{row.status}</small>
                </button>
              ) : (
                line
              );
            })}
          </div>
          <div aria-live="polite" className="note6">
            <strong>{current.requirement}</strong>
            {current.evidence.map((e) => (
              <p key={e.name}>
                <a href={e.link.url} target="_blank" rel="noreferrer">
                  {e.name} ↗
                </a>{" "}
                · {e.terms.join(", ")}
              </p>
            ))}
            {current.unresolved && (
              <p>Verify separately · {current.unresolved}</p>
            )}
            <small>Interview prompts</small>
            <ol>
              <li>{current.discussion}</li>
              <li>{prompt(current)}</li>
            </ol>
          </div>
          {!saved.length && (
            <button
              onClick={() => {
                save(rows);
                pick(0);
                reset();
              }}
            >
              Keep this role and map another
            </button>
          )}
        </>
      )}
    </section>
  );
}
