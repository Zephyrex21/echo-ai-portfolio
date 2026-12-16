import { tracks, rank } from "./Focus";
import { useState, useRef } from "react";
import type { Project } from "./Project";
import { Choice } from "./Choice";
export function Graph({ cards }: { cards: Project[] }) {
  const [node, pick] = useState("Python"),
    [yaw, turn] = useState(0),
    [pitch, tilt] = useState(0.16);
  const [expanded, expand] = useState(false),
    [flat, flatten] = useState(false),
    [search, find] = useState("");

  const drag = useRef<number[] | null>(null);
  const [role, choose] = useState("General");
  const skills = [...new Set(cards.flatMap((c) => c.skills))].sort();
  const project = cards.find((c) => c.name === node);
  const edges = project
    ? [...project.skills].sort(
        (a, b) =>
          Number(tracks[role].includes(b)) - Number(tracks[role].includes(a)),
      )
    : rank(cards, role)
        .filter((c) => c.skills.includes(node))
        .map((c) => c.name);
  const points = edges
    .map((name, i) => {
      const y = 1 - (2 * (i + 0.5)) / edges.length,
        r = Math.sqrt(1 - y * y),
        angle = i * 2.4 + yaw + 0.9,
        x = r * Math.cos(angle),
        z = r * Math.sin(angle),
        v = y * Math.cos(pitch) - z * Math.sin(pitch),
        d = y * Math.sin(pitch) + z * Math.cos(pitch),
        scale = 3 / (3 - d);
      return {
        name,
        i,
        x: flat
          ? 220 + 150 * Math.cos((2 * Math.PI * i) / edges.length)
          : 220 + 154 * x * scale,
        y: flat
          ? 180 + 140 * Math.sin((2 * Math.PI * i) / edges.length)
          : 180 + 137 * v * scale,
        d,
        scale: flat ? 1 : scale,
      };
    })
    .sort((a, b) => a.d - b.d);
  return (
    <section
      className={"labPanel constellation" + (expanded ? " enlarged" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") expand(false);
      }}
    >
      <div className="chips">
        <button aria-pressed={flat} onClick={() => flatten(!flat)}>
          {flat ? "Perspective view" : "Flat view"}
        </button>
        <button onClick={() => expand(!expanded)}>
          {expanded ? "Exit full screen" : "Full screen"}
        </button>
      </div>
      <input
        type="search"
        placeholder="Find a skill or project"
        aria-label="Find a connection"
        value={search}
        onChange={(e) => find(e.target.value)}
      />
      {search && (
        <div className="chips">
          {[...skills, ...cards.map((c) => c.name)]
            .filter((s) => s.toLowerCase().includes(search.toLowerCase()))
            .slice(0, 6)
            .map((s) => (
              <button
                key={s}
                onClick={() => {
                  pick(s);
                  find("");
                }}
              >
                {s}
              </button>
            ))}
        </div>
      )}
      <h3>Skill graph</h3>
      <Choice
        label="Graph role"
        value={role}
        options={Object.keys(tracks)}
        onChange={(r) => {
          choose(r);
          pick(tracks[r].find((s) => skills.includes(s)) || "Python");
        }}
      />
      <small>Role focus orders related work by skill overlap.</small>
      <p>
        Drag or use arrow keys to rotate. Select a numbered connection to follow
        a skill or project.
      </p>
      <Choice
        label="Graph center"
        options={[...skills, ...cards.map((c) => c.name)]}
        value={node}
        onChange={pick}
      />
      <div className="labPair graph">
        <svg
          viewBox="0 0 440 360"
          role="group"
          tabIndex={0}
          aria-label="Rotate connections"
          onPointerDown={(e) => {
            drag.current = [e.clientX, e.clientY, yaw, pitch];
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current) {
              const [x, y, u, v] = drag.current;
              turn(u + (e.clientX - x) * 0.014);
              tilt(v + (e.clientY - y) * 0.014);
            }
          }}
          onPointerUp={(e) => {
            const start = drag.current;
            drag.current = null;
            if (
              start &&
              Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 6
            ) {
              const name = document
                .elementFromPoint(e.clientX, e.clientY)
                ?.closest("g")
                ?.getAttribute("data-node");
              if (name && edges.includes(name)) pick(name);
            }
          }}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            if (!e.key.startsWith("Arrow")) return;
            e.preventDefault();
            turn(
              yaw +
                (e.key === "ArrowRight"
                  ? 0.24
                  : e.key === "ArrowLeft"
                    ? -0.24
                    : 0),
            );
            tilt(
              pitch +
                (e.key === "ArrowDown"
                  ? 0.24
                  : e.key === "ArrowUp"
                    ? -0.24
                    : 0),
            );
          }}
        >
          {[55, 100, 150].map((r) => (
            <circle
              key={r}
              cx="220"
              cy="180"
              r={r}
              fill="none"
              stroke="var(--line)"
            />
          ))}
          {points.map((p) => (
            <path
              key={p.name}
              d={`M220 180 Q${(220 + p.x) / 2 + 24} ${(180 + p.y) / 2 - 20} ${p.x} ${p.y}`}
              fill="none"
              stroke="var(--accent)"
              className="flowing"
              opacity={flat ? 0.6 : 0.54 + p.d * 0.26}
            />
          ))}
          <defs>
            <radialGradient id="star">
              <stop stopColor="#fff" />
              <stop offset=".36" stopColor="#e3a5ff" />
              <stop offset="1" stopColor="#7644e5" />
            </radialGradient>
          </defs>
          <circle
            cx={220}
            cy={180}
            r={23}
            fill="url(#star)"
            style={{ filter: "drop-shadow(0 0 15px #a377ec)" }}
          />
          {points.map((p) => (
            <g
              data-node={p.name}
              key={p.name}
              transform={`translate(${p.x},${p.y}) scale(${p.scale})`}
            >
              <title>{p.name}</title>
              <circle r="16" fill="var(--ink)" />
              <text fill="var(--bg)" textAnchor="middle" y={5}>
                {p.i + 1}
              </text>
            </g>
          ))}
        </svg>
        <div>
          <strong>
            {node} · {edges.length} connections
          </strong>
          {project && (
            <p>
              {project.value} <br />
              {project.flow?.join(" → ")} <br />
              {project.analysis}{" "}
              <a href={project.links[0].url} target="_blank" rel="noreferrer">
                Source ↗
              </a>
            </p>
          )}
          <div className="chips">
            {edges.map((s, i) => (
              <button key={s} onClick={() => pick(s)}>
                {i + 1} · {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
