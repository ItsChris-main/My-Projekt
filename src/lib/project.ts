import type { LiveLogo, StudioNode, StudioProject } from "../types";

export function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function defaultLogo(text = "MIT SPIL"): LiveLogo {
  return {
    text,
    shape: "rounded",
    bg: "#e0a045",
    fg: "#1a140c",
    iconId: "star",
    animate: true,
  };
}

export function starterNodes(logo: LiveLogo): StudioNode[] {
  return [
    {
      id: "menu",
      kind: "frame",
      name: "Menu",
      text: "",
      iconId: "star",
      x: 430,
      y: 110,
      w: 420,
      h: 480,
      bg: "#f4f7fb",
      color: "#16324f",
      radius: 20,
    },
    {
      id: "logo",
      kind: "logo",
      name: "Logo",
      text: logo.text,
      iconId: logo.iconId,
      x: 570,
      y: 136,
      w: 140,
      h: 140,
      bg: logo.bg,
      color: logo.fg,
      radius: 18,
    },
    {
      id: "play",
      kind: "button",
      name: "Spil",
      text: "SPIL",
      iconId: "play",
      x: 490,
      y: 300,
      w: 300,
      h: 56,
      bg: "#2f7cf6",
      color: "#ffffff",
      radius: 14,
    },
    {
      id: "shop",
      kind: "button",
      name: "Butik",
      text: "BUTIK",
      iconId: "cart",
      x: 490,
      y: 372,
      w: 300,
      h: 56,
      bg: "#e4edf7",
      color: "#16324f",
      radius: 14,
    },
  ];
}

export function blankProject(): StudioProject {
  const logo = defaultLogo();
  return {
    id: newId("project"),
    name: "Nyt UI",
    updatedAt: Date.now(),
    logo,
    nodes: starterNodes(logo),
  };
}

export function storageKey(userId: string | null): string {
  return userId ? `klarkit-projects-${userId}` : "klarkit-projects-guest";
}
