export type ScriptKind = "server" | "client" | "module";

export type ScriptFile = {
  id: string;
  name: string;
  container: string;
  kind: ScriptKind;
  source: string;
};

export type Proposal = {
  title: string;
  plan: string[];
  scripts: ScriptFile[];
  uiGuidance: string;
  studioNotes: string;
};

export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  createdAt: number;
};

export type Project = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  scripts: ScriptFile[];
  pending: Proposal | null;
  lastStudioNotes: string;
  lastUiGuidance: string;
};

export type GenerateRequest = {
  prompt: string;
  project: {
    title: string;
    scripts: ScriptFile[];
    recentMessages: { role: ChatRole; text: string }[];
  } | null;
};

export type GenerateSuccess = {
  ok: true;
  mode: "demo" | "live";
  provider: string | null;
  proposal: Proposal;
};

export type GenerateFailure = {
  ok: false;
  error: string;
  refused?: boolean;
};

export type GenerateResponse = GenerateSuccess | GenerateFailure;

export type StatusResponse = {
  mode: "demo" | "live";
  provider: string | null;
  model: string | null;
  missing: string[];
};
