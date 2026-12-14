import Markdown from "react-markdown";
import highlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { useState } from "react";
import type { Project } from "./Project";

export default function Answer({
  text,
  cards,
  links,
}: {
  text: string;
  cards: Project[];
  links: { url: string }[];
}) {
  const [depth, set] = useState("Detailed");
  const related = cards
    .filter(
      (p) =>
        links.some((l) =>
          l.url.startsWith("https://github.com/Zephyrex21/" + p.id + "/"),
        ) || text.toLowerCase().includes(p.name.toLowerCase()),
    )
    .slice(0, 3);
  // Keep qualifications and numeric values together. Never invent a shorter claim.
  const paragraphs = text.trim().split(/\n\s*\n/);
  const lead = paragraphs[0]
    .split(/(?<=[.!?])\s+(?=[A-Z])/u)
    .slice(0, 2)
    .join(" ");
  const shorter = lead.length < text.trim().length && !/[\x60]/.test(text);
  return (
    <>
      <Markdown
        skipHtml
        disallowedElements={["a", "img"]}
        unwrapDisallowed
        rehypePlugins={[highlight]}
      >
        {depth === "Concise" ? lead : text}
      </Markdown>
      {depth === "Concise" && (
        <small>Excerpt · See Detailed for full context.</small>
      )}
      {depth === "Technical" &&
        related.map((p) => (
          <div className="technicalNote" key={p.id}>
            <strong>{p.name}</strong>
            <p>{p.flow?.join(" → ")}</p>
            <p>{p.analysis}</p>
            <small>{p.skills.join(" · ")}</small>{" "}
            <a href={p.links[0]?.url} target="_blank" rel="noreferrer">
              Source ↗
            </a>
          </div>
        ))}
      {(shorter || !!related.length) && (
        <div className="depthSwitch" role="group" aria-label="Answer depth">
          {[
            ...(shorter ? ["Concise"] : []),
            "Detailed",
            ...(related.length ? ["Technical"] : []),
          ].map((d) => (
            <button key={d} aria-pressed={depth === d} onClick={() => set(d)}>
              {d}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
