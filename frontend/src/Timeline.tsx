import { Development } from "./Development";
import { Career } from "./Career";
import { useState } from "react";
import type { Project } from "./Project";
const history = [
  [
    "ddfac0dc7e0cdc8c4a1ca5cb2d0b4f4b878abca1",
    "2026-12-13T16:33:30Z",
    "Zephyrex21",
    "Fit the landing page to the viewport, animate the headline and unify all 24 project cards",
    false,
  ],
  [
    "9d46b186ff9391d7da06cf20585c296a7a4606c1",
    "2026-12-13T16:19:16Z",
    "Zephyrex21",
    "Document ECHO features, review process, storage boundaries and production checks",
    false,
  ],
  [
    "4601aa823770ff6f1f46e6755db7f7d28d36857c",
    "2026-12-13T16:17:14Z",
    "Zephyrex21",
    "Phase 25: evaluate retrieval and provider streams, harden endpoints and test responsive and offline workflows",
    false,
  ],
  [
    "b96312da445e8d3ce8708215da34ddf3f912f7b4",
    "2026-12-13T16:14:01Z",
    "Zephyrex21",
    "Phase 24: precache the versioned app shell and keep a seven-day public snapshot for offline browsing",
    false,
  ],
  [
    "a81d9d3840f3ff4d48d07da761404238cd16560e",
    "2026-12-13T16:12:41Z",
    "Zephyrex21",
    "Phase 23: surface process health and aggregate activity without visitor identifiers",
    false,
  ],
  [
    "51ae1711c9cc043f974d8f41df5fc4f070009d31",
    "2026-12-13T16:12:31Z",
    "Zephyrex21",
    "Run source checks on evidence changes using the read-only Actions token",
    false,
  ],
  [
    "867448e7d55bc6e7f29dbe7d69e5c0d0878f4be2",
    "2026-12-13T16:11:16Z",
    "Zephyrex21",
    "Phase 22: check public repository evidence weekly and gate updates on reviewed blob hashes",
    false,
  ],
  [
    "2387d083185c776be085983811caec7449cf0349",
    "2026-12-13T16:10:39Z",
    "Zephyrex21",
    "Phase 21: add exportable recruiter dashboard and adaptive animated workspace navigation",
    false,
  ],
  [
    "f58d6a8b06bbd3b00e056a0d42e157ac01daaacb",
    "2026-12-13T16:10:27Z",
    "Zephyrex21",
    "Phase 20: add opt-in turn-based speech and animate the orb from microphone levels",
    false,
  ],
  [
    "cafbad2e599d210a13f4e2bf4ba100a43f209fb4",
    "2026-12-13T16:08:32Z",
    "Zephyrex21",
    "Phase 19: map resume and role terms locally and generate sourced highlights with Groq",
    false,
  ],
  [
    "16ce38ca73677cb56e1cefee566811cf1f64c2a3",
    "2026-12-13T16:08:20Z",
    "Zephyrex21",
    "Phase 18: group projects, simplify cards and add interactive architecture walkthroughs",
    false,
  ],
  [
    "4a297b10b5a4b9879a4a6d1bb6dca3ccfa7fdc4e",
    "2026-12-13T16:06:40Z",
    "Zephyrex21",
    "Phase 17: add opt-in device history, chat switching and deletion",
    false,
  ],
  [
    "d5c87833b48da41be3a010d6e178b90d6ba9503a",
    "2026-12-13T16:06:30Z",
    "Zephyrex21",
    "Phase 16: rank approved records using local weighted concept embeddings and lexical overlap",
    false,
  ],
  [
    "e65573b6e662d8832d94881c17a516a13fa43a22",
    "2026-12-13T15:58:36Z",
    "Zephyrex21",
    "Dock the chat composer, expand the transcript and theme keyboard-accessible pickers",
    false,
  ],
  [
    "32dd8b02c091660a4b45e328cddfe251ef67ad79",
    "2026-12-13T11:40:37Z",
    "Zephyrex21",
    "Animate iridescent ribbon folds and a soft violet, rose and apricot backdrop in both themes",
    false,
  ],
  [
    "9f4ace844ccafb25e3336fd3e1ce67a9299e76c0",
    "2026-12-13T11:37:28Z",
    "Zephyrex21",
    "Recover from Render restarts, retry through Vercel and decouple chat from project loading",
    false,
  ],
  [
    "df013a9c4fed2dd3346dcd7be206663c2563d74b",
    "2026-12-13T11:31:52Z",
    "Zephyrex21",
    "Phase 14: document the standalone release, data flow and verification with updated screenshots",
    false,
  ],
  [
    "03488b2b9b9aba1091e5da0f6ee55d9d10f63f9c",
    "2026-12-13T11:29:45Z",
    "Zephyrex21",
    "Phase 13: verify Studio, language selection and mobile layouts, allow same-origin dictation",
    false,
  ],
  [
    "21ebc3a95e61f4187369329f3f7f6a1a7240b4b7",
    "2026-12-13T11:29:01Z",
    "Zephyrex21",
    "Phase 12: add browser dictation and speech playback with English and Hindi language options",
    false,
  ],
  [
    "e49aa2276e819e1e9fe7f5e596a6dfa32ee8bb96",
    "2026-12-13T11:28:41Z",
    "Zephyrex21",
    "Phase 11: explore the skill graph and role-specific interview prompts",
    false,
  ],
  [
    "8c157207a66c5d7519d26299a75e2f5b00727fb5",
    "2026-12-13T11:26:02Z",
    "Zephyrex21",
    "Phase 10: summarize requirement coverage, priorities and printable discussion reports",
    false,
  ],
  [
    "1e9bff4c45fa611b2da90fc947abf22e1dca7f5f",
    "2026-12-13T11:25:41Z",
    "Zephyrex21",
    "Phase 9: compare implementation details, overlap and sources side by side",
    false,
  ],
  [
    "d1315f0c9cce17d3ac9a8e72c63d20d934824910",
    "2026-12-13T11:25:22Z",
    "Zephyrex21",
    "Phase 8: expand project cards with evidence, flows and implementation analysis",
    false,
  ],
  [
    "c690a52cab0cf1c2215344a87e455c975aef52c3",
    "2026-12-13T11:25:03Z",
    "Zephyrex21",
    "Phase 7: enrich flagship evidence with architecture, topic retrieval and trade-offs",
    false,
  ],
  [
    "0f301112f175a8318e934489db5c60cd1846285b",
    "2026-12-13T11:24:46Z",
    "Zephyrex21",
    "Phase 6: synthesize source-bound Groq answers and recover with local evidence",
    false,
  ],
  [
    "5a26028bafa91c6d523b0fd6549f55dc389de21d",
    "2026-12-13T11:23:37Z",
    "Zephyrex21",
    "Preserve WebGL type narrowing inside the animation loop",
    false,
  ],
  [
    "e5943ca61810791c6d02c89b4ac0ddb13ce63dea",
    "2026-12-13T11:23:03Z",
    "Zephyrex21",
    "Phase 5: add conversation navigation, rich answers, follow-ups, retries and export",
    false,
  ],
  [
    "0184c66907ef719f185f5f2220738503eabec4c5",
    "2026-12-13T11:22:34Z",
    "Zephyrex21",
    "Phase 4: add a keyboard command palette and page transitions",
    false,
  ],
  [
    "cd3ceff8cc46e6da1cf96db26a44ae71c0a6c24b",
    "2026-12-13T11:22:16Z",
    "Zephyrex21",
    "Phase 3: render an interactive glass orb with adaptive motion and a CSS fallback",
    false,
  ],
  [
    "135ae22a34a79c60cc919ed42e5655f8dae011c0",
    "2026-12-13T11:18:55Z",
    "Zephyrex21",
    "Phase 2: unify surfaces, type, color, motion and focus states",
    false,
  ],
  [
    "81e60c49c3b4d3ae3227da64c45189d541e25725",
    "2026-12-13T11:18:36Z",
    "Zephyrex21",
    "Phase 1: handle delayed API startup and retry connections",
    false,
  ],
  [
    "6dae75d3dd4f97c345f0a583310c79d16262842a",
    "2026-12-13T11:15:55Z",
    "Zephyrex21",
    "Phase 1: expose the backend lockfile for Render runtime detection",
    false,
  ],
] as const;
const repo = "https://github.com/Zephyrex21/echo-ai-portfolio";
export function Timeline({
  cards,
  request,
}: {
  cards: Project[];
  request: (s: string) => Promise<Response>;
}) {
  const [all, toggle] = useState(false);
  return (
    <section className="labPanel">
      <Career cards={cards} />
      <Development request={request} />
      <div className="bar">
        <h3>ECHO milestones</h3>
        <a href={repo + "/commits/main/"} target="_blank" rel="noreferrer">
          Live history ↗
        </a>
      </div>
      <p>
        AI-assisted development · GitHub snapshot through{" "}
        {history[0][0].slice(0, 7)}. Account attribution alone cannot establish
        individual authorship.
      </p>
      <div className="chips">
        <button aria-pressed={all} onClick={() => toggle(!all)}>
          {all ? "Show highlights" : "Expand snapshot"}
        </button>
      </div>
      <ol className="milestones">
        {history
          .filter((_, i) => all || i % 5 === 0)
          .map(([sha, date, account, message, verified]) => (
            <li key={sha}>
              <small>
                {new Date(date).toLocaleString()} · @{account} ·{" "}
                {verified ? "Verified signature" : "Signature unverified"}
              </small>
              <br />
              <a
                href={repo + "/commit/" + sha}
                target="_blank"
                rel="noreferrer"
              >
                {message} ↗
              </a>
            </li>
          ))}
      </ol>
      <h3>Flagship source revisions</h3>
      <p>Inspect the repository versions used for the portfolio review.</p>
      {cards
        .filter((c) => c.featured)
        .map((c) => {
          const url = c.links.find((l) =>
            /\/blob\/[a-f0-9]{40}\//.test(l.url),
          )?.url;
          return (
            url && (
              <p key={c.id}>
                <a
                  href={
                    url.split("/blob/")[0] +
                    "/commit/" +
                    url.split("/blob/")[1].split("/")[0]
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  {c.name} · {url.split("/blob/")[1].slice(0, 7)} ↗
                </a>
              </p>
            )
          );
        })}
    </section>
  );
}
