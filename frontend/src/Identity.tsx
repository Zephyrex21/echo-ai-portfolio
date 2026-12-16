import { useEffect, useState } from "react";
import {
  Pause,
  Play,
  ChartNoAxesCombined,
  SearchCheck,
  FileLock2,
  ScanEye,
  ThermometerSun,
  Layers,
  AudioLines,
  HeartPulse,
  BookHeart,
  MessagesSquare,
  GitPullRequest,
  Building2,
  Route,
  CalendarClock,
  Wrench,
  GitBranch,
  GlobeLock,
  TreePine,
  Cpu,
  Workflow,
  Braces,
  Puzzle,
  Milk,
  Flower2,
  Boxes,
  type LucideIcon,
} from "lucide-react";

const topics = ["Saurabh.", "his work.", "his skills.", "his stack."];
export function Headline({ typing }: { typing: boolean }) {
  const [topic, choose] = useState(0);
  const [paused, pause] = useState(false);
  useEffect(() => {
    const less = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    function refresh() {
      window.clearInterval(timer);
      if (less.matches || document.documentElement.hasAttribute("data-lite")) choose(0);
      else if (!paused && !typing && !document.hidden)
        timer = window.setInterval(
          () => choose((i) => (i + 1) % topics.length),
          4400,
        );
    }
    refresh();
    window.addEventListener("echo-motion", refresh);
    less.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("echo-motion", refresh);
      less.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [paused, typing]);
  return (
    <div className="headline">
      <h1 aria-label="Ask about Saurabh, his work, skills and technology stack">
        {"Ask about".split("").map((char, i) => (
          <span
            className="glyph"
            key={i}
            style={{ animationDelay: i * 32 + "ms" }}
          >
            {char === " " ? "\u00a0" : char}
          </span>
        ))}{" "}
        <span className="topic" aria-hidden="true">
          {topics.map((text, i) => (
            <em key={text} className={i === topic ? "current" : ""}>
              {text}
            </em>
          ))}
        </span>
      </h1>
      <button
        className="headlineToggle"
        type="button"
        aria-label={paused ? "Resume headline" : "Pause headline"}
        onClick={() => pause(!paused)}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}

const marks: Record<string, [LucideIcon, string]> = {
  "ai-data-analyst-agent": [ChartNoAxesCombined, "iris"],
  "agentic-rag-assistant": [SearchCheck, "ocean"],
  "cryptex-file-sharing": [FileLock2, "sunset"],
  "vision-interpretability-studio": [ScanEye, "ocean"],
  "urban-heat-mitigation": [ThermometerSun, "sunset"],
  "context-engineering-toolkit": [Layers, "iris"],
  "kaira-ai-agent": [AudioLines, "rose"],
  "pulselab-rough-fuzzy-ecg": [HeartPulse, "rose"],
  "mind-forge": [BookHeart, "jade"],
  "chatsite-ai": [MessagesSquare, "ocean"],
  "github-contribution-radar": [GitPullRequest, "iris"],
  "smart-city-fuzzy-platform": [Building2, "jade"],
  "routelab-network-routing-simulator": [Route, "jade"],
  "cadence-hospital-scheduling": [CalendarClock, "ocean"],
  "dev-tools-suite": [Wrench, "sunset"],
  "git-scope": [GitBranch, "iris"],
  "cors-toolkit": [GlobeLock, "jade"],
  "rbt-visualizer": [TreePine, "rose"],
  "task-scheduler-visualizer": [Cpu, "ocean"],
  "automata-visualizer": [Workflow, "iris"],
  "cfg-studio": [Braces, "sunset"],
  "csp-playground": [Puzzle, "ocean"],
  "rosea-product-landing": [Milk, "rose"],
  "aethera-sanctuary": [Flower2, "jade"],
};
export function ProjectIcon({ id }: { id: string }) {
  const [Icon, tone] = marks[id] ?? [Boxes, "iris"];
  return (
    <Icon
      className={"projectIcon " + tone}
      strokeWidth={1.75}
      aria-hidden="true"
    />
  );
}
