import { useState } from "react";
import type { Project } from "./Project";
import { ProjectIcon } from "./Identity";
import { ArrowUpRight } from "lucide-react";

const orders = [
  ["North", 120, 3],
  ["West", 90, 5],
  ["South", 145, 2],
  ["North", 60, 4],
  ["West", 170, 2],
  ["South", 85, 3],
] as const;
function Analyst() {
  const [question, ask] = useState("Which region has the highest revenue?");
  const units = /units?|quantity|items?/i.test(question);
  const average = /average|mean|avg/i.test(question);
  const lowest = /least|lowest|smallest/i.test(question);
  const known = units || /sales|revenue|income/i.test(question);
  const field = units ? "units" : "revenue";
  const totals = Array.from(new Set(orders.map((r) => r[0])))
    .map((region) => {
      const rows = orders.filter((r) => r[0] === region);
      return {
        region,
        value:
          rows.reduce((n, r) => n + r[units ? 2 : 1], 0) /
          (average ? rows.length : 1),
      };
    })
    .sort((a, b) => (lowest ? 1 : -1) * (a.value - b.value));
  return (
    <>
      <h3>Query six sample orders</h3>
      <p>
        Ask for the highest or lowest total or average by region. A local parser
        maps the metric and operation to a query. JavaScript computes its
        equivalent.
      </p>
      <input
        aria-label="Sales question"
        value={question}
        onChange={(e) => ask(e.target.value)}
      />
      <div className="chips">
        {["Highest revenue", "Lowest average sales", "Most units"].map((t) => (
          <button key={t} onClick={() => ask(t)}>
            {t}
          </button>
        ))}
      </div>
      {known ? (
        <>
          <pre>
            {"SELECT region, " +
              (average ? "AVG" : "SUM") +
              "(" +
              field +
              ") AS result\nFROM orders GROUP BY region ORDER BY result " +
              (lowest ? "ASC" : "DESC")}
          </pre>
          <div className="bars">
            {totals.map((t) => (
              <div key={t.region}>
                {t.region}
                <span>
                  <i
                    style={{
                      width:
                        (100 * t.value) /
                          Math.max(...totals.map((r) => r.value)) +
                        "%",
                    }}
                  />
                </span>
                <b>{t.value}</b>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p role="status">Try a question about sales or units.</p>
      )}
      <details>
        <summary>Inspect sample data</summary>
        <pre>
          {[
            "region, revenue, units",
            ...orders.map((row) => row.join(", ")),
          ].join("\n")}
        </pre>
      </details>
    </>
  );
}
const words = (s: string) =>
  new Set(
    s
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter(
        (w) =>
          w.length > 2 &&
          ![
            "the",
            "what",
            "which",
            "how",
            "can",
            "for",
            "with",
            "and",
            "does",
          ].includes(w),
      ) ?? [],
  );
function Retriever({ cards }: { cards: Project[] }) {
  const [query, search] = useState("What uses SQL in a browser?");
  const [hybrid, blend] = useState(true);
  const terms = words(query);
  const concepts = [
    "csv spreadsheet tabular tables",
    "browser client web",
    "rag retrieval citations search",
    "encrypted encryption sharing privacy",
    "sql query database",
    "vision predictions image",
  ];
  const vec = (s: Set<string>) =>
    concepts.map((group) => group.split(" ").some((t) => s.has(t)));
  const a = vec(terms);
  const ranked = cards.map((p) => {
    const tokens = words(p.name + " " + p.value + " " + p.skills.join(" "));
    const b = vec(tokens),
      overlap = [...terms].filter((t) => tokens.has(t));
    const similarity =
      a.filter((v, i) => v && b[i]).length /
      Math.sqrt(
        Math.max(1, a.filter(Boolean).length * b.filter(Boolean).length),
      );
    const score = overlap.length / Math.max(1, terms.size);
    return { p, overlap, similarity, score };
  });
  const order = (key: "score" | "similarity") =>
    ranked.filter((r) => r[key] > 0).sort((x, y) => y[key] - x[key]);
  const lexical = order("score"),
    semantic = order("similarity");
  const contribution = (rank: number) => (rank < 0 ? 0 : 1 / (61 + rank));
  const results = ranked
    .map((r) => ({
      ...r,
      total: hybrid
        ? contribution(lexical.indexOf(r)) + contribution(semantic.indexOf(r))
        : r.score,
    }))
    .filter((r) => r.total > 0)
    .sort((x, y) => y.total - x.total)
    .slice(0, 3);
  return (
    <>
      <h3>Retrieve a supporting passage</h3>
      <p>
        Search the public project descriptions. Blend exact terms and six
        example concepts with reciprocal rank fusion, or use only exact terms.
      </p>
      <input
        aria-label="Search passages"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <label>
        <input
          type="checkbox"
          checked={hybrid}
          onChange={() => blend(!hybrid)}
        />
        Hybrid ranking
      </label>
      {results.map(({ p, overlap, total, similarity }, i) => (
        <article key={p.id}>
          <a href={p.links[0].url} target="_blank" rel="noreferrer">
            [{i + 1}] {p.name} <ArrowUpRight size={14} />
          </a>
          <small>
            {hybrid ? "Fusion" : "Term coverage"} {total.toFixed(4)} · Cosine{" "}
            {similarity.toFixed(2)} · {overlap.join(", ") || "No exact terms"}
          </small>
          <p>{p.value}</p>
        </article>
      ))}
      {!results.length && <p>No evidence found. Try “spreadsheet”.</p>}
    </>
  );
}
function Sharing() {
  const [privateFile, lock] = useState(true),
    [encrypted, encrypt] = useState(true),
    [identity, sign] = useState(false),
    [key, unlock] = useState(false),
    [active, share] = useState(true);
  const access = active && (!privateFile || identity);
  return (
    <>
      <h3>Who can read the file?</h3>
      <p>
        Illustrative sharing rules for a fictional file. No uploads, real tokens
        or cryptographic operations.
      </p>
      <h4>Sender · report.pdf</h4>
      <label>
        <input
          type="checkbox"
          checked={privateFile}
          onChange={() => lock(!privateFile)}
        />
        Restrict access to invited users
      </label>
      <label>
        <input
          type="checkbox"
          checked={encrypted}
          onChange={() => encrypt(!encrypted)}
        />
        Encrypt contents
      </label>
      <button onClick={() => share(!active)}>
        {active ? "Revoke link" : "Issue new link"}
      </button>
      <h4>Recipient</h4>
      <label>
        <input
          type="checkbox"
          checked={identity}
          onChange={() => sign(!identity)}
        />
        Signed in as invited recipient
      </label>
      <label>
        <input type="checkbox" checked={key} onChange={() => unlock(!key)} />
        Has decryption key
      </label>
      <output>
        {!active
          ? "Link revoked"
          : !access
            ? "Access denied · Invitation required"
            : encrypted && !key
              ? "Download permitted · Contents unreadable"
              : "Access granted · Contents readable"}
      </output>
    </>
  );
}
function Vision() {
  const [pixels, paint] = useState(() =>
    Array.from(
      { length: 64 },
      (_, i) => i % 8 === 3 || i % 8 === 4 || [10, 11, 12, 13].includes(i),
    ),
  );
  const [vertical, flip] = useState(true);
  // Two fixed ReLU line filters, global average pooling and a linear classifier.
  const maps = [1, 8].map((step) =>
    pixels.map((lit, i) => {
      const neighbor = (d: number) =>
        step === 1 && Math.floor(i / 8) !== Math.floor((i + d) / 8)
          ? 0
          : Number(!!pixels[i + d]);
      return Math.max(0, 2 * Number(lit) - neighbor(step) - neighbor(-step));
    }),
  );
  const scores = maps.map((row) => row.reduce((a, b) => a + b, 0) / 64);
  const target = vertical ? 0 : 1;
  // d score / d activation = 1/64 in the selected channel and zero elsewhere.
  const heat = maps[target].map((v) => v / 64);
  return (
    <>
      <h3>What did the classifier see?</h3>
      <p>
        Draw an 8 × 8 image. A tiny fixed convolution model measures vertical
        and horizontal edges. Its Grad-CAM map uses the selected score’s
        gradients, independent of the full ResNet project.
      </p>
      <div className="chips">
        {["Vertical", "Horizontal"].map((t, i) => (
          <button
            key={t}
            aria-pressed={target === i}
            onClick={() => flip(i === 0)}
          >
            {t} · {scores[i].toFixed(3)}
          </button>
        ))}
        <button onClick={() => paint(pixels.map(() => false))}>
          Clear pixels
        </button>
      </div>
      <div className="pixelPair">
        <div className="pixels">
          {pixels.map((lit, i) => (
            <button
              key={i}
              aria-label={"Pixel " + (i + 1)}
              aria-pressed={lit}
              onClick={() => paint(pixels.map((v, j) => (j === i ? !v : v)))}
            />
          ))}
        </div>
        <div className="pixels" aria-label="Activation heatmap">
          {heat.map((v, i) => (
            <span
              key={i}
              style={{
                background:
                  "rgba(238,65,85," + v / Math.max(...heat, 0.001) + ")",
              }}
            />
          ))}
        </div>
      </div>
      <p>
        Brighter cells contribute more to the chosen score. Equal scores
        indicate a tie.
      </p>
    </>
  );
}
const points = [
  [32, 98],
  [152, 30],
  [152, 162],
  [275, 98],
];
const edges = [
  [0, 1, 2],
  [1, 3, 6],
  [0, 2, 5],
  [2, 3, 2],
  [1, 2, 1],
];
function Routing() {
  const [on, toggle] = useState(edges.map(() => true));
  const dist = [0, Infinity, Infinity, Infinity],
    path: number[][] = [[], [], [], []];
  for (let pass = 0; pass < 3; pass++)
    edges.forEach(([a, b, w], i) => {
      if (on[i])
        for (const [u, v] of [
          [a, b],
          [b, a],
        ])
          if (dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            path[v] = [...path[u], i];
          }
    });
  const name = (i: number) => "ABCD"[i];
  const route = path[3].reduce(
    (r, i) => [
      ...r,
      edges[i][0] === r[r.length - 1] ? edges[i][1] : edges[i][0],
    ],
    [0],
  );
  return (
    <>
      <h3>Reroute a packet</h3>
      <p>
        Toggle links to change the lowest-cost path from A to D. This example
        uses repeated edge relaxation on an undirected graph.
      </p>
      <svg
        viewBox="0 0 310 192"
        className="routes"
        aria-label="Active network links"
      >
        {edges.map(
          ([u, v, w], i) =>
            on[i] && (
              <g key={i}>
                <line
                  x1={points[u][0]}
                  y1={points[u][1]}
                  x2={points[v][0]}
                  y2={points[v][1]}
                  stroke={
                    path[3].includes(i) ? "var(--accent)" : "var(--muted)"
                  }
                  strokeWidth={path[3].includes(i) ? 4 : 1}
                />
                <text
                  x={(points[u][0] + points[v][0]) / 2 + 6}
                  y={(points[u][1] + points[v][1]) / 2 - 6}
                >
                  {w}
                </text>
              </g>
            ),
        )}
        {points.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="17" fill="var(--wash)" />
            <text x={x} y={y + 5} textAnchor="middle">
              {name(i)}
            </text>
          </g>
        ))}
      </svg>
      <div className="chips">
        {edges.map(([a, b], i) => (
          <button
            key={i}
            aria-pressed={on[i]}
            onClick={() => toggle(on.map((v, j) => (j === i ? !v : v)))}
          >
            {name(a)}–{name(b)}
          </button>
        ))}
      </div>
      <output>
        {isFinite(dist[3])
          ? route.map(name).join(" → ") + " · Cost " + dist[3]
          : "Destination unreachable"}
      </output>
    </>
  );
}
export const demos: Record<
  string,
  React.ComponentType<{ cards: Project[] }>
> = {
  "ai-data-analyst-agent": Analyst,
  "agentic-rag-assistant": Retriever,
  "cryptex-file-sharing": Sharing,
  "vision-interpretability-studio": Vision,
  "routelab-network-routing-simulator": Routing,
};
export function Play({ cards }: { cards: Project[] }) {
  const items = cards.filter((c) => demos[c.id]);
  const [id, pick] = useState("");
  const project = items.find((c) => c.id === id) || items[0];
  if (!project) return <p>No sample data available.</p>;
  const Demo = demos[project.id];
  return (
    <div className="labPair">
      <div className="labMenu">
        {items.map((c) => (
          <button
            key={c.id}
            aria-pressed={c.id === project.id}
            onClick={() => pick(c.id)}
          >
            <ProjectIcon id={c.id} />
            {c.name}
          </button>
        ))}
      </div>
      <div className="labPanel">
        <small>Interactive example · Runs on this device</small>
        <Demo cards={cards} />
        <a href={project.links[0].url} target="_blank" rel="noreferrer">
          Original project <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}
