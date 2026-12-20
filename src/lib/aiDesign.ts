import type { LiveLogo, LogoShape, NodeKind, StudioNode } from "../types";
import { sampleDesign, type AiDesign } from "./sampleAi";

const kinds: NodeKind[] = ["frame", "button", "label", "icon", "logo"];
const shapes: LogoShape[] = ["rounded", "circle", "shield"];

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function hex(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (value === "transparent") return value;
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

function text(value: unknown, fallback: string, max = 40): string {
  if (typeof value !== "string") return fallback;
  return value.replace(/\s+/g, " ").trim().slice(0, max) || fallback;
}

export function sanitizeDesign(input: unknown, prompt: string): AiDesign {
  const fallback = sampleDesign(prompt);
  if (!input || typeof input !== "object") return fallback;
  const raw = input as Record<string, unknown>;
  const logoRaw = raw.logo && typeof raw.logo === "object" ? (raw.logo as Record<string, unknown>) : {};
  const logo: LiveLogo = {
    text: text(logoRaw.text, fallback.logo.text, 18),
    shape: shapes.includes(logoRaw.shape as LogoShape) ? (logoRaw.shape as LogoShape) : fallback.logo.shape,
    bg: hex(logoRaw.bg, fallback.logo.bg),
    fg: hex(logoRaw.fg, fallback.logo.fg),
    iconId: text(logoRaw.iconId, fallback.logo.iconId, 24),
    animate: logoRaw.animate !== false,
  };

  const nodesIn = Array.isArray(raw.nodes) ? raw.nodes.slice(0, 24) : [];
  const nodes: StudioNode[] = nodesIn.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const node = item as Record<string, unknown>;
    const kind = kinds.includes(node.kind as NodeKind) ? (node.kind as NodeKind) : "frame";
    return [
      {
        id: text(node.id, `node-${index + 1}`, 32),
        kind,
        name: text(node.name, kind, 24),
        text: text(node.text, "", 40),
        iconId: text(node.iconId, "star", 24),
        x: clamp(Number(node.x), 0, 1200),
        y: clamp(Number(node.y), 0, 680),
        w: clamp(Number(node.w), 24, 1280),
        h: clamp(Number(node.h), 20, 720),
        bg: hex(node.bg, "#f4f7fb"),
        color: hex(node.color, "#16324f"),
        radius: clamp(Number(node.radius), 0, 40),
      },
    ];
  });

  return {
    name: text(raw.name, fallback.name, 24),
    logo,
    nodes: nodes.length > 0 ? nodes : fallback.nodes,
  };
}

function provider(): { key: string; url: string; model: string } | null {
  if (process.env.XAI_API_KEY) {
    return { key: process.env.XAI_API_KEY, url: "https://api.x.ai/v1/chat/completions", model: "grok-3-mini" };
  }
  if (process.env.OPENAI_API_KEY) {
    return { key: process.env.OPENAI_API_KEY, url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" };
  }
  return null;
}

export function aiMode(): "model" | "sample" {
  return provider() ? "model" : "sample";
}

export async function generateDesign(prompt: string): Promise<{ mode: "model" | "sample"; design: AiDesign }> {
  const active = provider();
  if (!active) return { mode: "sample", design: sampleDesign(prompt) };

  const response = await fetch(active.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${active.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: active.model,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Du designer Roblox UI til et 1280x720 lærred. Svar kun med JSON: {name, logo:{text,shape,bg,fg,iconId,animate}, nodes:[{id,kind,name,text,iconId,x,y,w,h,bg,color,radius}]}. kind er frame, button, label, icon eller logo. shape er rounded, circle eller shield. Farver er #RRGGBB. Højst 16 noder. Tekst på dansk.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error("AI-tjenesten svarede ikke.");
  }

  const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI-svaret var tomt.");
  return { mode: "model", design: sanitizeDesign(JSON.parse(content), prompt) };
}
