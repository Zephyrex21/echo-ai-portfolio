import Markdown from "react-markdown";
import type highlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { memo, useEffect, useState } from "react";
import type { Project } from "./Project";

function Answer({
  text,
  cards,
  links,
}: {
  text: string;
  cards: Project[];
  links: { url: string }[];
}) {
  const [depth, set] = useState("Detailed");
  const [syntax, setSyntax] = useState<typeof highlight>();
  useEffect(() => {
    if (!/^(?: {0,3}(?:```|~~~)| {4}\S)/m.test(text)) return;
    let active = true;
    import("rehype-highlight")
      .then(({ default: plugin }) => {
        if (active) setSyntax(() => plugin);
      })
      .catch(() => {}); // Markdown remains readable if the optional chunk fails.
    return () => { active = false; };
  }, [text]);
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
        rehypePlugins={syntax ? [syntax] : []}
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

export default memo(Answer);
