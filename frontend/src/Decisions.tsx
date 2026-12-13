import { useState } from "react";
import type { Project } from "./Project";
import { ProjectIcon } from "./Identity";
import { ArrowUpRight } from "lucide-react";
const decisions: Record<string, string[]> = {
  "ai-data-analyst-agent": [
    "Where should computation run?",
    "DuckDB-WASM and Pyodide run analytics in the browser.",
    "A server-side query worker could handle larger data but would need a data-transfer policy, isolation and compute limits.",
    "An oversized CSV can exhaust browser memory before a worker returns a result.",
    "Increase input size on a low-memory device. Measure peak memory, time to first result and cancellation latency. Add a size guard before parsing.",
  ],
  "agentic-rag-assistant": [
    "How should search results be combined?",
    "Keyword and vector rankings feed reciprocal rank fusion, reranking and citation checks.",
    "Keyword-only retrieval has fewer stages and can excel on exact identifiers. A dense retriever can find paraphrases but may miss rare terms.",
    "A plausible passage about a similarly named project can displace the actual supporting source.",
    "Evaluate exact names, paraphrases and unanswerable questions separately. Compare retrieval recall, citation support and p95 latency before retaining each stage.",
  ],
  "cryptex-file-sharing": [
    "What does a shared link protect?",
    "The app combines token sharing and visibility controls with optional end-to-end encryption.",
    "Server-managed encryption can simplify recovery but places key custody with the operator.",
    "A recipient with permission to download may still lack the key required to read encrypted content.",
    "Test revoked access, missing keys and interrupted transfers independently. Record whether the recipient gets a clear recovery path without exposing content.",
  ],
  "vision-interpretability-studio": [
    "How can a prediction be examined?",
    "The studio exposes both gradient-based Grad-CAM and occlusion views.",
    "An occlusion-only implementation needs repeated inference but can work without gradient access.",
    "A heatmap may highlight background context instead of the subject.",
    "Change only the background and compare the predicted class and maps. Report sensitivity and runtime for both methods.",
  ],
  "routelab-network-routing-simulator": [
    "What should each router know?",
    "The simulator shows both distance vector and link state routing.",
    "A centralized shortest-path calculation simplifies visualization but conceals how each router learns its routes.",
    "A route may remain stale while updates propagate.",
    "Remove a link after convergence and measure the steps to restore a valid route. Compare the final cost with an independent shortest-path calculation.",
  ],
};
export function Decisions({ cards }: { cards: Project[] }) {
  const items = cards.filter((p) => decisions[p.id]);
  const [chosen, pick] = useState(""),
    [step, select] = useState(0);
  const item = items.find((p) => p.id === chosen) || items[0];
  if (!item) return null;
  const [question, design, ...scenarios] = decisions[item.id];
  return (
    <div className="labPair">
      <div className="labMenu">
        {items.map((p) => (
          <button
            key={p.id}
            aria-pressed={item === p}
            onClick={() => {
              pick(p.id);
              select(0);
            }}
          >
            <ProjectIcon id={p.id} />
            {p.name}
          </button>
        ))}
      </div>
      <div className="labPanel" key={item.id}>
        <small>Documented implementation</small>
        <h3>{question}</h3>
        <p>{design}</p>
        <a href={item.links[0].url} target="_blank" rel="noreferrer">
          Inspect source <ArrowUpRight size={15} />
        </a>
        <div className="chips">
          {["Alternative", "Failure scenario", "Proposed test"].map((s, i) => (
            <button key={s} aria-pressed={step === i} onClick={() => select(i)}>
              {s}
            </button>
          ))}
        </div>
        <output>{scenarios[step]}</output>
        <small>
          Engineering analysis · These scenarios are illustrative. The
          repository establishes the implementation only.
        </small>
      </div>
    </div>
  );
}
