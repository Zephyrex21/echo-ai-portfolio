import { useEffect, useRef, useState } from "react";
import { CirclePlay, Pause, Play, X, RotateCcw } from "lucide-react";
import { Artwork } from "./Artwork";
import { Orb } from "./Orb";
import type { Profile } from "./Recruiter";
import type { Project } from "./Project";
const stops = [0, 8, 18, 24, 30, 36, 45, 53];
const titles = [
  "Introduction",
  "Education",
  "Analytics",
  "Retrieval",
  "Sharing",
  "Skills",
  "Milestones",
  "Next steps",
];
export function Tour({
  profile,
  cards,
  navigate,
}: {
  profile?: Profile;
  cards: Project[];
  navigate: (i: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [seconds, seek] = useState(0),
    [running, run] = useState(false);
  const index = stops.filter((s) => s <= seconds).length - 1;
  const work = cards.filter((c) => c.featured)[index - 2];
  const facts =
    profile?.facts.filter((f) => ["cgpa", "dsa"].includes(f.id)) || [];
  const title =
    work?.name ||
    [
      "Saurabh Raj Shekhar",
      "Computer Science & Data Science",
      "",
      "",
      "",
      "From models to interfaces",
      "Problem solving",
      "Continue exploring",
    ][index];
  const caption = [
    "Saurabh is a computer science and data science student in Delhi. His work connects applied AI with browser tools for analysing data and checking sources.",
    "He is pursuing a B.Tech at Netaji Subhas University of Technology in Delhi, from 2024 to 2028. Graduation is expected in 2028.",
    "Ask a question about a CSV. DuckDB runs SQL and Pyodide runs Python locally in the browser.",
    "The assistant searches by meaning and exact words, then checks its answer against citations.",
    "Short tokens share files. Optional browser encryption also protects filenames and file types.",
    "Python and SQL power data analysis in the browser. React and TypeScript bring the results to the screen. His portfolio also lists C++, Git and Playwright.",
    facts.map((f) => f.value).join(" "),
    "Review how Saurabh’s work fits a role, check the source code or ask ECHO to compare his data analysis and retrieval projects.",
  ][index];
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => seek((t) => Math.min(60, t + 1)), 1000);
    const pause = () => {
      if (document.hidden) run(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [running]);
  useEffect(() => {
    if (seconds === 60) run(false);
  }, [seconds]);
  function close() {
    run(false);

    ref.current?.close();
  }
  return (
    <>
      <button
        className="tourLaunch"
        disabled={!profile || cards.filter((c) => c.featured).length < 3}
        onClick={() => {
          seek(0);
          run(!matchMedia("(prefers-reduced-motion: reduce)").matches);
          ref.current?.showModal();
        }}
      >
        <CirclePlay size={16} />
        Meet Saurabh · 60s
      </button>
      <dialog
        className="sheet tour"
        aria-label="Meet Saurabh"
        ref={ref}
        onClose={() => {
          run(false);
        }}
      >
        <div className="bar">
          <strong>
            {String(index + 1).padStart(2, "0")} · {titles[index]}
          </strong>
          <button aria-label="Close tour" onClick={close}>
            <X />
          </button>
        </div>
        <div className="scene" key={index}>
          {work ? (
            <Artwork id={work.id} />
          ) : index === 5 ? (
            <div className="chips">
              {profile?.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          ) : index === 6 ? (
            <div className="chips">
              {facts.map((f) => (
                <a
                  key={f.id}
                  href={f.links[0].url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {f.name} ↗
                </a>
              ))}
            </div>
          ) : (
            <Orb state={running ? "responding" : "idle"} />
          )}
          <h2>{title}</h2>
          <p>{caption}</p>
          {index === 0 && <small>NSUT · Class of 2028 · Delhi</small>}
          {index === 1 && (
            <small>{facts.find((f) => f.id === "cgpa")?.value}</small>
          )}
          {work && (
            <>
              <small>{work.skills.slice(0, 5).join(" · ")}</small>
              <details
                onToggle={(e) => {
                  if (e.currentTarget.open) run(false);
                }}
              >
                <summary>Technical details</summary>
                <p>{work.value}</p>
              </details>
            </>
          )}
          {index === 5 && (
            <button
              onClick={() => {
                close();
                navigate(1);
              }}
            >
              Explore project evidence
            </button>
          )}
          {work && (
            <div className="tourSteps">
              {work.flow?.slice(0, 4).map((step, i) => (
                <small
                  key={step}
                  aria-current={
                    Math.min(
                      3,
                      Math.floor(((seconds - stops[index]) * 4) / 6),
                    ) === i
                      ? "step"
                      : undefined
                  }
                >
                  {step}
                </small>
              ))}
            </div>
          )}
          {work && (
            <a target="_blank" rel="noreferrer" href={work.links[0].url}>
              Inspect source ↗
            </a>
          )}
          {index === 7 && (
            <div className="chips">
              <button
                onClick={() => {
                  close();
                  navigate(4);
                }}
              >
                Open brief
              </button>
              <button
                onClick={() => {
                  close();
                  navigate(0);
                  document.querySelector("textarea")?.focus();
                }}
              >
                Ask a question
              </button>
              {profile?.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="chapters">
          {stops.map((s, i) => (
            <button
              key={s}
              aria-label={"Go to " + titles[i]}
              title={titles[i]}
              aria-current={i === index ? "step" : undefined}
              onClick={() => seek(s)}
            >
              <span
                style={{
                  width:
                    Math.max(
                      0,
                      Math.min(
                        100,
                        (100 * (seconds - s)) / ((stops[i + 1] || 60) - s),
                      ),
                    ) + "%",
                }}
              />
            </button>
          ))}
        </div>
        <div className="bar">
          <button
            aria-label={
              running
                ? "Pause tour"
                : seconds === 60
                  ? "Replay tour"
                  : "Play tour"
            }
            onClick={() => {
              if (seconds === 60) seek(0);
              run(!running);
            }}
          >
            {running ? <Pause /> : seconds === 60 ? <RotateCcw /> : <Play />}
          </button>
          <small>{seconds}s / 60s</small>
          <button disabled={!index} onClick={() => seek(stops[index - 1])}>
            Back
          </button>
          <button
            onClick={() => (index === 7 ? close() : seek(stops[index + 1]))}
          >
            {index === 7 ? "Finish" : "Next"}
          </button>
        </div>
      </dialog>
    </>
  );
}
