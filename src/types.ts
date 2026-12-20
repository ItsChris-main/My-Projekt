export type ViewId = "kits" | "icons" | "guide";

export type KitId =
  | "menu"
  | "shop"
  | "inventory"
  | "settings"
  | "hud"
  | "rewards"
  | "leaderboard";

export type IconCategory = "alle" | "kamp" | "økonomi" | "ui" | "genstande" | "social";

export type ThemeId = "simulator" | "rpg" | "horror" | "neon" | "pastel";

export type Theme = {
  id: ThemeId;
  name: string;
  blurb: string;
  bg: string;
  panel: string;
  panelAlt: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  danger: string;
  success: string;
  stroke: string;
  overlay: string;
};

export type KitMeta = {
  id: KitId;
  name: string;
  blurb: string;
};

export type IconDef = {
  id: string;
  name: string;
  category: Exclude<IconCategory, "alle">;
  body: string;
};

export type StudioOptions = {
  gameName: string;
  radius: number;
  accent: string;
};
