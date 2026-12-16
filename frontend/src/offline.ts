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
export function forgetSnapshot() {
  try {
    localStorage.removeItem(key);
  } catch {}
}
export function cached() {
  try {
    const entry = JSON.parse(localStorage.getItem(key) || "null");
    if (
      !entry ||
      !Number.isFinite(entry.saved) ||
      entry.saved > Date.now() ||
      !Array.isArray(entry.profile?.facts) ||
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
        typeof item.id !== "string" ||
        typeof item.value !== "string" ||
        typeof item.name !== "string" ||
        !Array.isArray(item.skills) ||
        !item.skills.every((skill: unknown) => typeof skill === "string") ||
        (item.flow != null && (!Array.isArray(item.flow) ||
          !item.flow.every((step: unknown) => typeof step === "string"))) ||
        [item.analysis, item.limitation].some((v) => v != null && typeof v !== "string") ||
        !Array.isArray(item.links) || !item.links.length ||
        !item.links.every((l: { url: string; label: string }) =>
          typeof l.label === "string" && typeof l.url === "string" && /^https:\/\//.test(l.url))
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
