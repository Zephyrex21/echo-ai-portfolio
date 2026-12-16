import { useState } from "react";
type Group =
  "Required" | "Preferred" | "Responsibilities" | "Review" | "Context";
export function parse(text: string) {
  let group: Group = "Review";
  const sections: [RegExp, Group][] = [
    [
      /^(?:preferred(?: qualifications| skills)?|nice[- ]to[- ]haves?|bonus|desired skills)/i,
      "Preferred",
    ],
    [
      /^(?:required(?: qualifications| skills)?|minimum qualifications|qualifications|requirements|must[- ]haves?|what you bring|skills required)/i,
      "Required",
    ],
    [
      /^(?:key responsibilities|responsibilities|what you.ll do|duties)/i,
      "Responsibilities",
    ],
    [
      /^(?:about us|about the company|benefits|perks|how to apply|compensation|location|salary|equal opportunity)/i,
      "Context",
    ],
  ];
  const seen = new Set<string>();
  return text.split(/(?:[\n;•]+|(?<=[.!?])\s+(?=[A-Z]))/).flatMap((part) => {
    let line = part.replace(/^\s*(?:[-*]+|\d+[.)])?\s*/, "").trim();
    const heading = sections.find(([pattern]) => {
      const m = line.match(pattern);
      return m && /^\s*(?::|$)/.test(line.slice(m[0].length));
    });
    if (heading) {
      group = heading[1];
      line = line
        .replace(heading[0], "")
        .replace(/^\s*:\s*/, "")
        .trim();
    }
    if (!line || seen.has(line.toLowerCase())) return [];
    seen.add(line.toLowerCase());
    const tag: Group = /\b(preferred|bonus|nice.to.have|optional)\b/i.test(line)
      ? "Preferred"
      : /\b(must|required|essential)\b/i.test(line)
        ? "Required"
        : group;
    return [{ line, tag, keep: tag !== "Context" }];
  });
}
export function Description({ apply, disabled }: { disabled: boolean; apply: (value: string) => void }) {
  const [raw, write] = useState(""),
    [items, update] = useState<ReturnType<typeof parse>>([]);
  const chosen = items.filter((x) => x.keep);
  const result = chosen
    .map(
      (x) =>
        (["Required", "Preferred"].includes(x.tag) ? x.tag + " " : "") +
        x.line.replace(/,/g, " and "),
    )
    .join("\n");
  return (
    <details className="parseBox">
      <summary>Import a full job description</summary>
      <p>
        Review the sections locally. Remove personal details before mapping.
        Applying replaces the editor below.
      </p>
      <textarea
        aria-label="Full job description"
        placeholder="Paste the posting with its headings…"
        maxLength={30000}
        value={raw}
        onChange={(e) => {
          write(e.target.value);
          update([]);
        }}
      />
      <div className="chips">
        <button disabled={!raw.trim()} onClick={() => update(parse(raw))}>
          Extract requirements
        </button>
        <button
          onClick={() => {
            write("");
            update([]);
          }}
        >
          Discard import
        </button>
      </div>
      {!!items.length && (
        <>
          <div className="parsed">
            {items.map((x, i) => (
              <div key={i}>
                <label>
                  <input
                    type="checkbox"
                    checked={x.keep}
                    onChange={() =>
                      update(
                        items.map((v, k) =>
                          i === k ? { ...v, keep: !v.keep } : v,
                        ),
                      )
                    }
                  />
                  {x.line}
                </label>
                <select
                  aria-label={"Priority " + (i + 1)}
                  value={x.tag}
                  onChange={(e) =>
                    update(
                      items.map((v, k) =>
                        i === k ? { ...v, tag: e.target.value as Group } : v,
                      ),
                    )
                  }
                >
                  {[
                    "Required",
                    "Preferred",
                    "Responsibilities",
                    "Review",
                    "Context",
                  ].map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <small>
            {chosen.length}/60 lines · {result.length}/10000 characters
          </small>
          <button
            className="primary"
            disabled={disabled || !result || chosen.length > 60 || result.length > 10000}
            onClick={() => {
              apply(result);
              update([]);
              write("");
            }}
          >
            Use selected lines
          </button>
        </>
      )}
    </details>
  );
}
