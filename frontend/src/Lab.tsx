import { Decisions } from "./Decisions";
import { Play } from "./Play";
import type { Project } from "./Project";
export default function Lab({
  view,
  cards,
}: {
  view: string;
  cards: Project[];
}) {
  if (!cards.length) return <p>Waiting for the portfolio…</p>;
  if (view === "Decisions") return <Decisions cards={cards} />;
  return <Play cards={cards} />;
}
