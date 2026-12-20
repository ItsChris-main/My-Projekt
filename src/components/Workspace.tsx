"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createId } from "@/lib/ids";
import { loadProject, saveProject } from "@/lib/session";
import type {
  ChatMessage,
  GenerateResponse,
  Project,
  Proposal,
  ScriptFile,
  StatusResponse,
} from "@/lib/types";
import { buildZip, downloadBlob } from "@/lib/zip";

const STARTERS = [
  "Lav mønter, som giver point når man samler dem op",
  "Lav en rundetimer med pause mellem runderne",
  "Lav en simpel butik, hvor man køber fart for mønter",
  "Lav checkpoints, så man respawner det rigtige sted",
];

function nowMessage(role: ChatMessage["role"], text: string): ChatMessage {
  return { id: createId("msg"), role, text, createdAt: Date.now() };
}

function emptyProject(): Project {
  const createdAt = Date.now();
  return {
    id: createId("project"),
    title: "Nyt projekt",
    createdAt,
    updatedAt: createdAt,
    messages: [
      nowMessage(
        "assistant",
        "Beskriv én mekanik ad gangen. Jeg laver en kort plan og Luau-scripts, som du kan acceptere, rette eller afvise, før du kopierer dem til Roblox Studio.",
      ),
    ],
    scripts: [],
    pending: null,
    lastStudioNotes: "",
    lastUiGuidance: "",
  };
}

function mergeScripts(current: ScriptFile[], incoming: ScriptFile[]): ScriptFile[] {
  const next = [...current];
  for (const script of incoming) {
    const index = next.findIndex((item) => item.name === script.name);
    if (index >= 0) {
      next[index] = { ...script, id: next[index].id };
    } else {
      next.push(script);
    }
  }
  return next;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function studioBundle(project: Project): string {
  const files = project.scripts
    .map(
      (script) =>
        `## ${script.name}\nPlacering: ${script.container} (${script.kind})\n\n${script.source}`,
    )
    .join("\n\n");
  return [
    `# ${project.title}`,
    "",
    "Indsæt hvert script i den angivne container i Roblox Studio.",
    project.lastStudioNotes,
    project.lastUiGuidance ? `\nUI:\n${project.lastUiGuidance}` : "",
    "",
    files || "Ingen accepterede scripts endnu.",
  ].join("\n");
}

function appendNote(current: string, next: string): string {
  const trimmed = next.trim();
  if (!trimmed) return current;
  if (!current.trim()) return trimmed;
  if (current.includes(trimmed)) return current;
  return `${current.trim()}\n\n${trimmed}`;
}

function zipName(title: string): string {
  const slug = title
    .replace(/æ/gi, "ae")
    .replace(/ø/gi, "oe")
    .replace(/å/gi, "aa")
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();
  return `${slug || "mekaniklab"}.zip`;
}

export function Workspace() {
  const [project, setProject] = useState<Project | null>(null);
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Proposal | null>(null);
  const [notice, setNotice] = useState("");
  const reviewRef = useRef<HTMLElement | null>(null);
  const hadPending = useRef(false);

  useEffect(() => {
    setProject(loadProject() ?? emptyProject());
    fetch("/api/status")
      .then((response) => response.json())
      .then((data: StatusResponse) => setStatus(data))
      .catch(() =>
        setStatus({
          mode: "demo",
          provider: null,
          model: null,
          missing: ["OPENAI_API_KEY"],
        }),
      );
  }, []);

  useEffect(() => {
    if (project) saveProject(project);
  }, [project]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const isPending = Boolean(project?.pending);
    if (isPending && !hadPending.current && window.matchMedia("(max-width: 1100px)").matches) {
      reviewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    hadPending.current = isPending;
  }, [project?.pending]);

  const pending = draft ?? project?.pending ?? null;
  const hasProjectScripts = (project?.scripts.length ?? 0) > 0;

  const exportFiles = useMemo(() => {
    if (!project) return [];
    return [
      {
        name: "STUDIO.txt",
        content: studioBundle(project),
      },
      ...project.scripts.map((script) => ({
        name: script.name,
        content: script.source,
      })),
    ];
  }, [project]);

  function updateProject(updater: (current: Project) => Project) {
    setProject((current) => {
      const base = current ?? emptyProject();
      return { ...updater(base), updatedAt: Date.now() };
    });
  }

  async function generate(nextPrompt: string) {
    if (!project || busy) return;
    const trimmed = nextPrompt.trim();
    if (!trimmed) return;

    setBusy(true);
    setError("");
    setNotice("");
    setPrompt("");

    updateProject((current) => ({
      ...current,
      messages: [...current.messages, nowMessage("user", trimmed)],
    }));

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmed,
          project: {
            title: project.title,
            scripts: project.scripts,
            recentMessages: project.messages.slice(-8).map((message) => ({
              role: message.role,
              text: message.text,
            })),
          },
        }),
      });
      const data = (await response.json()) as GenerateResponse;
      if (!data.ok) {
        updateProject((current) => ({
          ...current,
          messages: [...current.messages, nowMessage("system", data.error)],
        }));
        return;
      }

      setEditing(false);
      setDraft(null);
      updateProject((current) => ({
        ...current,
        title: current.scripts.length === 0 ? data.proposal.title : current.title,
        pending: data.proposal,
        messages: [
          ...current.messages,
          nowMessage(
            "assistant",
            data.mode === "demo"
              ? `Demo-forslag klar: ${data.proposal.title}. Gennemgå planen og scriptene, og vælg acceptér, rediger eller afvis.`
              : `Forslag klar: ${data.proposal.title}. Gennemgå planen og scriptene, og vælg acceptér, rediger eller afvis.`,
          ),
        ],
      }));
    } catch {
      setError("Kunne ikke hente et forslag. Tjek at serveren kører.");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void generate(prompt);
  }

  function acceptProposal() {
    if (!project?.pending && !draft) return;
    const proposal = draft ?? project?.pending;
    if (!proposal) return;
    setEditing(false);
    setDraft(null);
    updateProject((current) => ({
      ...current,
      title: current.scripts.length === 0 ? proposal.title : current.title,
      scripts: mergeScripts(current.scripts, proposal.scripts),
      pending: null,
      lastStudioNotes: appendNote(current.lastStudioNotes, proposal.studioNotes),
      lastUiGuidance: appendNote(current.lastUiGuidance, proposal.uiGuidance),
      messages: [
        ...current.messages,
        nowMessage(
          "assistant",
          `Accepteret: ${proposal.title}. Scriptene ligger nu i projektet og kan kopieres til Studio.`,
        ),
      ],
    }));
    setNotice("Forslaget er gemt i projektet.");
  }

  function rejectProposal() {
    setEditing(false);
    setDraft(null);
    updateProject((current) => ({
      ...current,
      pending: null,
      messages: [
        ...current.messages,
        nowMessage("assistant", "Forslaget blev afvist. Projektets accepterede scripts er uændrede."),
      ],
    }));
  }

  function startEdit() {
    if (!project?.pending) return;
    setDraft(structuredClone(project.pending));
    setEditing(true);
  }

  function cancelEdit() {
    setDraft(null);
    setEditing(false);
  }

  function saveEdit() {
    if (!draft) return;
    updateProject((current) => ({
      ...current,
      pending: draft,
    }));
    setDraft(null);
    setEditing(false);
    setNotice("Ændringerne er gemt i forslaget. Acceptér, når du er klar.");
  }

  function updateDraftScript(id: string, source: string) {
    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        scripts: current.scripts.map((script) =>
          script.id === id ? { ...script, source } : script,
        ),
      };
    });
  }

  function updateDraftPlan(value: string) {
    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        plan: value
          .split("\n")
          .map((step) => step.replace(/^\d+\.\s*/, "").trim())
          .filter(Boolean),
      };
    });
  }

  async function copyScript(script: ScriptFile) {
    const ok = await copyText(script.source);
    setNotice(ok ? `Kopierede ${script.name}` : "Kunne ikke kopiere. Markér koden manuelt.");
  }

  async function copyAll() {
    if (!project) return;
    const ok = await copyText(studioBundle(project));
    setNotice(ok ? "Kopierede alle accepterede scripts." : "Kunne ikke kopiere.");
  }

  function exportZip() {
    if (!project || exportFiles.length === 0) return;
    downloadBlob(buildZip(exportFiles), zipName(project.title));
    setNotice("Downloadede scripts og Studio-vejledning.");
  }

  function resetProject() {
    const next = emptyProject();
    setProject(next);
    setDraft(null);
    setEditing(false);
    setError("");
    setNotice("Startede et nyt projekt i denne browsersession.");
  }

  if (!project) {
    return (
      <main className="app-shell">
        <p className="muted" style={{ padding: 24 }}>
          Indlæser arbejdsrummet…
        </p>
      </main>
    );
  }

  return (
    <div
      className={`app-shell${pending ? " has-pending" : ""}${notice ? " has-notice" : ""}`}
    >
      <header className="topbar">
        <div className="topbar-row">
          <div className="brand">
            <strong>Mekaniklab</strong>
            <span>Plan, Luau-scripts og opfølgning til Roblox Studio</span>
          </div>
          <div className="top-actions">
            {status?.mode === "live" ? (
              <span className="badge live">Live · {status.provider}</span>
            ) : (
              <span className="badge demo">Demo-tilstand</span>
            )}
            <button className="btn secondary" type="button" onClick={resetProject}>
              Nyt projekt
            </button>
          </div>
        </div>
        {notice && (
          <div className="toast" role="status">
            {notice}
          </div>
        )}
      </header>

      <main className="workspace">
        <aside className="panel sidebar stack">
          <h2>Projekt</h2>
          <p className="muted">{project.title}</p>
          {status?.mode !== "live" && (
            <div className="setup">
              Ingen modelnøgle er sat i miljøet. Appen kører derfor med sample-output, så du
              kan prøve flowet. Sæt én af nøglerne som miljøvariabel på serveren, fx{" "}
              <code>OPENAI_API_KEY</code>, <code>ANTHROPIC_API_KEY</code> eller{" "}
              <code>XAI_API_KEY</code>. Indsæt aldrig nøglen i chatten.
            </div>
          )}
          <h3>Accepterede scripts</h3>
          {project.scripts.length === 0 ? (
            <div className="empty">Ingen scripts er accepteret endnu.</div>
          ) : (
            <ul className="script-list">
              {project.scripts.map((script) => (
                <li className="script-item" key={script.id}>
                  <strong>{script.name}</strong>
                  <span>
                    {script.container} · {script.kind}
                  </span>
                  <div className="row">
                    <button className="btn ghost" type="button" onClick={() => void copyScript(script)}>
                      Kopiér
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="row">
            <button className="btn ghost" type="button" onClick={() => void copyAll()} disabled={!hasProjectScripts}>
              Kopiér alle
            </button>
            <button className="btn ghost" type="button" onClick={exportZip} disabled={!hasProjectScripts}>
              Eksportér zip
            </button>
          </div>
          {project.lastUiGuidance && (
            <>
              <h3>UI-vejledning</h3>
              <div className="empty">{project.lastUiGuidance}</div>
            </>
          )}
        </aside>

        <section className="panel chat">
          <div className="messages">
            {project.messages.map((message) => (
              <article className={`message ${message.role}`} key={message.id}>
                <strong>
                  {message.role === "user"
                    ? "Dig"
                    : message.role === "system"
                      ? "System"
                      : "Mekaniklab"}
                </strong>
                <p>{message.text}</p>
              </article>
            ))}
          </div>

          <form className="composer" onSubmit={onSubmit}>
            <div className="chip-row">
              {STARTERS.map((starter) => (
                <button
                  className="chip"
                  key={starter}
                  type="button"
                  onClick={() => setPrompt(starter)}
                >
                  {starter}
                </button>
              ))}
            </div>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder={
                hasProjectScripts
                  ? "Skriv en opfølgning, fx: gør mønterne langsommere at samle, eller tilføj en butik"
                  : "Beskriv spillet eller mekanikken med dine egne ord"
              }
              maxLength={4000}
            />
            {error && <div className="error">{error}</div>}
            <div className="row">
              <button className="btn" type="submit" disabled={busy || !prompt.trim()}>
                {busy ? "Laver forslag…" : hasProjectScripts ? "Send opfølgning" : "Lav plan og scripts"}
              </button>
              <span className="muted">
                Projektet bliver i denne browsersession, så opfølgninger husker de accepterede scripts.
              </span>
            </div>
          </form>
        </section>

        <aside className="panel review stack" ref={reviewRef} id="gennemgang">
          <h2>Gennemgang</h2>
          {!pending ? (
            <p className="review-empty">
              Når et forslag er klar, vises planen, UI-vejledningen og scriptene her.
            </p>
          ) : (
            <>
              <div className="review-actions">
                {editing ? (
                  <>
                    <button className="btn" type="button" onClick={saveEdit}>
                      Gem ændringer
                    </button>
                    <button className="btn secondary" type="button" onClick={cancelEdit}>
                      Annullér
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn" type="button" onClick={acceptProposal}>
                      Acceptér
                    </button>
                    <button className="btn secondary" type="button" onClick={startEdit}>
                      Rediger
                    </button>
                    <button className="btn danger" type="button" onClick={rejectProposal}>
                      Afvis
                    </button>
                  </>
                )}
              </div>
              {editing && (
                <div className="edit-banner">
                  Du redigerer forslaget. Ret planen eller scriptene, gem, og acceptér bagefter.
                </div>
              )}
              <div className="plan-card">
                <strong>{pending.title}</strong>
                {editing ? (
                  <textarea
                    value={pending.plan.join("\n")}
                    onChange={(event) => updateDraftPlan(event.target.value)}
                  />
                ) : (
                  <ol>
                    {pending.plan.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                )}
              </div>
              {editing ? (
                <textarea
                  value={pending.uiGuidance}
                  onChange={(event) =>
                    setDraft((current) =>
                      current ? { ...current, uiGuidance: event.target.value } : current,
                    )
                  }
                />
              ) : (
                <div className="empty">{pending.uiGuidance}</div>
              )}
              <div className="empty">{pending.studioNotes}</div>
              {pending.scripts.map((script) => (
                <div className="script-block" key={script.id}>
                  <header>
                    <div>
                      <strong>{script.name}</strong>
                      <div className="muted" style={{ color: "#c5d2ca" }}>
                        {script.container} · {script.kind}
                      </div>
                    </div>
                    <button className="btn secondary" type="button" onClick={() => void copyScript(script)}>
                      Kopiér
                    </button>
                  </header>
                  {editing ? (
                    <textarea
                      value={script.source}
                      onChange={(event) => updateDraftScript(script.id, event.target.value)}
                    />
                  ) : (
                    <pre>{script.source}</pre>
                  )}
                </div>
              ))}
            </>
          )}
        </aside>
      </main>

      {pending && (
        <div className="mobile-review-actions">
          {editing ? (
            <>
              <button className="btn" type="button" onClick={saveEdit}>
                Gem ændringer
              </button>
              <button className="btn secondary" type="button" onClick={cancelEdit}>
                Annullér
              </button>
            </>
          ) : (
            <>
              <button className="btn" type="button" onClick={acceptProposal}>
                Acceptér
              </button>
              <button className="btn secondary" type="button" onClick={startEdit}>
                Rediger
              </button>
              <button className="btn danger" type="button" onClick={rejectProposal}>
                Afvis
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
