"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { KitPreview } from "./components/KitPreview";
import { IconMark } from "./components/IconMark";
import { LiveLogo } from "./components/LiveLogo";
import { Studio } from "./components/Studio";
import { iconCategories, iconById, icons } from "./data/icons";
import { kits, themeById, themes, withAccent } from "./data/themes";
import {
  downloadBlob,
  downloadText,
  iconPngBlob,
  iconSvgFile,
  spriteMapText,
  spriteSheetBlob,
  type IconPaint,
} from "./lib/exportImage";
import { generateLuau } from "./lib/luau";
import { normalizeHex } from "./lib/color";
import { defaultLogo } from "./lib/project";
import type { IconCategory, KitId, LiveLogo as LiveLogoModel, RobloxUser, ThemeId, ViewId } from "./types";

const SPRITE_CELL = 128;
const SPRITE_COLUMNS = 8;

function fold(value: string): string {
  return value
    .toLowerCase()
    .replace(/æ/g, "e")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .replace(/ae/g, "e")
    .replace(/oe/g, "o")
    .replace(/aa/g, "a");
}

export default function App() {
  const [view, setView] = useState<ViewId>("studio");
  const [kitId, setKitId] = useState<KitId>("menu");
  const [themeId, setThemeId] = useState<ThemeId>("simulator");
  const [gameName, setGameName] = useState("MIT SPIL");
  const [radius, setRadius] = useState(14);
  const [accent, setAccent] = useState(themeById("simulator").accent);
  const [copied, setCopied] = useState(false);
  const [logo, setLogo] = useState<LiveLogoModel>(defaultLogo());
  const [user, setUser] = useState<RobloxUser | null>(null);
  const [robloxReady, setRobloxReady] = useState(false);
  const [aiMode, setAiMode] = useState<"model" | "sample">("sample");
  const [loginNote, setLoginNote] = useState("");

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<IconCategory>("alle");
  const [iconId, setIconId] = useState(icons[0].id);
  const [iconColor, setIconColor] = useState("#f3efe6");
  const [iconBg, setIconBg] = useState<IconPaint["background"]>("rounded");
  const [iconBgColor, setIconBgColor] = useState("#2a241c");
  const [iconNote, setIconNote] = useState("");

  const onLogoChange = useCallback((next: LiveLogoModel) => {
    setLogo(next);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const login = params.get("login");
    if (login === "mangler") setLoginNote("Roblox-login mangler client id og secret.");
    if (login === "redirect") setLoginNote("Roblox-login mangler den redirect-adresse, der er registreret på appen.");
    if (login === "fejl") setLoginNote("Roblox-login blev ikke gennemført.");
    if (login) window.history.replaceState({}, "", "/");

    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((payload: { user: RobloxUser | null; robloxReady: boolean; aiMode: "model" | "sample" }) => {
        setUser(payload.user);
        setRobloxReady(payload.robloxReady);
        setAiMode(payload.aiMode);
      })
      .catch(() => setLoginNote("Kunne ikke hente login-status."));
  }, []);

  const theme = withAccent(themeById(themeId), accent);
  const luau = useMemo(
    () => generateLuau(kitId, theme, { gameName, radius, accent }),
    [kitId, theme, gameName, radius, accent],
  );

  const visibleIcons = icons.filter((icon) => {
    const matchesCategory = category === "alle" || icon.category === category;
    const haystack = fold(`${icon.name} ${icon.id}`);
    return matchesCategory && haystack.includes(fold(query.trim()));
  });

  const selectedIcon = iconById(iconId);
  const paint: IconPaint = {
    color: iconColor,
    background: iconBg,
    backgroundColor: iconBgColor,
  };

  function chooseTheme(id: ThemeId) {
    setThemeId(id);
    setAccent(themeById(id).accent);
  }

  async function copyLuau() {
    await navigator.clipboard.writeText(luau);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function downloadLuau() {
    downloadText(luau, `klarkit-${kitId}.lua`, "text/plain;charset=utf-8");
  }

  async function downloadIcon(kind: "svg" | "png", size = 256) {
    try {
      if (kind === "svg") {
        downloadText(iconSvgFile(selectedIcon, paint, size), `${selectedIcon.id}.svg`, "image/svg+xml");
      } else {
        const blob = await iconPngBlob(selectedIcon, paint, size);
        downloadBlob(blob, `${selectedIcon.id}-${size}.png`);
      }
      setIconNote(kind === "svg" ? "SVG er hentet." : `PNG ${size} px er hentet.`);
    } catch {
      setIconNote("Download fejlede. Prøv igen.");
    }
  }

  async function downloadSheet() {
    try {
      const blob = await spriteSheetBlob(icons, paint, SPRITE_CELL, SPRITE_COLUMNS);
      downloadBlob(blob, "klarkit-ikoner.png");
      downloadText(spriteMapText(icons, SPRITE_CELL, SPRITE_COLUMNS), "klarkit-ikoner.txt", "text/plain;charset=utf-8");
      setIconNote("Sprite sheet og koordinatliste er hentet.");
    } catch {
      setIconNote("Sprite sheet kunne ikke laves.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <LiveLogo logo={logo} size={48} />
          <div>
            <strong>KlarKit</strong>
            <span>{logo.text} · live logo</span>
          </div>
        </div>
        <nav>
          <button type="button" className={view === "studio" ? "active" : ""} onClick={() => setView("studio")}>
            Studio
          </button>
          <button type="button" className={view === "kits" ? "active" : ""} onClick={() => setView("kits")}>
            UI-kits
          </button>
          <button type="button" className={view === "icons" ? "active" : ""} onClick={() => setView("icons")}>
            Ikoner
          </button>
          <button type="button" className={view === "guide" ? "active" : ""} onClick={() => setView("guide")}>
            Sådan bruger du det
          </button>
        </nav>
        <div className="account">
          {user ? (
            <>
              {user.picture ? <img src={user.picture} alt="" width={32} height={32} /> : null}
              <span>{user.displayName}</span>
              <button type="button" onClick={logout}>
                Log ud
              </button>
            </>
          ) : robloxReady ? (
            <a className="login-btn" href="/api/auth/roblox">
              Log ind med Roblox
            </a>
          ) : (
            <button
              type="button"
              className="login-btn"
              onClick={() => setLoginNote("Roblox-login mangler client id og secret. Dit studio bliver liggende, mens det sættes op.")}
            >
              Log ind med Roblox
            </button>
          )}
        </div>
      </header>
      {loginNote && <p className="banner">{loginNote}</p>}

      {view === "studio" && <Studio user={user} aiMode={aiMode} onLogoChange={onLogoChange} />}

      {view === "kits" && (
        <main className="studio">
          <aside className="rail">
            <h2>Kits</h2>
            {kits.map((kit) => (
              <button
                key={kit.id}
                type="button"
                className={kit.id === kitId ? "kit-pick active" : "kit-pick"}
                onClick={() => setKitId(kit.id)}
              >
                <strong>{kit.name}</strong>
                <span>{kit.blurb}</span>
              </button>
            ))}
          </aside>

          <section className="preview-col">
            <div className="preview-label">
              <h1>{kits.find((kit) => kit.id === kitId)?.name}</h1>
              <p>Forhåndsvisning i spilformat. Koden til højre bygger det samme i Roblox.</p>
            </div>
            <KitPreview kit={kitId} theme={theme} gameName={gameName} radius={radius} />
          </section>

          <aside className="rail tools">
            <h2>Tilpas</h2>
            <label>
              Spilnavn
              <input value={gameName} onChange={(event) => setGameName(event.target.value)} maxLength={24} />
            </label>
            <div className="theme-list">
              {themes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === themeId ? "theme-pick active" : "theme-pick"}
                  onClick={() => chooseTheme(item.id)}
                >
                  <i style={{ background: item.accent }} />
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.blurb}</small>
                  </span>
                </button>
              ))}
            </div>
            <label>
              Accentfarve
              <input type="color" value={normalizeHex(accent)} onChange={(event) => setAccent(event.target.value)} />
            </label>
            <label>
              Hjørneradius: {radius}px
              <input type="range" min={4} max={24} value={radius} onChange={(event) => setRadius(Number(event.target.value))} />
            </label>
            <div className="export-actions">
              <button type="button" className="primary" onClick={copyLuau}>
                {copied ? "Kopieret" : "Kopiér Luau"}
              </button>
              <button type="button" onClick={downloadLuau}>
                Hent .lua
              </button>
            </div>
            <pre className="code">{luau}</pre>
          </aside>
        </main>
      )}

      {view === "icons" && (
        <main className="icons-page">
          <section className="icon-toolbar">
            <div>
              <h1>Ikoner</h1>
              <p>{icons.length} færdige spil-ikoner. Farv dem, og hent PNG til Roblox.</p>
            </div>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Søg efter ikon" aria-label="Søg efter ikon" />
          </section>
          <div className="chips">
            {iconCategories.map((item) => (
              <button key={item.id} type="button" className={category === item.id ? "active" : ""} onClick={() => setCategory(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="icon-layout">
            <div className="icon-grid">
              {visibleIcons.map((icon) => (
                <button
                  key={icon.id}
                  type="button"
                  className={icon.id === iconId ? "icon-cell active" : "icon-cell"}
                  onClick={() => {
                    setIconId(icon.id);
                    if (window.matchMedia("(max-width: 1100px)").matches) {
                      document.getElementById("icon-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }}
                >
                  <IconMark icon={icon} paint={paint} size={48} />
                  <span>{icon.name}</span>
                </button>
              ))}
              {visibleIcons.length === 0 && <p className="empty">Ingen ikoner matcher søgningen.</p>}
            </div>
            <aside className="rail tools" id="icon-editor">
              <h2>{selectedIcon.name}</h2>
              <div className="icon-hero">
                <IconMark icon={selectedIcon} paint={paint} size={128} />
              </div>
              <label>
                Ikonfarve
                <input type="color" value={iconColor} onChange={(event) => setIconColor(event.target.value)} />
              </label>
              <label>
                Baggrund
                <select value={iconBg} onChange={(event) => setIconBg(event.target.value as IconPaint["background"])}>
                  <option value="none">Gennemsigtig</option>
                  <option value="rounded">Afrundet felt</option>
                  <option value="circle">Cirkel</option>
                </select>
              </label>
              {iconBg !== "none" && (
                <label>
                  Baggrundsfarve
                  <input type="color" value={iconBgColor} onChange={(event) => setIconBgColor(event.target.value)} />
                </label>
              )}
              <div className="export-actions">
                <button type="button" className="primary" onClick={() => downloadIcon("png", 256)}>
                  Hent PNG 256
                </button>
                <button type="button" onClick={() => downloadIcon("png", 512)}>
                  Hent PNG 512
                </button>
                <button type="button" onClick={() => downloadIcon("svg")}>
                  Hent SVG
                </button>
                <button type="button" onClick={downloadSheet}>
                  Hent alle som sprite sheet
                </button>
              </div>
              {iconNote && <p className="note">{iconNote}</p>}
            </aside>
          </div>
        </main>
      )}

      {view === "guide" && (
        <main className="guide">
          <h1>Sådan bruger du KlarKit Studio</h1>
          <ol>
            <li>Åbn Studio, ret logoet, og se det skifte med det samme i toppen og på lærredet.</li>
            <li>Beskriv dit UI til AI, eller tilføj paneler, knapper, tekst og ikoner selv.</li>
            <li>Log ind med Roblox, så dine studio-projekter gemmes under din Roblox-konto i denne browser.</li>
            <li>Kopiér Luau og indsæt det i et LocalScript under StarterPlayer &gt; StarterPlayerScripts.</li>
            <li>Brug UI-kits og ikoner som før, hvis du vil starte fra et færdigt kit.</li>
          </ol>
          <p>
            Roblox-login bruger Roblox OAuth. AI bruger en modelnøgle, når den er sat. Uden nøgle kører en eksempel-AI, som er markeret i studioet.
          </p>
        </main>
      )}
    </div>
  );
}
