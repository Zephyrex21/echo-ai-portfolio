import type { Project } from "./Project";
import { GitFork, ArrowUpRight } from "lucide-react";
const demos: Record<string, string> = {
  "cryptex-file-sharing": "https://cryptex-file-sharing-9243.onrender.com/",
  "agentic-rag-assistant": "https://agentic-rag-assistant-seven.vercel.app/",
  "cadence-hospital-scheduling":
    "https://cadence-hospital-scheduling.vercel.app/",
  "aethera-sanctuary": "https://aethera-sanctuary.vercel.app/",
  "csp-playground": "https://csp-playground.netlify.app/",
  "cfg-studio": "https://cfg-studio.netlify.app/",
  "automata-visualizer": "https://automata-lab.netlify.app/",
  "routelab-network-routing-simulator":
    "https://routelab-network-routing-simulator.vercel.app/",
  "rbt-visualizer": "https://rbt-visualizer.netlify.app/",
  "git-scope": "https://gitscope-zephyr.netlify.app/",
  "dev-tools-suite": "https://dev-tools-suite-xi.vercel.app/",
  "mind-forge": "https://mind-forge-iota-ashy.vercel.app/",
  "github-contribution-radar": "https://github-contribution-radar.vercel.app/",
  "urban-heat-mitigation": "https://urban-heat-mitigation-mu.vercel.app/",
  "ai-data-analyst-agent": "https://ai-data-analyst-agent-one.vercel.app/",
  "vision-interpretability-studio":
    "https://vision-interpretability-studio.vercel.app/",
};
export function ProjectLinks({
  project,
  showDemo = true,
}: {
  project: Project;
  showDemo?: boolean;
}) {
  const repo = project.links
    .find((l) =>
      l.url.startsWith("https://github.com/Zephyrex21/" + project.id + "/"),
    )
    ?.url.split("/blob/")[0];
  const live = demos[project.id];
  return (
    <div className="projectLinks">
      {repo && (
        <a
          href={repo}
          aria-label={"GitHub repository for " + project.name}
          target="_blank"
          rel="noreferrer"
        >
          <GitFork size={14} />
          GitHub
        </a>
      )}
      {showDemo && live && (
        <a
          href={live}
          aria-label={"Live demo of " + project.name}
          target="_blank"
          rel="noreferrer"
        >
          Live demo <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  );
}
export function Preview({ project }: { project: Project }) {
  const host = demos[project.id];
  return host ? (
    <div className="bar">
      <a href={host} target="_blank" rel="noreferrer">
        Launch live demo ↗
      </a>
      <small>External site · Checked 14 Dec 2026</small>
    </div>
  ) : null;
}
