import { useState } from "react";
import { download } from "./Workspace";
const prompts = [
  "What drew you to applied AI or data science?",
  "Which project best reflects your work and why?",
  "What exactly did you own? Credit collaborators separately.",
  "Which alternatives did you consider and what did you choose?",
  "What went wrong, and how did you investigate it?",
  "What changed after your decision? Include a verifiable result.",
  "Which public link or commit supports the story?",
  "What would you do differently now?",
  "What opportunity would you like next?",
];
export function Story() {
  const [answers, set] = useState<string[]>(() => prompts.map(() => "")),
    [i, go] = useState(0);
  const total = answers.filter((a) => a.trim()).length;
  return (
    <details className="story">
      <summary>Personal interview · Draft your story</summary>
      <p>
        Private practice for the portfolio owner. Drafts stay in this view and
        disappear when you leave Studio. Export a copy for review before
        leaving. Nothing here changes public answers.
      </p>
      <progress value={total} max={prompts.length} />{" "}
      <small>
        {total} of {prompts.length} answered
      </small>
      <label>
        {i + 1}. {prompts[i]}
        <textarea
          maxLength={1400}
          value={answers[i]}
          onChange={(e) =>
            set(answers.map((v, k) => (k === i ? e.target.value : v)))
          }
        />
      </label>
      <div className="chips">
        <button disabled={!i} onClick={() => go(i - 1)}>
          Previous prompt
        </button>
        <button disabled={i === prompts.length - 1} onClick={() => go(i + 1)}>
          Next prompt
        </button>
        <button
          disabled={!total}
          onClick={() =>
            download(
              "ECHO-private-draft",
              prompts
                .map((q, k) => q + "\n" + (answers[k].trim() || "Unanswered"))
                .join("\n\n"),
            )
          }
        >
          Export private draft
        </button>
        <button
          disabled={!total}
          onClick={() => {
            set(prompts.map(() => ""));
            go(0);
          }}
        >
          Discard draft
        </button>
      </div>
    </details>
  );
}
