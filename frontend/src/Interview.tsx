import { Review, follow, cues } from "./Review";
import { Listen } from "./Speech";
import { download } from "./Workspace";
import { Voice } from "./Voice";
import { Orb } from "./Orb";
import { useEffect } from "react";
import { useState } from "react";
type Round = {
  question: string;
  response: string;
  seconds: number;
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
  const [guide, help] = useState(false);
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const question = log.at(-1)?.followup || start;
  async function submit() {
    wait(true);
    const evidence = /test|measure|benchmark|metric|latency|\d/i.test(answer),
      trade = /instead|because|cost|trade|however/i.test(answer);
    let round = {
      question,
      response: answer.trim(),
      seconds: time - log.reduce((t, r) => t + r.seconds, 0),
      engine: ai ? "Local guide · AI unavailable" : "Local guide",
      feedback:
        answer.trim().length < 60
          ? "Describe one specific action and the outcome."
          : !evidence
            ? "Add a reproducible check or a measurement."
            : !trade
              ? "Explain what you gave up in exchange."
              : "Check that a teammate could reproduce your result.",
      followup: follow(answer, role, log.length),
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
          <details>
            <summary>
              Your answer · {r.response.split(/\s+/).length} words
              {r.seconds ? " · " + r.seconds + "s timed" : ""}
            </summary>
            <p>{r.response}</p>
          </details>
          <strong>{r.feedback}</strong>
          <Review answer={r.response} />
          {!busy && (
            <button
              onClick={() => {
                save(log.slice(0, i));
                type(r.response);
                tick(log.slice(0, i).reduce((n, x) => n + x.seconds, 0));
                run(false);
              }}
            >
              Retry from round {i + 1} · replace later answers
            </button>
          )}
        </article>
      ))}
      {log.length < 3 ? (
        <>
          {log.length > 0 && <p>{question}</p>}
          <div className="chips">
            <Listen
              text={question}
              label="Hear question"
              disabled={busy || listening}
            />
            <button aria-pressed={guide} onClick={() => help(!guide)}>
              Answer guide
            </button>
          </div>
          {guide && (
            <ol className="answerGuide">
              {(role === "Systems"
                ? [
                    "Define the constraint",
                    "Compare two designs",
                    "Explain how to measure the trade-off",
                  ]
                : role === "Recruiter"
                  ? [
                      "Explain the problem",
                      "Describe your own contribution",
                      "Give an outcome you can verify",
                    ]
                  : [
                      "Name the approach",
                      "Explain one decision",
                      "Show a test or edge case",
                    ]
              ).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          )}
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
          <small className="lineCount">
            {words} words · {Math.ceil((words * 60) / 130)}s at 130 words/min ·{" "}
            {answer.length}/1400
          </small>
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
              Answers stay in this session unless you opt into coaching or
              download notes. Browser dictation may use remote speech services.
              Leave out personal details. Changing projects or interview modes
              resets practice.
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
        <div className="sessionSummary">
          <p>Session complete. Review your answers and coaching notes above.</p>
          <p>
            Next practice goal ·{" "}
            {cues(log.map((r) => r.response).join(" ")).find((c) => !c.hit)
              ?.tip || "Repeat the exercise with a less familiar project."}
          </p>
          <strong>
            {log.reduce((n, r) => n + r.response.split(/\s+/).length, 0)} words
            · {time}s timed
          </strong>
          <button
            className="primary"
            onClick={() =>
              download(
                "ECHO-practice",
                log
                  .map((r, i) =>
                    [
                      role + " · Round " + (i + 1),
                      r.question,
                      r.response,
                      r.engine,
                      r.feedback,
                      ...cues(r.response)
                        .filter((c) => !c.hit)
                        .map((c) => c.tip),
                    ].join("\n\n"),
                  )
                  .join("\n\n———\n\n"),
              )
            }
          >
            Download practice notes
          </button>
        </div>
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
