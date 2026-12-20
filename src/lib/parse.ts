import { createId } from "./ids";
import type { Proposal, ScriptFile, ScriptKind } from "./types";

function asKind(value: unknown): ScriptKind {
  if (value === "client" || value === "module" || value === "server") {
    return value;
  }
  return "server";
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeScript(raw: unknown, index: number): ScriptFile | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const name = asString(item.name).trim() || `Script${index + 1}.lua`;
  const source = asString(item.source).trim();
  if (!source) return null;
  return {
    id: asString(item.id) || createId("script"),
    name,
    container: asString(item.container).trim() || "ServerScriptService",
    kind: asKind(item.kind),
    source,
  };
}

export function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Modellen returnerede ikke gyldig JSON.");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

export function normalizeProposal(raw: unknown): Proposal {
  if (!raw || typeof raw !== "object") {
    throw new Error("Forslaget manglede indhold.");
  }
  const data = raw as Record<string, unknown>;
  const planRaw = Array.isArray(data.plan) ? data.plan : [];
  const plan = planRaw
    .map((step) => (typeof step === "string" ? step.trim() : ""))
    .filter(Boolean)
    .slice(0, 8);
  const scriptsRaw = Array.isArray(data.scripts) ? data.scripts : [];
  const scripts = scriptsRaw
    .map((script, index) => normalizeScript(script, index))
    .filter((script): script is ScriptFile => script !== null)
    .slice(0, 8);

  if (plan.length === 0) {
    plan.push("Gennemgå scriptene og indsæt dem i Roblox Studio.");
  }
  if (scripts.length === 0) {
    throw new Error("Forslaget indeholdt ingen scripts.");
  }

  return {
    title: asString(data.title).trim() || "Nyt forslag",
    plan,
    scripts,
    uiGuidance:
      asString(data.uiGuidance).trim() ||
      "Ingen ekstra UI er nødvendig til denne mekanik.",
    studioNotes:
      asString(data.studioNotes).trim() ||
      "Indsæt scriptene i de angivne containere, og test i Play-tilstand.",
  };
}
