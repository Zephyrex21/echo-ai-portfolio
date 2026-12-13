import { useRef, useState } from "react";
import { Activity as Pulse, X } from "lucide-react";
const labels = {
  sessions: "Profile loads",
  questions: "Questions",
  answers: "Answers completed",
  roles: "Role maps",
  briefs: "Brief requests",
  fallbacks: "Local fallbacks",
  practice: "AI practice requests",
  failures: "API errors",
};
export function Activity({ request }: { request: () => Promise<Response> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [result, set] = useState<{
    minutes: number;
    benchmarkHits: number;
    responses?: {
      engine: string;
      count: number;
      median: number;
      p95: number;
      fallbacks: number;
    }[];
    counts: Record<string, number>;
  }>();
  const [state, notice] = useState("");
  async function refresh() {
    notice("Checking service…");
    try {
      set(await (await request()).json());
      notice("API connected");
    } catch {
      set(undefined);
      notice("Could not reach the API.");
    }
  }
  return (
    <>
      <button
        onClick={() => {
          dialog.current?.showModal();
          refresh();
        }}
      >
        <Pulse size={15} />
        Activity
      </button>
      <dialog className="sheet" ref={dialog} aria-label="Service activity">
        <div className="bar">
          <h3>Service activity</h3>
          <button
            aria-label="Close activity"
            onClick={() => dialog.current?.close()}
          >
            <X size={16} />
          </button>
        </div>
        <p role="status">{state}</p>
        {result && (
          <>
            <div className="stats">
              {Object.entries(labels).map(([k, v]) => (
                <div key={k}>
                  <small>{v}</small>
                  <strong>{result.counts[k]}</strong>
                </div>
              ))}
            </div>
            {result.responses?.map((r) => (
              <p key={r.engine}>
                {r.engine} · {r.count} recent responses · Median {r.median} ms ·
                p95 {r.p95} ms · {r.fallbacks} fallbacks
              </p>
            ))}
            <small>Benchmark cache hits · {result.benchmarkHits ?? 0}</small>
            <p>
              Counters since this API process started {result.minutes} minutes
              ago. Profile loads can include repeat visits. Counters reset on
              restart and contain no text, identifiers or individual activity
              records.
            </p>
          </>
        )}
        <button onClick={refresh}>Refresh</button>
      </dialog>
    </>
  );
}
