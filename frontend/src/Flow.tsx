import { useState, useEffect } from "react";
export function Flow({
  steps,
  stage,
  setStage,
}: {
  steps: string[];
  stage: number;
  setStage: (n: number) => void;
}) {
  const [playing, play] = useState(false),
    [speed, rate] = useState(1),
    [zoom, scale] = useState(1);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (stage === steps.length - 1) play(false);
      else setStage(stage + 1);
    }, 2600 / speed);
    return () => clearTimeout(timer);
  }, [playing, stage, speed, setStage, steps.length]);
  return (
    <>
      <div className="chips">
        <button
          aria-pressed={playing}
          onClick={() => {
            if (!playing && stage === steps.length - 1) setStage(0);
            play(!playing);
          }}
        >
          {playing ? "Pause steps" : "Play steps"}
        </button>
        <button onClick={() => rate(speed === 2 ? 0.5 : speed * 2)}>
          {speed}× speed
        </button>
        <button onClick={() => scale(zoom === 1 ? 1.5 : 1)}>
          {zoom === 1 ? "Zoom in" : "Reset zoom"}
        </button>
      </div>
      <div className="diagram">
        <svg
          viewBox={`0 0 ${steps.length * 110} 94`}
          style={{ width: zoom * 100 + "%" }}
          aria-label="Architecture walkthrough"
          role="img"
        >
          {steps.map((s, i) => (
            <g
              key={s}
              transform={`translate(${i * 110 + 55} 36)`}
              onClick={() => {
                play(false);
                setStage(i);
              }}
            >
              {i !== steps.length - 1 && (
                <path
                  d="M20 0H90"
                  fill="none"
                  stroke={stage >= i ? "var(--accent)" : "var(--line)"}
                  strokeWidth="2"
                  className={stage === i ? "flowing" : ""}
                />
              )}
              <circle
                r="21"
                fill={i === stage ? "var(--accent)" : "var(--panel)"}
                stroke="var(--line)"
              />
              <text
                y="5"
                textAnchor="middle"
                fill={i === stage ? "var(--panel)" : "var(--ink)"}
              >
                {i + 1}
              </text>
              <text textAnchor="middle" fontSize="12" y="44" fill="var(--ink)">
                {s.slice(0, 14)}
                {s.length > 14 ? "…" : ""}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </>
  );
}
