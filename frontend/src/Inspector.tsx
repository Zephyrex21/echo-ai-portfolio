export type Trace = {
  engine: string;
  method: string;
  fallback: boolean;
  elapsedMs: number;
  retrievalMs: number;
  usage?: {
    total_tokens?: number;
    prompt_tokens?: number;
    completion_tokens?: number;
  };
  records: { name: string; selected: boolean; cosine: number | null }[];
  sources: number;
};
export function Inspector({ trace: t }: { trace: Trace }) {
  if (!Array.isArray(t.records)) return null;
  return (
    <details className="inspector">
      <summary>Behind the answer</summary>
      <p>
        {t.method} → {t.fallback ? "Provider fallback · " : ""}
        {t.engine} → {t.sources} source links
      </p>
      {t.records.map((r) => (
        <div className="bar" key={r.name}>
          <span>{r.name}</span>
          <small>
            {r.cosine != null ? "Cosine " + r.cosine.toFixed(3) + " · " : ""}
            {r.selected ? "Used" : "Skipped"}
          </small>
        </div>
      ))}
      <p>
        Retrieval {t.retrievalMs} ms · Server stream {t.elapsedMs} ms
      </p>
      <small>
        {t.engine === "Local" && !t.fallback
          ? "Local response · No model call"
          : t.usage?.total_tokens != null
            ? t.usage.total_tokens + " tokens reported"
            : "Token usage unavailable"}{" "}
        ·{" "}
        {t.sources
          ? "Source links come from the approved registry. Check linked material for factual support."
          : "No records cited."}
      </small>
    </details>
  );
}
