export type Font = { weight: number; size: number; tracking?: number; upper?: boolean; family?: string };

export type Measure = (text: string, font: Font) => number;

const FAMILY = '"Lexend Variable", ui-sans-serif, system-ui, sans-serif';

export const roughMeasure: Measure = (text, font) => {
  const glyph = font.weight >= 700 ? 0.62 : 0.56;
  return text.length * (font.size * glyph + (font.tracking ?? 0));
};

export function canvasMeasure(): Measure {
  const ctx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (!ctx) return roughMeasure;
  const cache = new Map<string, number>();
  return (text, font) => {
    const value = font.upper ? text.toUpperCase() : text;
    const key = `${font.family ?? ""}|${font.weight}|${font.size}|${font.tracking ?? 0}|${value}`;
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    ctx.font = `${font.weight} ${font.size}px ${font.family ?? FAMILY}`;
    const width = ctx.measureText(value).width + value.length * (font.tracking ?? 0);
    cache.set(key, width);
    return width;
  };
}

export function countLines(text: string, width: number, font: Font, measure: Measure): number {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return 0;
  const space = measure(" ", font);
  let lines = 1;
  let used = 0;
  for (const word of words) {
    const w = measure(word, font);
    if (used === 0) used = w;
    else if (used + space + w <= width) used += space + w;
    else {
      lines += 1;
      used = w;
    }
  }
  return lines;
}

export function countRows(items: string[], width: number, gap: number, itemWidth: (item: string) => number): number {
  if (!items.length) return 0;
  let rows = 1;
  let used = 0;
  for (const item of items) {
    const w = itemWidth(item);
    if (used === 0) used = w;
    else if (used + gap + w <= width) used += gap + w;
    else {
      rows += 1;
      used = w;
    }
  }
  return rows;
}
