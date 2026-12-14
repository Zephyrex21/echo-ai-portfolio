import type { Project } from "./Project";
export const tracks: Record<string, string[]> = {
  General: [],
  "AI engineering": [
    "RAG",
    "reranking",
    "query validation",
    "Pinecone",
    "PyTorch",
    "computer vision",
    "context engineering",
    "function calling",
  ],
  "Full stack": [
    "React",
    "Node.js",
    "Express",
    "MongoDB",
    "PostgreSQL",
    "JWT",
    "Next.js",
    "Supabase",
    "WebSockets",
    "FastAPI",
  ],
  "Data science": [
    "SQL",
    "Python",
    "GeoPandas",
    "SHAP",
    "XGBoost",
    "machine learning",
    "DuckDB-WASM",
    "Pyodide",
  ],
  Systems: [
    "WebSockets",
    "Electron",
    "ONNX Runtime Web",
    "DuckDB-WASM",
    "Pyodide",
    "JWT",
  ],
};
export const overlap = (p: Project, focus: string) =>
  p.skills.filter((s) => tracks[focus].includes(s));
export function rank<T extends Project>(cards: T[], focus: string) {
  const score = (c: T) =>
    overlap(c, focus).length +
    (focus === "Systems" && /simulator|routing|scheduling|visualizer/.test(c.id)
      ? 3
      : 0);
  return [...cards].sort((a, b) => score(b) - score(a));
}
export type FocusProps = { focus: string; choose: (f: string) => void };
export function Focus({ focus, choose }: FocusProps) {
  return (
    <div>
      <div className="chips" role="group" aria-label="Role focus">
        <small style={{ alignSelf: "center", marginRight: 6 }}>
          Role focus
        </small>
        {Object.keys(tracks).map((s) => (
          <button key={s} aria-pressed={s === focus} onClick={() => choose(s)}>
            {s === "Systems" ? "Systems engineering" : s}
          </button>
        ))}
      </div>
      {focus !== "General" && (
        <small>
          Projects and brief sorted by matching tags ·{" "}
          {tracks[focus].join(", ")}
          {focus === "Systems"
            ? " · Routing, scheduling, simulation and visualization projects get three extra points."
            : ""}
        </small>
      )}
    </div>
  );
}
