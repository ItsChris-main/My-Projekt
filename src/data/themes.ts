import type { KitMeta, Theme, ThemeId } from "../types";

export const themes: Theme[] = [
  {
    id: "simulator",
    name: "Simulator",
    blurb: "Lyse paneler, blå knapper og guld til mønter.",
    bg: "#1b4f8a",
    panel: "#f4f7fb",
    panelAlt: "#e4edf7",
    text: "#16324f",
    muted: "#5d7590",
    accent: "#2f7cf6",
    accentText: "#ffffff",
    danger: "#e24b4b",
    success: "#2faf6a",
    stroke: "#c5d4e6",
    overlay: "rgba(8, 22, 40, 0.45)",
  },
  {
    id: "rpg",
    name: "RPG",
    blurb: "Mørk sten, varm guld og tunge paneler.",
    bg: "#1a1410",
    panel: "#2a2118",
    panelAlt: "#3a2d20",
    text: "#f3e6c8",
    muted: "#b7a48a",
    accent: "#d4a017",
    accentText: "#1a1410",
    danger: "#c4493a",
    success: "#6f9a4a",
    stroke: "#6a5436",
    overlay: "rgba(8, 6, 4, 0.55)",
  },
  {
    id: "horror",
    name: "Horror",
    blurb: "Næsten sort, rød accent og skarp kontrast.",
    bg: "#0c0a0b",
    panel: "#171214",
    panelAlt: "#24181b",
    text: "#f2e8e6",
    muted: "#a8908c",
    accent: "#c42b3a",
    accentText: "#fff7f6",
    danger: "#ff5a4a",
    success: "#7d9a62",
    stroke: "#4a3034",
    overlay: "rgba(0, 0, 0, 0.62)",
  },
  {
    id: "neon",
    name: "Neon",
    blurb: "Mørk baggrund med cyan og magenta.",
    bg: "#070814",
    panel: "#12142a",
    panelAlt: "#1b1f3d",
    text: "#eef3ff",
    muted: "#9aa3c7",
    accent: "#3ee0d0",
    accentText: "#06211e",
    danger: "#ff4d8d",
    success: "#7cffb2",
    stroke: "#3a4270",
    overlay: "rgba(4, 6, 16, 0.58)",
  },
  {
    id: "pastel",
    name: "Pastel",
    blurb: "Bløde farver til obby, social og hyggelige spil.",
    bg: "#f3e7f6",
    panel: "#fffafc",
    panelAlt: "#f6e9f4",
    text: "#4a3054",
    muted: "#8a6d90",
    accent: "#e07ab5",
    accentText: "#ffffff",
    danger: "#e06a7a",
    success: "#5cba8a",
    stroke: "#e4cfe6",
    overlay: "rgba(74, 48, 84, 0.28)",
  },
];

export const kits: KitMeta[] = [
  { id: "menu", name: "Hovedmenu", blurb: "Titel, spil, butik og indstillinger." },
  { id: "shop", name: "Butik", blurb: "Seks varer med pris og køb-knap." },
  { id: "inventory", name: "Inventar", blurb: "Felter, valgt genstand og detaljer." },
  { id: "settings", name: "Indstillinger", blurb: "Lyd, musik og grafik med kontakter." },
  { id: "hud", name: "HUD", blurb: "Liv, mønter og hotbar nederst." },
  { id: "rewards", name: "Belønninger", blurb: "Syv dages login-række." },
  { id: "leaderboard", name: "Rangliste", blurb: "Topspillere med placering og point." },
];

export function themeById(id: ThemeId): Theme {
  const found = themes.find((theme) => theme.id === id);
  if (!found) return themes[0];
  return found;
}

export function withAccent(theme: Theme, accent: string): Theme {
  return { ...theme, accent };
}
