import { NextResponse } from "next/server";
import { buildDemoProposal } from "@/lib/demo";
import { generateWithModel } from "@/lib/llm";
import { detectProvider } from "@/lib/providers";
import { allowRequest } from "@/lib/rateLimit";
import { findSafetyIssue, proposalLooksUnsafe, REFUSAL_MESSAGE } from "@/lib/safety";
import type { GenerateRequest, GenerateResponse, ScriptFile } from "@/lib/types";

export const runtime = "nodejs";

const MAX_PROMPT = 4000;
const MAX_SCRIPTS = 16;

function clientKey(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function isScriptFile(value: unknown): value is ScriptFile {
  if (!value || typeof value !== "object") return false;
  const script = value as Record<string, unknown>;
  return (
    typeof script.name === "string" &&
    typeof script.source === "string" &&
    typeof script.container === "string"
  );
}

function parseBody(raw: unknown): GenerateRequest | string {
  if (!raw || typeof raw !== "object") {
    return "Ugyldig anmodning.";
  }
  const body = raw as Record<string, unknown>;
  if (typeof body.prompt !== "string") {
    return "Skriv en beskrivelse af mekanikken.";
  }
  const prompt = body.prompt.trim();
  if (!prompt) {
    return "Skriv en beskrivelse af mekanikken.";
  }
  if (prompt.length > MAX_PROMPT) {
    return "Beskrivelsen er for lang. Hold den under 4000 tegn.";
  }

  let project: GenerateRequest["project"] = null;
  if (body.project && typeof body.project === "object") {
    const incoming = body.project as Record<string, unknown>;
    const scripts = Array.isArray(incoming.scripts)
      ? incoming.scripts.filter(isScriptFile).slice(0, MAX_SCRIPTS)
      : [];
    const recentMessages = Array.isArray(incoming.recentMessages)
      ? incoming.recentMessages
          .filter(
            (message): message is { role: "user" | "assistant" | "system"; text: string } =>
              !!message &&
              typeof message === "object" &&
              typeof (message as { text?: unknown }).text === "string",
          )
          .slice(-12)
          .map((message) => ({
            role: message.role,
            text: message.text.slice(0, 2000),
          }))
      : [];
    project = {
      title: typeof incoming.title === "string" ? incoming.title.slice(0, 80) : "Projekt",
      scripts: scripts.map((script) => ({
        ...script,
        source: script.source.slice(0, 20_000),
      })),
      recentMessages,
    };
  }

  return { prompt, project };
}

export async function POST(request: Request) {
  if (!allowRequest(clientKey(request))) {
    const body: GenerateResponse = {
      ok: false,
      error: "For mange forsøg lige nu. Vent et øjeblik og prøv igen.",
    };
    return NextResponse.json(body, { status: 429 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    const body: GenerateResponse = { ok: false, error: "Kunne ikke læse anmodningen." };
    return NextResponse.json(body, { status: 400 });
  }

  const parsed = parseBody(json);
  if (typeof parsed === "string") {
    const body: GenerateResponse = { ok: false, error: parsed };
    return NextResponse.json(body, { status: 400 });
  }

  const safetyText = [
    parsed.prompt,
    ...(parsed.project?.scripts.map((script) => script.source) ?? []),
  ].join("\n");
  if (findSafetyIssue(safetyText)) {
    const body: GenerateResponse = {
      ok: false,
      refused: true,
      error: REFUSAL_MESSAGE,
    };
    return NextResponse.json(body, { status: 400 });
  }

  try {
    const provider = detectProvider();
    const proposal = provider
      ? await generateWithModel(provider, parsed)
      : buildDemoProposal(parsed);

    const generatedText = [
      proposal.title,
      proposal.plan.join("\n"),
      proposal.uiGuidance,
      proposal.studioNotes,
      ...proposal.scripts.map((script) => script.source),
    ];
    if (proposalLooksUnsafe(generatedText)) {
      const body: GenerateResponse = {
        ok: false,
        refused: true,
        error: REFUSAL_MESSAGE,
      };
      return NextResponse.json(body, { status: 400 });
    }

    const body: GenerateResponse = {
      ok: true,
      mode: provider ? "live" : "demo",
      provider: provider?.name ?? null,
      proposal,
    };
    return NextResponse.json(body);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Genereringen fejlede uventet.";
    const body: GenerateResponse = { ok: false, error: message };
    return NextResponse.json(body, { status: 502 });
  }
}
