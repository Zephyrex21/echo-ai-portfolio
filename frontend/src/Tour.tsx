import {neural,narrate} from "./Speech";
import { useEffect, useRef, useState } from "react";
import { CirclePlay, Pause, Play, X, RotateCcw, Volume2 } from "lucide-react";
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
    [running, run] = useState(false),
    [audio, sound] = useState(false);
  const [message,warn]=useState("");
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
  const caption =
    work?.value.split(". ")[0] ||
    [
      "Explore Saurabh’s work in applied AI, data analysis and full-stack engineering.",
      "B.Tech at NSUT, Delhi · 2024–2028, with graduation expected in 2028.",
      "",
      "",
      "",
      "Follow a technology from the portfolio to the projects where it appears.",
      facts.map((f) => f.value.split(". ")[0]).join(". "),
      "Open the recruiter brief or ask ECHO a question about a project.",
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
  useEffect(() => {
    if (!running || !audio || !(neural("en-IN") || "speechSynthesis" in window)) return;
    warn("");
    return narrate(title+". "+caption,"en-IN",()=>{},error=>{warn(error);sound(false)});
  }, [index, running, audio, title, caption]);
  function close() {
    run(false);
    sound(false);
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
          sound(false);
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
            <Orb state={running ? "speaking" : "idle"} />
          )}
          <h2>{title}</h2>
          <p>{caption}</p>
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
        {message&&<small role="status">{message}</small>}<div className="chapters">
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
          {(neural("en-IN") || "speechSynthesis" in window) && (
            <button
              aria-label="Narration"
              aria-pressed={audio}
              onClick={() => sound(!audio)}
            >
              <Volume2 size={17} />
              {neural("en-IN")?"Ishita · Sarvam AI · ":""}{audio ? "On" : "Off"}
            </button>
          )}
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
