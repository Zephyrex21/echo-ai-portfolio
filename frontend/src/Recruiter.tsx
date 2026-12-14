import { Resume } from "./Resume";
import { Focus, rank, type FocusProps } from "./Focus";
import { useState } from "react";
import { ArrowUpRight, Download, Printer } from "lucide-react";
import type { Project } from "./Project";
import type { Requirement } from "./Report";
export type Profile = Project & { facts: Project[] };
export function Recruiter({
  ask,
  disabled,
  focus,
  choose,
  profile,
  cards,
  rows,
  navigate,
}: FocusProps & {
  ask: (q: string) => void;
  disabled: boolean;
  profile: Profile;
  cards: Project[];
  rows: Requirement[];
  navigate: (tab: number) => void;
}) {
  const [resume, view] = useState(false);
  const [include, toggle] = useState(false);
  const portfolio =
    focus === "General"
      ? cards.filter((c) => c.featured)
      : rank(cards, focus).slice(0, 3);
  const coverage = rows.filter((r) => r.status === "Documented").length;
  const sections = [profile, ...profile.facts, ...portfolio];
  function download() {
    const text = sections
      .map((s) =>
        [
          "## " + s.name,
          s.value,
          s.skills.join(" · "),
          s.limitation,
          ...s.links.map((l) => l.label + " — " + l.url),
        ]
          .filter(Boolean)
          .join("\n\n"),
      )
      .join("\n\n");
    const role =
      include && rows.length
        ? "\n\n## Role discussion\n\n" +
          rows
            .map((r) =>
              [
                r.requirement,
                r.status,
                r.discussion,
                ...r.evidence.map((e) => e.name + " — " + e.link.url),
              ].join("\n"),
            )
            .join("\n\n")
        : "";
    const url = URL.createObjectURL(
      new Blob(
        [
          "# Candidate brief · " +
            focus +
            " · " +
            new Date().toLocaleDateString() +
            "\n\n" +
            text +
            role,
        ],
        { type: "text/plain;charset=utf-8" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "Saurabh-Raj-Shekhar-brief.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <main className="recruiter">
      <div className="headRow">
        <div>
          <small>Recruiter dashboard</small>
          <h2>{profile.name}</h2>
        </div>
        <div className="bar">
          <button onClick={() => window.print()}>
            <Printer size={16} />
            Print / PDF
          </button>
          <button className="primary" onClick={download}>
            <Download size={16} />
            Download brief
          </button>
        </div>
      </div>
      <div className="chips">
        <button aria-pressed={!resume} onClick={() => view(false)}>
          Brief
        </button>
        <button aria-pressed={resume} onClick={() => view(true)}>
          Interactive résumé
        </button>
      </div>
      {resume ? (
        <Resume cards={cards} profile={profile} ask={ask} disabled={disabled} />
      ) : (
        <>
          <Focus focus={focus} choose={choose} />
          <div className="briefLayout">
            <div>
              <p>{profile.value}</p>
              <div className="links">
                {profile.links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                    {l.label}
                    <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
              <h3>
                {focus === "General"
                  ? "Featured work"
                  : focus + " · Selected work"}
              </h3>
              {portfolio.map((c) => (
                <article key={c.id}>
                  <a href={c.links[0].url} target="_blank" rel="noreferrer">
                    {c.name}
                    <ArrowUpRight size={15} />
                  </a>
                  <p>{c.value}</p>
                  <small>{c.skills.join(" · ")}</small>
                </article>
              ))}
            </div>
            <div>
              <section>
                <h3>At a glance</h3>
                {profile.facts.map((c) => (
                  <div key={c.id}>
                    <p>{c.value}</p>
                    <a href={c.links[0].url} target="_blank" rel="noreferrer">
                      {c.links[0].label}
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                ))}
                <p>{cards.length} documented projects</p>
                <button onClick={() => navigate(1)}>Browse work →</button>
              </section>
              <section>
                <h3>Role requirements</h3>
                <p>
                  {rows.length
                    ? coverage +
                      " of " +
                      rows.length +
                      " requirements have full term matches."
                    : "Map a job description to the portfolio and bring the results into your brief."}
                </p>
                {rows.length > 0 && (
                  <label>
                    <input
                      type="checkbox"
                      checked={include}
                      onChange={(e) => toggle(e.target.checked)}
                    />
                    Include pasted requirements in exports
                  </label>
                )}
                <button onClick={() => navigate(2)}>
                  Open Job Intelligence →
                </button>
              </section>
            </div>
          </div>
          {include &&
            rows.map((r) => (
              <article key={r.requirement}>
                <h3>{r.requirement}</h3>
                <p>
                  {r.status} · {r.discussion}
                </p>
              </article>
            ))}
        </>
      )}
      <small>
        Based on public project descriptions and self-reported profile
        information. Review the linked sources before relying on a claim.
      </small>
    </main>
  );
}
