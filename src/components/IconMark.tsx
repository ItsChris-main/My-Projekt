import type { IconDef } from "../types";
import type { IconPaint } from "../lib/exportImage";

type Props = {
  icon: IconDef;
  paint: IconPaint;
  size: number;
};

export function IconMark({ icon, paint, size }: Props) {
  const inset = paint.background === "none" ? 0 : size * 0.18;
  const glyph = size - inset * 2;

  return (
    <span
      className="icon-mark"
      style={{
        width: size,
        height: size,
        borderRadius: paint.background === "circle" ? "50%" : paint.background === "rounded" ? size * 0.22 : 0,
        background: paint.background === "none" ? "transparent" : paint.backgroundColor,
      }}
    >
      <svg
        width={glyph}
        height={glyph}
        viewBox="0 0 24 24"
        fill="none"
        stroke={paint.color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: icon.body }}
      />
    </span>
  );
}
