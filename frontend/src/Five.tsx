import { useCardMotion } from "./cardMotion";
import { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  GitCompareArrows,
} from "lucide-react";
import type { Project } from "./Project";
import { Artwork } from "./Artwork";

const tools = [
  "Inside ECHO",
  "Playgrounds",
  "Decisions",
  "Benchmarks",
  "Timeline",
  "Skill graph",
];
export function Views({
  view,
  change,
}: {
  view: string;
  change: (v: string) => void;
}) {
  const [open, toggle] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) toggle(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  function option(v: string) {
    return (
      <button
        key={v}
        aria-pressed={v === view}
        onClick={() => {
          change(v);
          toggle(false);
          if (tools.includes(v)) trigger.current?.focus();
        }}
      >
        {v}
      </button>
    );
  }
  return (
    <div className="labTabs" aria-label="Project views">
      {["Catalog", "Discover", "Library"].map(option)}
      <div
        className="moreViews"
        ref={box}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            toggle(false);
            trigger.current?.focus();
          }
        }}
      >
        <button
          ref={trigger}
          aria-label="Project tools"
          aria-expanded={open}
          aria-pressed={tools.includes(view)}
          onClick={() => toggle(!open)}
        >
          {tools.includes(view) ? view : "More"} <ChevronDown size={14} />
        </button>
        {open && (
          <div role="group" aria-label="More project views">
            {tools.map(option)}
          </div>
        )}
      </div>
    </div>
  );
}

// Illustrative inputs only. Never present samples as deployment telemetry.
const samples: Record<string, string[]> = {
  "ai-data-analyst-agent": [
    "Units sold · 12, 18, 30",
    "Find the total units sold",
    "Check the units column",
    "SUM(units)",
    "60 units",
  ],
  "agentic-rag-assistant": [
    "Find a refund deadline",
    "Match “refund” and “return”",
    "Merge both result lists",
    "Prioritise the policy text",
    "Verify against the policy",
  ],
  "cryptex-file-sharing": [
    "Choose a private PDF",
    "Encrypt before upload",
    "Store the protected file",
    "Share a token link",
    "Check recipient access",
  ],
};
export function MiniPreview({
  project: p,
  paused,
}: {
  project: Project;
  paused: boolean;
}) {
  const [step, go] = useState(-1);
  const frame = useCardMotion(p.id, paused || step >= 0);
  const steps = p.flow || [];
  const first = useRef<HTMLButtonElement>(null);
  const close = () => {
    go(-1);
    requestAnimationFrame(() => first.current?.focus({ preventScroll: true }));
  };
  if (!steps.length) return <Artwork id={p.id} />;
  return (
    <div
      className="miniPreview"
      ref={frame}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <Artwork id={p.id} />
      <button
        ref={first}
        aria-label={"Preview workflow for " + p.name}
        hidden={step >= 0}
        className="previewStart"
        onClick={() => go(0)}
      >
        <Play size={13} /> Preview
      </button>
      {step >= 0 && (
        <div className="steps">
          <button
            aria-label="Previous stage"
            onClick={() => go((step + steps.length - 1) % steps.length)}
          >
            <ChevronLeft size={16} />
          </button>
          <div aria-live="polite">
            <small>
              Workflow · {step + 1} / {steps.length}
            </small>
            <strong key={step}>{steps[step]}</strong>
            {samples[p.id] && (
              <span className="sampleStage">
                Example · {samples[p.id][step]}
              </span>
            )}
            <progress value={step + 1} max={steps.length} />
          </div>
          <button
            autoFocus
            aria-label="Next stage"
            onClick={() => go((step + 1) % steps.length)}
          >
            <ChevronRight size={16} />
          </button>
          <button aria-label="Close preview" onClick={close}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

export function Tray({
  pair,
  pick,
  compare,
  disabled,
}: {
  pair: string[];
  pick: (p: string[]) => void;
  compare: () => void;
  disabled: boolean;
}) {
  return (
    <div className="compareTray" role="region" aria-label="Selected projects">
      <div>
        {pair.map((n) => (
          <button
            key={n}
            onClick={() => pick(pair.filter((t) => t !== n))}
            aria-label={"Remove " + n}
          >
            <span>{n}</span>
            <X size={14} />
          </button>
        ))}
      </div>
      <button
        className="primary"
        disabled={disabled || pair.length !== 2}
        onClick={compare}
      >
        <GitCompareArrows size={16} />
        Compare ({pair.length}/2)
      </button>
    </div>
  );
}

export function Steps({
  studio = false,
  ready = true,
}: {
  studio?: boolean;
  ready?: boolean;
}) {
  const labels = studio
    ? ["Topic", "Practise", "Story"]
    : ["Role", "Evidence", "Matches"];
  const targets = studio
    ? [".workbench > div:first-child", ".practice", ".story"]
    : [".roleInput", ".roleResults", ".matchList"];
  const [active, set] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current?.closest("main");
    if (!root) return;
    const nodes = targets.map((s) => root.querySelector(s));
    function update() {
      if (!ref.current?.offsetWidth) return;
      let current = 0;
      nodes.forEach((node, i) => {
        if (node && node.getBoundingClientRect().top <= innerHeight * 0.38)
          current = i;
      });
      if (
        window.scrollY + innerHeight >=
          document.documentElement.scrollHeight - 4 &&
        nodes[2]
      )
        current = 2;
      set(current);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [studio, ready]);
  return (
    <div
      ref={ref}
      className="mobileSteps"
      role="group"
      aria-label="Workspace steps"
    >
      {labels.map((l, i) => (
        <button
          key={l}
          disabled={i > 0 && !ready}
          aria-current={active === i ? "step" : undefined}
          onClick={() => {
            const node = ref.current
              ?.closest("main")
              ?.querySelector<HTMLElement>(targets[i]);
            if (!node) return;
            if (node instanceof HTMLDetailsElement) node.open = true;
            node.tabIndex = -1;
            node.focus({ preventScroll: true });
            node.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
              block: "start",
            });
          }}
        >
          {i + 1} {l}
        </button>
      ))}
    </div>
  );
}
