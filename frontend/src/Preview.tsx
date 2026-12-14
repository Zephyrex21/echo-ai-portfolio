import type { Project } from "./Project";
export const demos: Record<string, string> = {
  "ai-data-analyst-agent": "ai-data-analyst-agent-one",
  "agentic-rag-assistant": "agentic-rag-assistant-seven",
  "routelab-network-routing-simulator": "routelab-network-routing-simulator",
  "cadence-hospital-scheduling": "cadence-hospital-scheduling",
};
export function Preview({ project }: { project: Project }) {
  const host = demos[project.id];
  if (!host) return null;
  return (
    <div className="bar">
      <a
        href={"https://" + host + ".vercel.app/"}
        target="_blank"
        rel="noreferrer"
      >
        Launch live demo ↗
      </a>
      <small>External site · Checked 14 Dec 2026</small>
    </div>
  );
}
