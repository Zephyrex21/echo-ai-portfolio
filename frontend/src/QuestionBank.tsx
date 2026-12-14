import { useEffect, useState } from "react";
import { BookOpen, ArrowUpRight } from "lucide-react";
type Item = {
  group: string;
  question: string;
  answer: string;
  links: { label: string; url: string }[];
};
export function QuestionBank({
  request,
  ask,
  disabled,
}: {
  request: (path: string, body?: unknown) => Promise<Response>;
  ask: (q: string) => void;
  disabled: boolean;
}) {
  const [open, toggle] = useState(false),
    [items, load] = useState<Item[]>([]),
    [group, pick] = useState("Profile"),
    [term, search] = useState(""),
    [error, warn] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    if (!open || items.length) return;
    let live = true;
    warn(false);
    request("/api/questions")
      .then((r) => r.json())
      .then((data) => {
        if (live) load(data);
      })
      .catch(() => {
        if (live) warn(true);
      });
    return () => {
      live = false;
    };
  }, [open, request, attempt, items.length]);
  const filtered = items.filter(
    (i) =>
      i.group === group &&
      i.question.toLowerCase().includes(term.trim().toLowerCase()),
  );
  return (
    <div className="bank">
      <button
        className="bankToggle"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <BookOpen size={18} />
        Interview questions <span>HR & aptitude {open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="bankBody">
          {error ? (
            <button onClick={() => retry(attempt + 1)}>
              Retry loading questions
            </button>
          ) : !items.length ? (
            <p role="status">Loading questions…</p>
          ) : (
            <>
              <div className="chips">
                {Array.from(new Set(items.map((i) => i.group))).map((g) => (
                  <button
                    key={g}
                    aria-pressed={g === group}
                    onClick={() => {
                      pick(g);
                      search("");
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <p>
                {group === "Aptitude"
                  ? "Practice problems use hypothetical figures. Project links give context for each exercise."
                  : "Explore documented examples. Personal questions without a confirmed answer include a suggested follow-up."}
              </p>
              <label>
                Search {group.toLowerCase()} questions{" "}
                <input
                  type="search"
                  value={term}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <small aria-live="polite">
                {filtered.length} of {items.length} questions
              </small>
              <div className="bankList">
                {filtered.map((i) => (
                  <details key={i.question}>
                    <summary>{i.question}</summary>
                    <p>{i.answer}</p>
                    <div className="bar">
                      {i.links.map((l) => (
                        <a
                          key={l.url}
                          href={l.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {l.label}
                          <ArrowUpRight size={13} />
                        </a>
                      ))}
                      <button
                        disabled={disabled}
                        onClick={() => ask(i.question)}
                      >
                        Ask in chat
                      </button>
                    </div>
                  </details>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
