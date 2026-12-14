import { useState, useEffect, useRef } from "react";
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
  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const [expanded, expand] = useState(false);
  useEffect(() => {
    const el = canvas.current;
    if (el)
      el.scrollLeft =
        (el.scrollWidth * (stage + 0.5)) / steps.length - el.clientWidth / 2;
  }, [stage, zoom, steps.length, expanded]);
  useEffect(() => {
    if (!playing) return;
    const pause = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", pause);
    const timer = setTimeout(() => {
      if (stage === steps.length - 1) play(false);
      else setStage(stage + 1);
    }, 2600 / speed);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [playing, stage, speed, setStage, steps.length]);
  return (
    <div
      className={expanded ? "mapView largeMap" : "mapView"}
      onKeyDown={(e) => {
        if (!expanded) return;
        if (e.key === "Escape") {
          e.preventDefault();
          expand(false);
        }
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.stopPropagation();
          play(false);
          setStage(
            Math.max(
              0,
              Math.min(
                steps.length - 1,
                stage + (e.key === "ArrowRight" ? 1 : -1),
              ),
            ),
          );
        }
      }}
    >
      <div className="chips">
        <button
          onClick={(e) => {
            e.currentTarget.closest("dialog")?.scrollTo(0, 0);
            expand(!expanded);
          }}
        >
          {expanded ? "Exit canvas" : "Expand canvas"}
        </button>
        <button
          disabled={stage === 0}
          onClick={() => {
            play(false);
            setStage(stage - 1);
          }}
        >
          Previous stage
        </button>
        <button
          disabled={stage === steps.length - 1}
          onClick={() => {
            play(false);
            setStage(stage + 1);
          }}
        >
          Next stage
        </button>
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
      <div
        className="diagram"
        ref={canvas}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse")
            drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !e.buttons) return;
          if (Math.abs(e.clientX - d.x) > 5) {
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.scrollLeft = d.left + d.x - e.clientX;
          }
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <svg
          viewBox={`0 0 ${steps.length * 110} 94`}
          style={{ width: zoom * 100 + "%" }}
          aria-label="Architecture walkthrough"
          role="img"
        >
          {steps.map((s, i) => (
            <g
              key={s}
              className={playing && stage === i ? "sending" : ""}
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
              {i < steps.length - 1 && (
                <circle
                  className="packet"
                  cx="24"
                  cy="0"
                  r="4"
                  fill="var(--accent)"
                  style={{ animationDuration: 2600 / speed + "ms" }}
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
      <div className="stageFocus" aria-live="polite">
        <small>
          Stage {stage + 1} of {steps.length}
        </small>
        <strong>{steps[stage]}</strong>
        {stage > 0 && <small>Input from {steps[stage - 1]} · </small>}
        {steps[stage + 1] && <small>Next · {steps[stage + 1]}</small>}
      </div>
    </div>
  );
}
