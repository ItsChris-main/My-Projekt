import type { IconDef } from "../types";

export type IconPaint = {
  color: string;
  background: "none" | "rounded" | "circle";
  backgroundColor: string;
};

function svgMarkup(icon: IconDef, paint: IconPaint, size: number): string {
  const bg =
    paint.background === "none"
      ? ""
      : paint.background === "circle"
        ? `<circle cx="12" cy="12" r="11.2" fill="${paint.backgroundColor}" stroke="none"/>`
        : `<rect x="0.8" y="0.8" width="22.4" height="22.4" rx="5.5" fill="${paint.backgroundColor}" stroke="none"/>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${paint.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  ${bg}
  <g stroke="${paint.color}" fill="none" transform="${paint.background === "none" ? "" : "translate(3.2 3.2) scale(0.73)"}">${icon.body}</g>
</svg>`;
}

export function iconSvgFile(icon: IconDef, paint: IconPaint, size = 256): string {
  return svgMarkup(icon, paint, size);
}

function loadImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Ikonet kunne ikke tegnes."));
    };
    image.src = url;
  });
}

export async function iconPngBlob(icon: IconDef, paint: IconPaint, size: number): Promise<Blob> {
  const image = await loadImage(svgMarkup(icon, paint, size));
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas mangler.");
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(image, 0, 0, size, size);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("PNG kunne ikke laves.");
  return blob;
}

export async function spriteSheetBlob(
  list: IconDef[],
  paint: IconPaint,
  cell = 128,
  columns = 8,
): Promise<Blob> {
  const rows = Math.ceil(list.length / columns);
  const canvas = document.createElement("canvas");
  canvas.width = columns * cell;
  canvas.height = rows * cell;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas mangler.");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let index = 0; index < list.length; index += 1) {
    const image = await loadImage(svgMarkup(list[index], paint, cell));
    const pad = Math.round(cell * 0.08);
    const x = (index % columns) * cell + pad;
    const y = Math.floor(index / columns) * cell + pad;
    ctx.drawImage(image, x, y, cell - pad * 2, cell - pad * 2);
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Sprite sheet kunne ikke laves.");
  return blob;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadText(text: string, filename: string, type: string) {
  downloadBlob(new Blob([text], { type }), filename);
}

export function spriteMapText(list: IconDef[], cell: number, columns: number): string {
  const lines = [
    "KlarKit sprite sheet",
    `Celle: ${cell}px`,
    `Kolonner: ${columns}`,
    "Brug ImageRectOffset og ImageRectSize i Roblox.",
    "",
  ];
  list.forEach((icon, index) => {
    const x = (index % columns) * cell;
    const y = Math.floor(index / columns) * cell;
    lines.push(`${icon.id}\t${icon.name}\tOffset ${x},${y}\tSize ${cell},${cell}`);
  });
  return lines.join("\n");
}
