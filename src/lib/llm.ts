import { extractJsonObject, normalizeProposal } from "./parse";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";
import type { ProviderConfig } from "./providers";
import type { GenerateRequest, Proposal } from "./types";

async function readError(response: Response): Promise<string> {
  try {
    const text = await response.text();
    return text.slice(0, 280) || response.statusText;
  } catch {
    return response.statusText;
  }
}

async function callOpenAiCompatible(
  provider: ProviderConfig,
  url: string,
  request: GenerateRequest,
  extraHeaders: Record<string, string> = {},
): Promise<string> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${provider.apiKey}`,
      "Content-Type": "application/json",
      ...extraHeaders,
    },
    body: JSON.stringify({
      model: provider.model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(request) },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Modelkald fejlede (${response.status}): ${await readError(response)}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Modellen returnerede et tomt svar.");
  }
  return content;
}

async function callAnthropic(
  provider: ProviderConfig,
  request: GenerateRequest,
): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": provider.apiKey,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: provider.model,
      max_tokens: 4000,
      temperature: 0.3,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(request) }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Modelkald fejlede (${response.status}): ${await readError(response)}`);
  }

  const data = (await response.json()) as {
    content?: { type: string; text?: string }[];
  };
  const content = data.content?.find((part) => part.type === "text")?.text;
  if (!content) {
    throw new Error("Modellen returnerede et tomt svar.");
  }
  return content;
}

async function callGemini(
  provider: ProviderConfig,
  request: GenerateRequest,
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(provider.model)}:generateContent?key=${encodeURIComponent(provider.apiKey)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: buildUserPrompt(request) }] }],
      generationConfig: { temperature: 0.3, responseMimeType: "application/json" },
    }),
  });

  if (!response.ok) {
    throw new Error(`Modelkald fejlede (${response.status}): ${await readError(response)}`);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) {
    throw new Error("Modellen returnerede et tomt svar.");
  }
  return content;
}

export async function generateWithModel(
  provider: ProviderConfig,
  request: GenerateRequest,
): Promise<Proposal> {
  let raw: string;
  if (provider.name === "openai") {
    raw = await callOpenAiCompatible(
      provider,
      "https://api.openai.com/v1/chat/completions",
      request,
    );
  } else if (provider.name === "xai") {
    raw = await callOpenAiCompatible(
      provider,
      "https://api.x.ai/v1/chat/completions",
      request,
    );
  } else if (provider.name === "groq") {
    raw = await callOpenAiCompatible(
      provider,
      "https://api.groq.com/openai/v1/chat/completions",
      request,
    );
  } else if (provider.name === "openrouter") {
    raw = await callOpenAiCompatible(
      provider,
      "https://openrouter.ai/api/v1/chat/completions",
      request,
      { "HTTP-Referer": "https://mekaniklab.local", "X-Title": "Mekaniklab" },
    );
  } else if (provider.name === "anthropic") {
    raw = await callAnthropic(provider, request);
  } else {
    raw = await callGemini(provider, request);
  }

  return normalizeProposal(extractJsonObject(raw));
}
