import { NextResponse } from "next/server";
import { generateDesign } from "../../../../src/lib/aiDesign";

const hits = new Map<string, number[]>();

function allowed(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 20) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allowed(ip)) {
    return NextResponse.json({ error: "For mange AI-forsøg. Vent lidt." }, { status: 429 });
  }

  let prompt = "";
  try {
    const body = (await request.json()) as { prompt?: unknown };
    prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  } catch {
    return NextResponse.json({ error: "Ugyldigt AI-kald." }, { status: 400 });
  }

  if (prompt.length < 3 || prompt.length > 400) {
    return NextResponse.json({ error: "Skriv en kort beskrivelse af UI'et." }, { status: 400 });
  }

  try {
    const result = await generateDesign(prompt);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "AI kunne ikke lave UI lige nu." }, { status: 502 });
  }
}
