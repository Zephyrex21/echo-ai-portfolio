import { useRef, useState, useEffect } from "react";
import { ArrowUpRight, Timer } from "lucide-react";
import type { Profile } from "./Recruiter";
import type { Project } from "./Project";
import { Artwork } from "./Artwork";
import { ProjectLinks } from "./Preview";

const lengths = [30, 120, 300];
const names = [
  "Quick introduction",
  "Engineering showcase",
  "Technical deep dive",
];
export function Guided({
  profile,
  portfolio,
  focus,
}: {
  profile: Profile;
  portfolio: Project[];
  focus: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [path, select] = useState(0),
    [pos, set] = useState(0),
    [auto, play] = useState(false);
  const scenes = path === 0 ? [profile, ...portfolio.slice(0, 1)] : portfolio;
  const current = scenes[pos % scenes.length];
  const intro = current === profile;
  const duration = lengths[path] / scenes.length;
  useEffect(() => {
    if (!auto) return;
    function stop() {
      if (document.hidden) play(false);
    }
    document.addEventListener("visibilitychange", stop);
    const timer = setTimeout(() => {
      if (pos + 1 >= scenes.length) play(false);
      else set(pos + 1);
    }, duration * 1000);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [pos, duration, auto, scenes.length]);
  if (!portfolio.length) return null;
  function move(n: number) {
    play(false);
    set(n);
    dialog.current?.scrollTo(0, 0);
  }
  return (
    <section className="paths6">
      <div className="bar">
        <strong>Choose your reading time</strong>
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.linkedin.com/in/saurabh-raj-shekhar/"
        >
          Contact Saurabh <ArrowUpRight size={14} />
        </a>
      </div>
      <div className="pathList">
        {names.map((name, i) => (
          <button
            key={name}
            onClick={() => {
              select(i);
              move(0);
              dialog.current?.showModal();
            }}
          >
            <small>
              <Timer size={14} /> {["30 sec", "2 min", "5 min"][i]}
            </small>
            {name}
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="sheet guided6"
        aria-label="Recruiter journey"
        onClose={() => play(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" && pos) move(pos - 1);
          if (e.key === "ArrowRight" && pos + 1 < scenes.length) move(pos + 1);
        }}
      >
        <div className="bar">
          <small>
            {names[path]} · {focus}
          </small>
          <button onClick={() => dialog.current?.close()}>Close journey</button>
        </div>
        <progress
          aria-label="Journey progress"
          value={pos + 1}
          max={scenes.length}
        />
        <article key={pos}>
          {!intro && <Artwork id={current.id} />}
          <h2>{current.name}</h2>
          <p>
            {path === 0 && !intro
              ? current.value.split(". ")[0] + "."
              : current.value}
          </p>
          {intro ? (
            <p>{current.skills.slice(0, 6).join(" · ")}</p>
          ) : (
            <>
              <ProjectLinks project={current} />
              {path > 0 && <p>{current.skills.join(" · ")}</p>}
              {path === 2 && (
                <>
                  <h3>Architecture</h3>
                  <ol>
                    {current.flow?.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  <p>{current.analysis}</p>
                  <p>{current.limitation}</p>
                  {current.links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {l.label} ↗{" "}
                    </a>
                  ))}
                </>
              )}
            </>
          )}
        </article>
        <div className="chips">
          <button disabled={!pos} onClick={() => move(pos - 1)}>
            Back
          </button>
          <button
            aria-pressed={auto}
            onClick={() => {
              if (!auto && pos === scenes.length - 1) set(0);
              play(!auto);
            }}
          >
            {auto ? "Pause journey" : "Auto advance"}
          </button>
          <button
            onClick={() =>
              pos === scenes.length - 1
                ? dialog.current?.close()
                : move(pos + 1)
            }
          >
            {pos === scenes.length - 1 ? "Finish" : "Continue"}
          </button>
        </div>
        <small>
          With auto advance, each stop lasts about {Math.round(duration)}{" "}
          seconds.
        </small>
      </dialog>
    </section>
  );
}
