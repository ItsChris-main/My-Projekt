export type ViewId = "studio" | "kits" | "icons" | "guide";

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

export type NodeKind = "frame" | "button" | "label" | "icon" | "logo";

export type StudioNode = {
  id: string;
  kind: NodeKind;
  name: string;
  text: string;
  iconId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  bg: string;
  color: string;
  radius: number;
};

export type LogoShape = "rounded" | "circle" | "shield";

export type LiveLogo = {
  text: string;
  shape: LogoShape;
  bg: string;
  fg: string;
  iconId: string;
  animate: boolean;
};

export type StudioProject = {
  id: string;
  name: string;
  updatedAt: number;
  logo: LiveLogo;
  nodes: StudioNode[];
};

export type RobloxUser = {
  id: string;
  username: string;
  displayName: string;
  picture: string | null;
  profile: string | null;
};
