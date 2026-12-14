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
  documents: "Source searches",
  catalog: "Project loads",
  interviews: "Question bank loads",
  speech: "Audio requests",
  failures: "API errors",
};
export function Activity({ request }: { request: () => Promise<Response> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [result, set] = useState<{
    hours?: { hour: number; requests: number }[];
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
            {result.hours && (
              <>
                <h3>Feature requests by hour</h3>
                <small>
                  Local time · Counts include repeat requests. Hours before
                  startup have no data.
                </small>
                {result.hours.map((h) => (
                  <div className="usageRow" key={h.hour}>
                    <span>
                      {new Date(h.hour * 3600000).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <progress
                      aria-label={"Requests at hour " + h.hour}
                      value={h.requests}
                      max={Math.max(1, ...result.hours!.map((x) => x.requests))}
                    />
                    <strong>{h.requests}</strong>
                  </div>
                ))}
              </>
            )}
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
