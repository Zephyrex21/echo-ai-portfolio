const criteria = [
  [
    "Ownership",
    /\b(I|we|my|our)\b/i,
    "Describe the part you personally worked on.",
  ],
  [
    "Decision",
    /\b(because|instead|chose|rather|trade.off|alternative)\b/i,
    "Compare your choice with an alternative.",
  ],
  [
    "Evidence",
    /\b(test\w*|measur\w*|metric\w*|benchmark\w*|compar\w*)\b|\d/i,
    "Name a reproducible test or measurement.",
  ],
  [
    "Limits",
    /\b(fail\w*|risk\w*|limit\w*|except\w*|constraint\w*|edge case|cost)\b/i,
    "Explain one failure mode and a mitigation.",
  ],
] as const;
export function cues(value: string) {
  return criteria.map(([label, re, tip]) => ({
    label,
    hit: re.test(value),
    tip,
  }));
}
export function Review({ answer }: { answer: string }) {
  return (
    <div className="cues">
      <small>Language cues · Keyword checks only</small>
      {cues(answer).map((c) => (
        <div key={c.label}>
          <strong>{c.label}</strong>
          <span>{c.hit ? "Cue present" : c.tip}</span>
        </div>
      ))}
    </div>
  );
}
export function follow(answer: string, role: string, round: number) {
  const checks = cues(answer);
  const challenge =
    role === "Systems"
      ? "under peak load"
      : role === "Recruiter"
        ? "for an end user"
        : "on unfamiliar data";
  if (!round) {
    if (!checks[0].hit)
      return "What part did you personally own, and what was the hardest decision?";
    if (!checks[1].hit)
      return "What other approach did you consider, and why did you reject it?";
    return "How would you test this approach " + challenge + "?";
  }
  if (!checks[2].hit)
    return "What baseline would you compare against, and what would count as failure?";
  if (!checks[3].hit)
    return (
      "What could go wrong " + challenge + ", and how would you detect it?"
    );
  return "If you had half the time, which part would you keep and how would you justify it?";
}
