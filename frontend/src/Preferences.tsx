import { useState } from "react";
import { tracks } from "./Focus";
import type { Project } from "./Project";
import { Choice } from "./Choice";
const key = "echo.preferences.v1";
type Prefs = { mode: string; language: string; focus: string; project: string };
export function readPrefs(): Prefs | null {
  try {
    const p = JSON.parse(localStorage.getItem(key) || "null");
    if (
      p &&
      ["General", "Recruiter", "Technical", "Project Expert"].includes(
        p.mode,
      ) &&
      typeof p.language === "string" &&
      typeof p.focus === "string" &&
      Object.hasOwn(tracks, p.focus) &&
      typeof p.project === "string"
    )
      return { ...p, language: p.language === "hi-IN" ? "hi-IN" : "en-IN" };
  } catch {}
  return null;
}
export function Preferences({
  cards,
  mode,
  language,
  focus,
  prefs,
  update,
}: {
  cards: Project[];
  prefs: Prefs | null;
  update: (v: Prefs | null) => void;
} & Omit<Prefs, "project">) {
  const [id, select] = useState(prefs?.project || ""),
    [notice, show] = useState("");
  function save(next: Prefs | null) {
    try {
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else {
        localStorage.removeItem(key);
        select("");
      }
      update(next);
      show(next ? "Defaults saved" : "Defaults forgotten");
    } catch {
      show("Device storage is unavailable.");
    }
  }
  return (
    <details className="defaults">
      <summary>Personalise new conversations</summary>
      <p>
        Save these defaults on this browser. Anyone using this profile can see
        them. No messages or job text are saved here.
      </p>
      <strong>
        {mode} · {language} · {focus}
      </strong>
      <p>
        Optional project for a first question like “How does it work?” ECHO
        sends its name as context with that question.
      </p>
      <Choice
        label="Default project"
        options={["", ...cards.map((c) => c.id)]}
        value={id}
        names={Object.fromEntries([
          ["", "No default project"],
          ...cards.map((c) => [c.id, c.name]),
        ])}
        onChange={select}
      />
      <div className="bar">
        <button
          className="primary"
          onClick={() => save({ mode, language, focus, project: id })}
        >
          Save defaults
        </button>
        {prefs && <button onClick={() => save(null)}>Forget defaults</button>}
      </div>
      <output>{notice}</output>
    </details>
  );
}
