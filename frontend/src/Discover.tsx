import { useState } from "react";
import { Artwork } from "./Artwork";
import { ProjectDetails, type Project } from "./Project";
import { Focus, rank, overlap, type FocusProps } from "./Focus";
import { Preview } from "./Preview";
export default function Discover({
  cards,
  focus,
  choose,
  ask,
  disabled,
}: FocusProps & {
  cards: Project[];
  ask: (s: string) => void;
  disabled: boolean;
}) {
  const [id, select] = useState("");
  const list = rank(cards, focus);
  const i = Math.max(
      0,
      list.findIndex((c) => c.id === id),
    ),
    p = list[i];
  if (!p) return <p>Waiting for projects…</p>;
  const related = list
    .filter((c) => c !== p)
    .map((c) => ({ c, skills: c.skills.filter((s) => p.skills.includes(s)) }))
    .filter((r) => r.skills.length)
    .sort((a, b) => b.skills.length - a.skills.length)
    .slice(0, 3);
  function move(step: number) {
    select(list[(i + list.length + step) % list.length].id);
  }
  return (
    <div className="discover labPanel">
      <Focus
        focus={focus}
        choose={(s) => {
          select("");
          choose(s);
        }}
      />
      <div className="bar">
        <button onClick={() => move(-1)}>← Back</button>
        <small>
          {i + 1} / {list.length}
        </small>
        <button className="primary" onClick={() => move(1)}>
          Next project →
        </button>
      </div>
      <div key={p.id} className="slide">
        <Artwork id={p.id} />
        <div aria-live="polite">
          <small>
            {overlap(p, focus).join(" · ") || "Portfolio selection"}
          </small>
          <h2>{p.name}</h2>
          <p>{p.value}</p>
        </div>
        <div className="bar">
          <ProjectDetails
            project={p}
            collection={list}
            cards={cards}
            ask={ask}
            disabled={disabled}
          />
          <Preview project={p} />
        </div>
      </div>
      {related.length > 0 && (
        <>
          <h3>Follow a shared skill</h3>
          <div className="related">
            {related.map(({ c, skills }) => (
              <button key={c.id} onClick={() => select(c.id)}>
                <small>{skills.slice(0, 2).join(" · ")}</small>
                {c.name} ↗
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
