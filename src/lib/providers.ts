export type ProviderName =
  | "openai"
  | "xai"
  | "groq"
  | "openrouter"
  | "anthropic"
  | "gemini";

export type ProviderConfig = {
  name: ProviderName;
  apiKey: string;
  model: string;
};

const KEY_NAMES = [
  "OPENAI_API_KEY",
  "XAI_API_KEY",
  "GROQ_API_KEY",
  "OPENROUTER_API_KEY",
  "ANTHROPIC_API_KEY",
  "GEMINI_API_KEY",
  "GOOGLE_API_KEY",
] as const;

function env(name: string): string | undefined {
  const value = process.env[name];
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function listMissingKeyNames(): string[] {
  return [...KEY_NAMES];
}

export function detectProvider(): ProviderConfig | null {
  const override = env("MEKANIKLAB_MODEL");

  const openai = env("OPENAI_API_KEY");
  if (openai) {
    return { name: "openai", apiKey: openai, model: override || "gpt-4o-mini" };
  }

  const xai = env("XAI_API_KEY");
  if (xai) {
    return { name: "xai", apiKey: xai, model: override || "grok-2-latest" };
  }

  const groq = env("GROQ_API_KEY");
  if (groq) {
    return {
      name: "groq",
      apiKey: groq,
      model: override || "llama-3.3-70b-versatile",
    };
  }

  const openrouter = env("OPENROUTER_API_KEY");
  if (openrouter) {
    return {
      name: "openrouter",
      apiKey: openrouter,
      model: override || "openai/gpt-4o-mini",
    };
  }

  const anthropic = env("ANTHROPIC_API_KEY");
  if (anthropic) {
    return {
      name: "anthropic",
      apiKey: anthropic,
      model: override || "claude-3-5-haiku-latest",
    };
  }

  const gemini = env("GEMINI_API_KEY") || env("GOOGLE_API_KEY");
  if (gemini) {
    return {
      name: "gemini",
      apiKey: gemini,
      model: override || "gemini-2.0-flash",
    };
  }

  return null;
}
