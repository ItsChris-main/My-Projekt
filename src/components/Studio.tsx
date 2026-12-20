"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { icons, iconById } from "../data/icons";
import { downloadText } from "../lib/exportImage";
import { blankProject, newId, storageKey } from "../lib/project";
import { generateStudioLuau } from "../lib/studioLuau";
import type { LiveLogo, LogoShape, NodeKind, RobloxUser, StudioNode, StudioProject } from "../types";
import { IconMark } from "./IconMark";
import { LiveLogo as LiveLogoView } from "./LiveLogo";

type Props = {
  user: RobloxUser | null;
  aiMode: "model" | "sample";
  onLogoChange: (logo: LiveLogo) => void;
};

const STAGE_W = 1280;
const STAGE_H = 720;

export function Studio({ user, aiMode, onLogoChange }: Props) {
  const [project, setProject] = useState<StudioProject>(() => blankProject());
  const [selectedId, setSelectedId] = useState<string | null>("play");
  const [prompt, setPrompt] = useState("Lav en hovedmenu til et RPG med spil, butik og indstillinger");
  const [aiNote, setAiNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey(user?.id ?? null));
    if (raw) {
      try {
        const saved = JSON.parse(raw) as StudioProject;
        if (saved?.nodes && saved.logo) {
          setProject({
            ...saved,
            nodes: saved.nodes.map((node) =>
              node.kind === "logo" ? { ...node, w: 140, h: 140, x: node.x + Math.max(0, (node.w - 140) / 2) } : node,
            ),
          });
          onLogoChange(saved.logo);
        }
      } catch {
        localStorage.removeItem(storageKey(user?.id ?? null));
      }
    }
    setHydrated(true);
  }, [user?.id, onLogoChange]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(storageKey(user?.id ?? null), JSON.stringify({ ...project, updatedAt: Date.now() }));
    onLogoChange(project.logo);
  }, [project, user?.id, onLogoChange, hydrated]);

  const selected = project.nodes.find((node) => node.id === selectedId) ?? null;
  const luau = useMemo(() => generateStudioLuau(project), [project]);

  function updateProject(patch: Partial<StudioProject>) {
    setProject((current) => ({ ...current, ...patch }));
  }

  function updateLogo(patch: Partial<LiveLogo>) {
    setProject((current) => {
      const logo = { ...current.logo, ...patch };
      return {
        ...current,
        logo,
        name: current.name,
        nodes: current.nodes.map((node) =>
          node.kind === "logo" ? { ...node, text: logo.text, bg: logo.bg, color: logo.fg, iconId: logo.iconId } : node,
        ),
      };
    });
  }

  function updateNode(id: string, patch: Partial<StudioNode>) {
    setProject((current) => ({
      ...current,
      nodes: current.nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
    }));
  }

  function addNode(kind: NodeKind) {
    const node: StudioNode = {
      id: newId(kind),
      kind,
      name: kind,
      text: kind === "button" ? "KNAP" : kind === "label" ? "Tekst" : kind === "logo" ? project.logo.text : "",
      iconId: "star",
      x: 80,
      y: 80,
      w: kind === "label" ? 220 : 160,
      h: kind === "label" ? 40 : 64,
      bg: kind === "label" ? "transparent" : project.logo.bg,
      color: kind === "label" ? "#ffffff" : project.logo.fg,
      radius: 12,
    };
    setProject((current) => ({ ...current, nodes: [...current.nodes, node] }));
    setSelectedId(node.id);
  }

  function stagePoint(event: React.PointerEvent) {
    const box = stageRef.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return {
      x: ((event.clientX - box.left) / box.width) * STAGE_W,
      y: ((event.clientY - box.top) / box.height) * STAGE_H,
    };
  }

  async function runAi() {
    setBusy(true);
    setAiNote("");
    try {
      const response = await fetch("/api/ai/ui", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const payload = (await response.json()) as {
        error?: string;
        mode?: "model" | "sample";
        design?: { name: string; logo: LiveLogo; nodes: StudioNode[] };
      };
      if (!response.ok || !payload.design) {
        setAiNote(payload.error || "AI kunne ikke lave UI.");
        return;
      }
      setProject((current) => ({
        ...current,
        name: payload.design!.name,
        logo: payload.design!.logo,
        nodes: payload.design!.nodes,
      }));
      setSelectedId(payload.design.nodes[0]?.id ?? null);
      setAiNote(payload.mode === "sample" ? "Eksempel-AI lavede UI'et. Tilføj en AI-nøgle for den rigtige model." : "AI har lagt UI'et på lærredet.");
    } catch {
      setAiNote("AI-kaldet fejlede.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLuau() {
    await navigator.clipboard.writeText(luau);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <main className="web-studio">
      <aside className="rail">
        <h2>Studio</h2>
        <p className="hint">Træk elementer på lærredet. Logoet opdateres med det samme.</p>
        <div className="export-actions">
          <button type="button" onClick={() => addNode("frame")}>Tilføj panel</button>
          <button type="button" onClick={() => addNode("button")}>Tilføj knap</button>
          <button type="button" onClick={() => addNode("label")}>Tilføj tekst</button>
          <button type="button" onClick={() => addNode("icon")}>Tilføj ikon</button>
          <button
            type="button"
            onClick={() => {
              const next = blankProject();
              setProject(next);
              setSelectedId("play");
            }}
          >
            Nyt lærred
          </button>
        </div>
        <h2>Live logo</h2>
        <div className="logo-stage">
          <LiveLogoView logo={project.logo} size={108} />
        </div>
        <label>
          Logotekst
          <input value={project.logo.text} maxLength={18} onChange={(event) => updateLogo({ text: event.target.value })} />
        </label>
        <label>
          Form
          <select value={project.logo.shape} onChange={(event) => updateLogo({ shape: event.target.value as LogoShape })}>
            <option value="rounded">Afrundet</option>
            <option value="circle">Cirkel</option>
            <option value="shield">Skjold</option>
          </select>
        </label>
        <label>
          Logoikon
          <select value={project.logo.iconId} onChange={(event) => updateLogo({ iconId: event.target.value })}>
            {icons.map((icon) => (
              <option key={icon.id} value={icon.id}>
                {icon.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Logofarve
          <input type="color" value={project.logo.bg} onChange={(event) => updateLogo({ bg: event.target.value })} />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={project.logo.animate}
            onChange={(event) => updateLogo({ animate: event.target.checked })}
          />
          Animer logo
        </label>
      </aside>

      <section className="stage-col">
        <div className="preview-label">
          <h1>{project.name}</h1>
          <p>Web-studio i spilformat. Det du ser her, bliver til Luau.</p>
        </div>
        <div
          className="design-stage"
          ref={stageRef}
          onPointerMove={(event) => {
            if (!drag.current) return;
            const point = stagePoint(event);
            updateNode(drag.current.id, {
              x: Math.round(point.x - drag.current.dx),
              y: Math.round(point.y - drag.current.dy),
            });
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
        >
          {project.nodes.map((node) => (
            <button
              key={node.id}
              type="button"
              className={node.id === selectedId ? "design-node selected" : "design-node"}
              style={{
                left: `${(node.x / STAGE_W) * 100}%`,
                top: `${(node.y / STAGE_H) * 100}%`,
                width: `${((node.kind === "logo" ? Math.min(node.w, node.h) : node.w) / STAGE_W) * 100}%`,
                height: node.kind === "logo" ? "auto" : `${(node.h / STAGE_H) * 100}%`,
                aspectRatio: node.kind === "logo" ? "1 / 1" : undefined,
                background: node.kind === "logo" ? "transparent" : node.bg,
                color: node.color,
                borderRadius: node.radius,
              }}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                const point = stagePoint(event);
                drag.current = { id: node.id, dx: point.x - node.x, dy: point.y - node.y };
                setSelectedId(node.id);
              }}
            >
              {node.kind === "logo" ? <LiveLogoView logo={project.logo} fill /> : null}
              {node.kind === "icon" ? (
                <IconMark
                  icon={iconById(node.iconId)}
                  size={28}
                  paint={{ color: node.color, background: "none", backgroundColor: "transparent" }}
                />
              ) : null}
              {node.kind !== "logo" && node.kind !== "frame" ? <span>{node.text}</span> : null}
            </button>
          ))}
        </div>
      </section>

      <aside className="rail tools">
        <h2>AI</h2>
        <p className="hint">
          {aiMode === "model" ? "AI laver UI ud fra din beskrivelse." : "Eksempel-AI er slået til, indtil en AI-nøgle er sat."}
        </p>
        <label>
          Beskriv UI
          <textarea value={prompt} maxLength={400} rows={4} onChange={(event) => setPrompt(event.target.value)} />
        </label>
        <button type="button" className="primary" disabled={busy} onClick={runAi}>
          {busy ? "Laver UI…" : "Lav UI med AI"}
        </button>
        {aiNote && <p className="note">{aiNote}</p>}

        <h2>Valgt element</h2>
        {selected ? (
          <>
            <label>
              Tekst
              <input value={selected.text} onChange={(event) => updateNode(selected.id, { text: event.target.value })} />
            </label>
            <label>
              Baggrund
              <input
                type="color"
                value={selected.bg === "transparent" ? "#000000" : selected.bg}
                onChange={(event) => updateNode(selected.id, { bg: event.target.value })}
              />
            </label>
            <label>
              Tekstfarve
              <input type="color" value={selected.color} onChange={(event) => updateNode(selected.id, { color: event.target.value })} />
            </label>
            <button
              type="button"
              onClick={() => {
                setProject((current) => ({ ...current, nodes: current.nodes.filter((node) => node.id !== selected.id) }));
                setSelectedId(null);
              }}
            >
              Slet element
            </button>
          </>
        ) : (
          <p className="hint">Klik på et element på lærredet.</p>
        )}

        <div className="export-actions">
          <button type="button" className="primary" onClick={copyLuau}>
            {copied ? "Kopieret" : "Kopiér Luau"}
          </button>
          <button type="button" onClick={() => downloadText(luau, "klarkit-studio.lua", "text/plain;charset=utf-8")}>
            Hent .lua
          </button>
        </div>
        <pre className="code">{luau}</pre>
        <p className="hint">{user ? `Gemt til ${user.displayName}.` : "Gemt i denne browser. Log ind med Roblox for at gemme på din konto her."}</p>
      </aside>
    </main>
  );
}
