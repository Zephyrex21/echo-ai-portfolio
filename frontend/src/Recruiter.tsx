import { Guided } from "./Guided";
import { Journeys } from "./Journeys";
import { Presentation } from "./Presentation";
import { Resume } from "./Resume";
import { Focus, rank, type FocusProps } from "./Focus";
import { useState } from "react";
import { ArrowUpRight, Download, Printer } from "lucide-react";
import type { Project } from "./Project";
import type { Requirement } from "./Report";
export type Profile = Project & { facts: Project[] };
export function Recruiter({
  pins,
  pin,
  notes,
  note,
  ask,
  disabled,
  focus,
  choose,
  profile,
  cards,
  rows,
  navigate,
}: FocusProps & {
  pins: string[];
  pin: (ids: string[]) => void;
  notes: string;
  note: (s: string) => void;
  ask: (q: string) => void;
  disabled: boolean;
  profile: Profile;
  cards: Project[];
  rows: Requirement[];
  navigate: (tab: number) => void;
}) {
  const [resume, view] = useState(false);
  const [include, toggle] = useState(false);
  const supported = (c: Project) =>
    rows.filter((r) => r.evidence.some((e) => e.name === c.name)).length;
  const ranked = rank(cards, focus).sort((a, b) => supported(b) - supported(a));
  const portfolio = pins.some((id) => cards.some((c) => c.id === id))
    ? pins.flatMap((id) => cards.filter((c) => c.id === id))
    : rows.length
      ? ranked.slice(0, 3)
      : focus === "General"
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
          <button
            onClick={async () => {
              const { saveRoleBrief } = await import("./BriefFile");
              saveRoleBrief(profile, portfolio, focus, include ? rows : []);
            }}
          >
            Save printable brief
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
          <Guided portfolio={portfolio} profile={profile} focus={focus} />
          <Journeys
            cards={cards}
            apply={(track, ids) => {
              choose(track);
              pin(ids);
            }}
          />
          <Presentation rows={rows} portfolio={portfolio} focus={focus} />
          <details className="curate labPanel">
            <summary>
              Customise brief ·{" "}
              {pins.length ? pins.length + " selected" : "Automatic selection"}
            </summary>
            <p>
              Shortlist up to five projects in presentation order. Automatic
              selection prioritises the number of mapped requirements with
              evidence, then role tags.
            </p>
            <div className="chips">
              {ranked.map((c) => (
                <button
                  key={c.id}
                  aria-pressed={pins.includes(c.id)}
                  disabled={pins.length >= 5 && !pins.includes(c.id)}
                  onClick={() =>
                    pin(
                      pins.includes(c.id)
                        ? pins.filter((id) => id !== c.id)
                        : [...pins, c.id],
                    )
                  }
                >
                  {pins.includes(c.id) ? pins.indexOf(c.id) + 1 + " · " : ""}
                  {c.name}
                  {rows.length ? " (" + supported(c) + ")" : ""}
                </button>
              ))}
            </div>
            <button onClick={() => pin([])}>Reset selection</button>
            <label>
              Private notes · This tab only
              <textarea
                value={notes}
                maxLength={1800}
                onChange={(e) => note(e.target.value)}
                placeholder="Questions to ask in the interview…"
              />
            </label>
            <button onClick={() => note("")}>Clear notes</button>
          </details>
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
                {pins.length
                  ? "Selected work"
                  : rows.length
                    ? "Role evidence"
                    : focus === "General"
                      ? "Featured work"
                      : focus + " · Selected work"}
              </h3>
              {portfolio.map((c) => (
                <article key={c.id}>
                  <button
                    aria-pressed={pins.includes(c.id)}
                    disabled={!pins.includes(c.id) && pins.length >= 5}
                    onClick={() =>
                      pin(
                        pins.includes(c.id)
                          ? pins.filter((id) => id !== c.id)
                          : [...pins, c.id],
                      )
                    }
                  >
                    {pins.includes(c.id)
                      ? "Remove from shortlist"
                      : "Shortlist"}{" "}
                    · {c.name}
                  </button>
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
