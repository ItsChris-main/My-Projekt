import type { Project } from "./types";

export const SESSION_KEY = "mekaniklab-project-v1";

export function loadProject(): Project | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Project;
    if (!parsed || typeof parsed.id !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveProject(project: Project | null): void {
  if (typeof window === "undefined") return;
  if (!project) {
    window.sessionStorage.removeItem(SESSION_KEY);
    return;
  }
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(project));
}
