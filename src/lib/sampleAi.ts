import type { LiveLogo, StudioNode } from "../types";

export type AiDesign = {
  name: string;
  logo: LiveLogo;
  nodes: StudioNode[];
};

function node(partial: Omit<StudioNode, "iconId"> & { iconId?: string }): StudioNode {
  return { iconId: "star", ...partial };
}

export function sampleDesign(prompt: string): AiDesign {
  const text = prompt.toLowerCase();
  const horror = /horror|gys|mørk|blod/.test(text);
  const rpg = /rpg|sværd|eventyr|fantasy/.test(text);
  const neon = /neon|cyber|sci/.test(text);
  const shop = /butik|shop|køb|mønt/.test(text);
  const hud = /hud|liv|hotbar/.test(text);
  const inventory = /inventar|taske|items/.test(text);

  const bg = horror ? "#171214" : rpg ? "#2a2118" : neon ? "#12142a" : "#f4f7fb";
  const fg = horror || rpg || neon ? "#f3efe6" : "#16324f";
  const accent = horror ? "#c42b3a" : rpg ? "#d4a017" : neon ? "#3ee0d0" : "#2f7cf6";
  const accentText = neon || rpg ? "#1a1410" : "#ffffff";
  const name = horror ? "NATTEN" : rpg ? "EVENTYR" : shop ? "BUTIK" : "MIT SPIL";

  const logo: LiveLogo = {
    text: name,
    shape: horror ? "shield" : "rounded",
    bg: accent,
    fg: accentText,
    iconId: horror ? "skull" : rpg ? "sword" : shop ? "cart" : "star",
    animate: true,
  };

  if (shop) {
    return {
      name,
      logo,
      nodes: [
        node({ id: "panel", kind: "frame", name: "Panel", text: "", x: 220, y: 70, w: 840, h: 560, bg, color: fg, radius: 18 }),
        node({ id: "title", kind: "label", name: "Titel", text: "BUTIK", x: 500, y: 90, w: 280, h: 48, bg: "transparent", color: fg, radius: 0 }),
        node({ id: "item1", kind: "button", name: "Hastighed", text: "Hastighed  150", x: 260, y: 180, w: 230, h: 150, bg: accent, color: accentText, radius: 14 }),
        node({ id: "item2", kind: "button", name: "Skjold", text: "Skjold  220", x: 520, y: 180, w: 230, h: 150, bg: accent, color: accentText, radius: 14 }),
        node({ id: "item3", kind: "button", name: "VIP", text: "VIP  999", x: 780, y: 180, w: 230, h: 150, bg: accent, color: accentText, radius: 14 }),
        node({ id: "close", kind: "button", name: "Luk", text: "LUK", x: 900, y: 90, w: 120, h: 44, bg: "#e24b4b", color: "#ffffff", radius: 12 }),
      ],
    };
  }

  if (hud) {
    return {
      name,
      logo,
      nodes: [
        node({ id: "life", kind: "frame", name: "Liv", text: "LIV 78", x: 28, y: 28, w: 240, h: 36, bg: "#2faf6a", color: "#ffffff", radius: 10 }),
        node({ id: "coins", kind: "label", name: "Mønter", text: "1.250 mønter", x: 980, y: 28, w: 250, h: 40, bg, color: fg, radius: 12 }),
        node({ id: "slot1", kind: "button", name: "Slot1", text: "1", x: 430, y: 620, w: 70, h: 70, bg, color: fg, radius: 12 }),
        node({ id: "slot2", kind: "button", name: "Slot2", text: "2", x: 515, y: 620, w: 70, h: 70, bg, color: fg, radius: 12 }),
        node({ id: "slot3", kind: "button", name: "Slot3", text: "3", x: 600, y: 620, w: 70, h: 70, bg, color: fg, radius: 12 }),
        node({ id: "slot4", kind: "button", name: "Slot4", text: "4", x: 685, y: 620, w: 70, h: 70, bg, color: fg, radius: 12 }),
      ],
    };
  }

  if (inventory) {
    return {
      name,
      logo,
      nodes: [
        node({ id: "panel", kind: "frame", name: "Inventar", text: "", x: 180, y: 80, w: 920, h: 540, bg, color: fg, radius: 18 }),
        node({ id: "title", kind: "label", name: "Titel", text: "INVENTAR", x: 210, y: 100, w: 300, h: 44, bg: "transparent", color: fg, radius: 0 }),
        node({ id: "sword", kind: "icon", name: "Sværd", text: "Sværd", iconId: "sword", x: 230, y: 180, w: 110, h: 110, bg: accent, color: accentText, radius: 14 }),
        node({ id: "shield", kind: "icon", name: "Skjold", text: "Skjold", iconId: "shield", x: 360, y: 180, w: 110, h: 110, bg: accent, color: accentText, radius: 14 }),
        node({ id: "potion", kind: "icon", name: "Eliksir", text: "Eliksir", iconId: "potion", x: 490, y: 180, w: 110, h: 110, bg: accent, color: accentText, radius: 14 }),
        node({ id: "use", kind: "button", name: "Brug", text: "BRUG", x: 760, y: 500, w: 280, h: 56, bg: accent, color: accentText, radius: 14 }),
      ],
    };
  }

  return {
    name,
    logo,
    nodes: [
      node({ id: "panel", kind: "frame", name: "Menu", text: "", x: 430, y: 90, w: 420, h: 520, bg, color: fg, radius: 20 }),
        node({ id: "logo", kind: "logo", name: "Logo", text: name, x: 570, y: 118, w: 140, h: 140, bg: accent, color: accentText, radius: 18 }),
      node({ id: "play", kind: "button", name: "Spil", text: "SPIL", x: 490, y: 280, w: 300, h: 58, bg: accent, color: accentText, radius: 14 }),
      node({ id: "shop", kind: "button", name: "Butik", text: "BUTIK", x: 490, y: 356, w: 300, h: 58, bg, color: fg, radius: 14 }),
      node({ id: "settings", kind: "button", name: "Indstillinger", text: "INDSTILLINGER", x: 490, y: 432, w: 300, h: 58, bg, color: fg, radius: 14 }),
    ],
  };
}
