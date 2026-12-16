import { renderToStaticMarkup } from "react-dom/server";
import { overlap } from "./Focus";
import type { Profile } from "./Recruiter";
import type { Project } from "./Project";
import type { Requirement } from "./Report";

export function saveRoleBrief(
  profile: Profile,
  portfolio: Project[],
  focus: string,
  rows: Requirement[],
) {
  const html = renderToStaticMarkup(
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>
          {profile.name} · {focus}
        </title>
        <style>{`
 body{max-width:820px;margin:auto;padding:5%;font:16px/1.55 system-ui;color:#211937;overflow-wrap:anywhere}
 h1{font-size:2.1em;letter-spacing:-.04em;margin:0}h2{margin-top:1.4em}
 a,small{color:#60329f}a{margin-right:1em}article{border-top:1px solid #d7cce4;padding:14px 0;break-inside:avoid}
 h3,p{margin:.4em 0}small{font-weight:650}aside{background:#f7f5fc;padding:14px;margin-top:14px;border-radius:14px}
 @media print{body{font-size:10pt;padding:0}h2{break-after:avoid}}
 `}</style>
      </head>
      <body>
        <small>
          ECHO 6.0 · {focus} · {new Date().toISOString().slice(0, 10)}
        </small>
        <h1>{profile.name}</h1>
        <p>{profile.value}</p>
        {profile.links.map((l) => (
          <a key={l.url} href={l.url}>
            {l.label} ↗
          </a>
        ))}
        {!!rows.length && (
          <aside>
            <strong>Executive summary</strong>
            <p>
              {rows.filter((r) => r.status === "Documented").length} of{" "}
              {rows.length} requirements have documented terms.{" "}
              {rows.filter((r) => r.status === "Partial").length} are partial.{" "}
              {rows.filter((r) => r.status === "Not documented").length} need
              new evidence.
            </p>
            <p>Discuss first · {portfolio.map((p) => p.name).join(" · ")}</p>
            <p>
              Verify ·{" "}
              {rows
                .filter((r) => r.status !== "Documented")
                .map((r) => r.unresolved || r.requirement)
                .join(", ") || "Confirm scope and ownership"}
            </p>
          </aside>
        )}
        <h2>Selected work</h2>
        {portfolio.map((p) => {
          const terms = [
            ...new Set([
              ...overlap(p, focus),
              ...rows.flatMap((r) =>
                r.evidence
                  .filter((e) => e.name === p.name)
                  .flatMap((e) => e.terms),
              ),
            ]),
          ];
          return (
            <article key={p.id}>
              <h3>{p.name}</h3>
              <small>
                {terms.length
                  ? "Relevant skills · " + terms.join(" · ")
                  : p.skills.join(" · ")}
              </small>
              <p>{p.value}</p>
              <p>{p.analysis}</p>
              <p>{p.limitation}</p>
              {p.links.map((l) => (
                <a key={l.url} href={l.url}>
                  {l.label} ↗
                </a>
              ))}
              <aside>
                Interview prompt · How would you test {p.flow?.[0] || p.name}{" "}
                and verify the result?
              </aside>
            </article>
          );
        })}
        {!!rows.length && (
          <>
            <h2>Role evidence</h2>
            <p>
              Term matches reflect documentation only. Confirm scope and
              ownership in the interview.
            </p>
            {rows.map((r, i) => (
              <article key={i}>
                <small>{r.status}</small>
                <h3>{r.requirement}</h3>
                <p>{r.discussion}</p>
                <p>{r.unresolved}</p>
                {r.evidence.map((e) => (
                  <a key={e.link.url} href={e.link.url}>
                    {e.name} ↗
                  </a>
                ))}
              </article>
            ))}
          </>
        )}
      </body>
    </html>,
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["<!doctype html>", html], { type: "text/html;charset=utf-8" }),
  );
  a.download = "Saurabh-" + focus.replaceAll(" ", "-") + "-brief.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
