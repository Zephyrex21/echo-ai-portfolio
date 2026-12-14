import { useState } from "react";
import { ProjectIcon } from "./Identity";
import { ProjectDetails, type Project } from "./Project";
import type { Profile } from "./Recruiter";
export function Resume({
  profile,
  cards,
  ask,
  disabled,
}: {
  profile: Profile;
  cards: Project[];
  ask: (q: string) => void;
  disabled: boolean;
}) {
  const [skill, choose] = useState("Python");
  const matches = cards.filter((c) => c.skills.includes(skill));
  return (
    <div className="folio labPanel">
      <small>EDUCATION · 2024 — 2028 (expected)</small>
      <h3>Netaji Subhas University of Technology</h3>
      <p>{profile.value}</p>
      <div className="factRail">
        {profile.facts.map((f) => (
          <article key={f.id}>
            <strong>{f.name}</strong>
            <p>{f.value}</p>
            <a href={f.links[0].url} target="_blank" rel="noreferrer">
              Verify · {f.links[0].label} ↗
            </a>
          </article>
        ))}
      </div>
      <h3>Skills in practice</h3>
      <div className="chips">
        {profile.skills.map((s) => (
          <button key={s} aria-pressed={skill === s} onClick={() => choose(s)}>
            {s}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {matches.length
          ? matches.length + " projects list " + skill
          : "Listed on the profile. No project currently lists " + skill + "."}
      </p>
      {matches.map((c) => (
        <article className="resumeRow" key={c.id}>
          <ProjectIcon id={c.id} />
          <div>
            <strong>{c.name}</strong>
            <small>{c.skills.join(" · ")}</small>
          </div>
          <ProjectDetails
            project={c}
            collection={matches}
            cards={cards}
            ask={ask}
            disabled={disabled}
          />
        </article>
      ))}
      <div className="links">
        {profile.links.map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
            {l.label} ↗
          </a>
        ))}
      </div>
    </div>
  );
}
