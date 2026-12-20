"use client";

import { iconById } from "../data/icons";
import type { LiveLogo as LiveLogoModel } from "../types";
import { IconMark } from "./IconMark";

type Props = {
  logo: LiveLogoModel;
  size?: number;
  fill?: boolean;
};

export function LiveLogo({ logo, size = 72, fill = false }: Props) {
  const icon = iconById(logo.iconId);

  return (
    <div
      className={logo.animate ? "live-logo animate" : "live-logo"}
      style={{ width: fill ? "100%" : size, height: fill ? "100%" : size, color: logo.fg }}
    >
      <span className={`live-logo-shape ${logo.shape}`} style={{ background: logo.bg }} />
      <IconMark
        icon={icon}
        size={Math.round((fill ? 96 : size) * 0.34)}
        paint={{ color: logo.fg, background: "none", backgroundColor: "transparent" }}
      />
      <strong style={{ fontSize: Math.max(9, Math.round((fill ? 96 : size) * 0.13)) }}>{logo.text}</strong>
    </div>
  );
}
