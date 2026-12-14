import { useState, useEffect } from "react";
type Row = {
  question: string;
  actual: string | null;
  expected: string | null;
  baseline: string | null;
  linked: boolean;
};
type Report = {
  guards?: { name: string; passed: boolean }[];
  at: number;
  rows: Row[];
  median: number;
  p95: number;
  observed: {
    engine: string;
    count: number;
    median: number;
    p95: number;
    linked: number;
    reported: number;
    inputs: number;
    outputs: number;
    fallbacks: number;
  }[];
};
type Point = { at: number; hits: number; total: number };
export function Bench({
  request,
}: {
  request: (path: string) => Promise<Response>;
}) {
  const [data, set] = useState<Report>(),
    [retry, refresh] = useState(0),
    [error, fail] = useState(false),
    [past, save] = useState<Point[]>([]),
    [input, a] = useState(""),
    [output, b] = useState("");
  useEffect(() => {
    let active = true;
    fail(false);
    request("/api/evaluation")
      .then((r) => r.json())
      .then((d: Report) => {
        if (!active) return;
        const point = {
          at: d.at,
          hits: d.rows.filter((r) => r.actual === r.expected).length,
          total: d.rows.length,
        };
        set(d);
        try {
          const key = "echo.bench.v1",
            history: Point[] = JSON.parse(localStorage.getItem(key) || "[]");
          const next = [
            point,
            ...history.filter(
              (x) =>
                x.at < point.at &&
                Number.isFinite(x.hits) &&
                Number.isFinite(x.total),
            ),
          ].slice(0, 8);
          save(next);
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          save([point]);
        }
      })
      .catch(() => active && fail(true));
    return () => {
      active = false;
    };
  }, [request, retry]);
  if (error)
    return <button onClick={() => refresh(retry + 1)}>Retry benchmarks</button>;
  if (!data) return <p role="status">Running retrieval checks…</p>;
  const { rows, observed } = data,
    unknown = rows.filter((r) => !r.expected),
    found = rows.filter((r) => r.actual);
  return (
    <section className="labPanel">
      <div className="bar">
        <h3>Retrieval benchmarks</h3>
        <button onClick={() => refresh(retry + 1)}>Refresh results</button>
      </div>
      <p>
        Fixed regression set · {new Date(data.at).toLocaleTimeString()} · Cached
        for up to a minute. Checks the first record or a refusal before
        generation.
      </p>
      {(["actual", "baseline"] as const).map((k) => {
        const hits = rows.filter((r) => r[k] === r.expected).length;
        return (
          <div key={k}>
            <strong>
              {k === "actual" ? "ECHO retrieval" : "Word overlap (Jaccard)"} ·{" "}
              {hits}/{rows.length}
            </strong>
            <progress aria-label={k} value={hits} max={rows.length} />
          </div>
        );
      })}
      <p>
        {unknown.filter((r) => !r.actual).length}/{unknown.length} correct
        refusals · {found.filter((r) => r.linked).length}/{found.length} results
        with a source link · Median {data.median} ms · p95 {data.p95} ms
      </p>
      <small>
        Links indicate coverage only. This set cannot measure factual accuracy
        on new questions.
      </small>
      <details>
        <summary>
          Answer checks · {data.guards?.filter((g) => g.passed).length}/
          {data.guards?.length}
        </summary>
        <p>
          Fixed examples test known facts and deliberately incorrect claims.
          They cannot certify every live model response.
        </p>
        {data.guards?.map((g) => (
          <p key={g.name}>
            {g.passed ? "Pass" : "Review"} · {g.name}
          </p>
        ))}
      </details>
      <details>
        <summary>Inspect cases</summary>
        {rows.map((r) => (
          <p key={r.question}>
            <strong>
              {r.actual === r.expected ? "Pass" : "Miss"} · {r.question}
            </strong>
            <br />
            Expected {r.expected || "refusal"} · ECHO {r.actual || "refusal"} ·
            Overlap {r.baseline || "refusal"}
          </p>
        ))}
      </details>
      <details>
        <summary>Recent scores on this device</summary>
        {past.map((x, i) => (
          <p key={x.at}>
            {new Date(x.at).toLocaleString()} · {x.hits}/{x.total}{" "}
            {past[i + 1]?.total === x.total && past[i + 1].hits > x.hits
              ? "↓ Regression"
              : ""}
          </p>
        ))}
      </details>
      <h3>Observed responses</h3>
      <p>
        Last 100 completed chats on this server process. Traffic differs by
        engine. No prompt text is recorded here.
      </p>
      {!observed.length && <p>Ask a question to collect a sample.</p>}
      {observed.some((o) => o.reported > 0) && (
        <div className="bar">
          {[a, b].map((fn, i) => (
            <label key={i}>
              {i ? "Output" : "Input"} USD per million tokens
              <input
                type="number"
                min="0"
                step="any"
                value={i ? output : input}
                onChange={(e) => fn(e.target.value)}
              />
            </label>
          ))}
        </div>
      )}
      {observed.map((o) => (
        <article key={o.engine}>
          <strong>
            {o.engine === "Local" ? "Local search" : "Online answers"} ·{" "}
            {o.count} responses
          </strong>
          <p>
            Median {o.median} ms · p95 {o.p95} ms · {o.linked} cited ·{" "}
            {o.fallbacks} fallbacks
          </p>
          {o.reported > 0 && (
            <small>
              {o.inputs} input and {o.outputs} output tokens across {o.reported}{" "}
              reports{" "}
              {input && output && +input >= 0 && +output >= 0
                ? "· Estimated $" +
                  ((o.inputs * +input + o.outputs * +output) / 1e6).toFixed(6)
                : ""}
            </small>
          )}
        </article>
      ))}
    </section>
  );
}
