import { publicText } from "./publicText";
import { useEffect, useState } from "react";
const repo = "https://github.com/Zephyrex21/echo-ai-portfolio";
type Data = {
  checked: number;
  snapshot?: boolean;
  stale: boolean;
  status: string;
  run?: number;
  commits: { sha: string; title: string; at: string; signed: boolean }[];
};
export function Development({
  request,
}: {
  request: (s: string) => Promise<Response>;
}) {
  const [data, set] = useState<Data>(),
    [error, fail] = useState(false),
    [round, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    fail(false);
    request("/api/development")
      .then((r) => r.json())
      .then((d) => {
        if (active) set(d);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [request, round]);
  return (
    <section className="sourceRow">
      <div className="bar">
        <h3>Repository health</h3>
        <button onClick={() => refresh(round + 1)}>Refresh GitHub</button>
      </div>
      {error || data?.stale ? (
        <p role="status">
          {data?.snapshot
            ? "Live history unavailable. Showing the verified release snapshot."
            : data?.commits.length
              ? "Live history unavailable. Showing the last successful check."
              : "Live history unavailable."}{" "}
          <a href={repo + "/actions"} target="_blank" rel="noreferrer">
            Check runs ↗
          </a>
        </p>
      ) : !data ? (
        <p role="status">Checking main…</p>
      ) : null}
      {data && data.commits.length > 0 && (
        <>
          <small>
            {data.snapshot ? "Run updated" : "Checked"}{" "}
            {new Date(data.checked * 1000).toLocaleString()}
          </small>
          <p>
            {data.stale || error ? "Snapshot" : "Main"} ·{" "}
            {data.commits[0].sha.slice(0, 7)} ·{" "}
            {data.run ? (
              <a
                target="_blank"
                rel="noreferrer"
                href={repo + "/actions/runs/" + data.run}
              >
                Verification · {data.status} ↗
              </a>
            ) : (
              data.status
            )}
          </p>
          {data.commits.map((c) => (
            <p key={c.sha}>
              <a
                href={repo + "/commit/" + c.sha}
                target="_blank"
                rel="noreferrer"
              >
                {publicText(c.title)} ↗
              </a>
              <br />
              <small>
                {new Date(c.at).toLocaleDateString()} ·{" "}
                {c.signed ? "Verified signature" : "Signature unverified"}
              </small>
            </p>
          ))}
        </>
      )}
    </section>
  );
}
