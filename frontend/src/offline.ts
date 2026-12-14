import { publicText } from "./publicText";
import type { Project } from "./Project";
import type { Profile } from "./Recruiter";
const key = "echo.public.v1";
export function snapshot(cards: Project[], profile: Profile) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ cards, profile, saved: Date.now() }),
    );
  } catch {}
}
export function cached() {
  try {
    const entry = JSON.parse(localStorage.getItem(key) || "null");
    if (
      !entry ||
      Date.now() - entry.saved > 7 * 86400000 ||
      !Array.isArray(entry.cards) ||
      !entry.profile
    )
      return;
    for (const item of [
      ...entry.cards,
      entry.profile,
      ...entry.profile.facts,
    ]) {
      if (
        typeof item.name !== "string" ||
        !Array.isArray(item.skills) ||
        !item.links?.length ||
        !item.links.every((l: { url: string }) => /^https:\/\//.test(l.url))
      )
        return;
    }
    for (const project of entry.cards) {
      for (const field of ["value", "analysis", "limitation"]) {
        if (typeof project[field] === "string")
          project[field] = publicText(project[field]);
      }
      project.skills = project.skills.filter(
        (s: string) => publicText(s) === s,
      );
      project.flow = project.flow?.map(publicText);
    }
    return entry as { cards: Project[]; profile: Profile };
  } catch {
    return;
  }
}
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/sw.js")
    .catch(() => console.warn("Offline shell unavailable"));
}
