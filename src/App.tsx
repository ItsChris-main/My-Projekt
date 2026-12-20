import { useMemo, useState } from "react";
import { KitPreview } from "./components/KitPreview";
import { IconMark } from "./components/IconMark";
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
import type { IconCategory, KitId, ThemeId, ViewId } from "./types";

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
  const [view, setView] = useState<ViewId>("kits");
  const [kitId, setKitId] = useState<KitId>("menu");
  const [themeId, setThemeId] = useState<ThemeId>("simulator");
  const [gameName, setGameName] = useState("MIT SPIL");
  const [radius, setRadius] = useState(14);
  const [accent, setAccent] = useState(themeById("simulator").accent);
  const [copied, setCopied] = useState(false);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<IconCategory>("alle");
  const [iconId, setIconId] = useState(icons[0].id);
  const [iconColor, setIconColor] = useState("#f3efe6");
  const [iconBg, setIconBg] = useState<IconPaint["background"]>("rounded");
  const [iconBgColor, setIconBgColor] = useState("#2a241c");
  const [iconNote, setIconNote] = useState("");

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

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="brand-mark">K</span>
          <div>
            <strong>KlarKit</strong>
            <span>Færdige Roblox UI-kits og ikoner</span>
          </div>
        </div>
        <nav>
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
      </header>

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
              <input
                type="color"
                value={normalizeHex(accent)}
                onChange={(event) => setAccent(event.target.value)}
              />
            </label>
            <label>
              Hjørneradius: {radius}px
              <input
                type="range"
                min={4}
                max={24}
                value={radius}
                onChange={(event) => setRadius(Number(event.target.value))}
              />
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
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Søg efter ikon"
              aria-label="Søg efter ikon"
            />
          </section>
          <div className="chips">
            {iconCategories.map((item) => (
              <button
                key={item.id}
                type="button"
                className={category === item.id ? "active" : ""}
                onClick={() => setCategory(item.id)}
              >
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
                <select
                  value={iconBg}
                  onChange={(event) => setIconBg(event.target.value as IconPaint["background"])}
                >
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
              <p className="hint">
                Upload PNG i Roblox Studio under Asset Manager. Brug derefter billedet i en ImageLabel eller ImageButton.
              </p>
            </aside>
          </div>
        </main>
      )}

      {view === "guide" && (
        <main className="guide">
          <h1>Sådan kommer UI og ikoner ind i Roblox</h1>
          <ol>
            <li>Vælg et kit, sæt spilnavn, tema og farve, og kopiér Luau-koden.</li>
            <li>Åbn dit place i Roblox Studio.</li>
            <li>Opret et LocalScript under StarterPlayer &gt; StarterPlayerScripts.</li>
            <li>Slet den kode, der allerede står i scriptet, og indsæt KlarKit-koden.</li>
            <li>Tryk Play. Menuen eller HUD’en vises for din spiller. Knapper printer deres navn i Output.</li>
            <li>Hent ikoner som PNG, upload dem i Asset Manager, og sæt Image på en ImageLabel.</li>
          </ol>
          <p>
            Koden opretter selv en ScreenGui i PlayerGui. Den gemmer ikke data og køber ikke noget i dit spil. Når UI’et
            sidder rigtigt, skifter du print-linjerne ud med dine egne funktioner, for eksempel at åbne butikken eller give
            en belønning.
          </p>
        </main>
      )}
    </div>
  );
}
