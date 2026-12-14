import { Voice } from "./Voice";
import { Orb } from "./Orb";
import { useEffect } from "react";
import { useState } from "react";
type Round = {
  question: string;
  feedback: string;
  followup: string;
  engine: string;
};
export function Interview({
  project,
  role,
  start,
  request,
}: {
  project: string;
  role: string;
  start: string;
  request: (path: string, body: unknown) => Promise<Response>;
}) {
  const [log, save] = useState<Round[]>([]),
    [answer, type] = useState(""),
    [ai, allow] = useState(false),
    [busy, wait] = useState(false);
  const [focus, setFocus] = useState(false),
    [listening, listen] = useState(false),
    [lang, language] = useState("en-IN"),
    [time, tick] = useState(0),
    [running, run] = useState(false);
  useEffect(() => {
    if (!running || busy || log.length === 3) return;
    const timer = setInterval(() => tick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [running, busy, log.length]);
  const question = log.at(-1)?.followup || start;
  async function submit() {
    wait(true);
    const evidence = /test|measure|benchmark|metric|latency|\d/i.test(answer),
      trade = /instead|because|cost|trade|however/i.test(answer);
    let round = {
      question,
      engine: ai ? "Local guide · AI unavailable" : "Local guide",
      feedback:
        answer.trim().length < 60
          ? "Describe one specific action and the outcome."
          : !evidence
            ? "Add a reproducible check or a measurement."
            : !trade
              ? "Explain what you gave up in exchange."
              : "Check that a teammate could reproduce your result.",
      followup: log.length
        ? "What could invalidate that result, and how would you catch it?"
        : evidence
          ? "Which alternative would you try with half the available resources?"
          : "Which test would distinguish success from a plausible mistake?",
    };
    if (ai)
      try {
        const result = await (
          await request("/api/interview", { project, role, question, answer })
        ).json();
        round = { ...round, ...result, engine: "AI practice feedback" };
      } catch {
        /* keep local prompts */
      }
    save([...log, round]);
    type("");
    wait(false);
  }
  return (
    <div className="interview" data-focus={focus}>
      <div className="chips">
        <Orb
          small
          state={listening ? "listening" : busy ? "thinking" : "idle"}
        />
        <button aria-pressed={focus} onClick={() => setFocus(!focus)}>
          {focus ? "Exit focus" : "Focus mode"}
        </button>
        <button onClick={() => run(!running)} disabled={log.length === 3}>
          {running ? "Pause timer" : "Start timer"} · {Math.floor(time / 60)}:
          {String(time % 60).padStart(2, "0")}
        </button>
      </div>
      <progress max={3} value={log.length} aria-label="Practice progress" />
      <h3>Practice interview · {Math.min(3, log.length + 1)}/3</h3>
      {log.map((r, i) => (
        <article key={i}>
          <small>
            {i + 1} · {r.engine}
          </small>
          <p>{r.question}</p>
          <strong>{r.feedback}</strong>
        </article>
      ))}
      {log.length < 3 ? (
        <>
          {log.length > 0 && <p>{question}</p>}
          {!busy && (
            <Voice
              language={lang}
              change={language}
              listening={listening}
              setListening={listen}
              append={(s) => type((a) => (a + " " + s).trim().slice(0, 1400))}
            />
          )}
          <textarea
            maxLength={1400}
            disabled={busy}
            aria-label="Practice answer"
            placeholder="Explain your approach…"
            value={answer}
            onChange={(e) => type(e.target.value)}
          />
          <label>
            <input
              type="checkbox"
              checked={ai}
              disabled={busy}
              onChange={(e) => allow(e.target.checked)}
            />{" "}
            Send practice answers to Groq for AI coaching
          </label>
          <p>
            <small>
              Local prompts use simple keyword cues. Leave out personal details.
              Changing projects or interview modes resets practice.
            </small>
          </p>
          <button
            className="primary"
            disabled={busy || listening || !answer.trim()}
            onClick={submit}
          >
            {busy ? "Reviewing…" : "Review answer"}
          </button>
        </>
      ) : (
        <p>
          Session complete. Use the three notes above to refine your answers.
        </p>
      )}
      {!!log.length && (
        <button
          disabled={busy}
          onClick={() => {
            save([]);
            tick(0);
            run(false);
            type("");
            allow(false);
          }}
        >
          Restart practice
        </button>
      )}
    </div>
  );
}
