import Engine from "./Engine";
import { Research } from "./Research";
import { Graph } from "./Graph";
import { Timeline } from "./Timeline";
import { Bench } from "./Bench";
import { Decisions } from "./Decisions";
import { Play } from "./Play";
import type { Project } from "./Project";
export default function Lab({
  view,
  request,
  cards,
}: {
  view: string;
  request: (path: string, body?: unknown) => Promise<Response>;
  cards: Project[];
}) {
  if (!cards.length) return <p>Waiting for the portfolio…</p>;
  if (view === "Inside ECHO") return <Engine cards={cards} request={request} />;
  if (view === "Library") return <Research request={request} />;
  if (view === "Benchmarks") return <Bench request={request} />;
  if (view === "Timeline") return <Timeline cards={cards} request={request} />;
  if (view === "Skill graph") return <Graph cards={cards} />;
  if (view === "Decisions") return <Decisions cards={cards} />;
  return <Play cards={cards} />;
}
