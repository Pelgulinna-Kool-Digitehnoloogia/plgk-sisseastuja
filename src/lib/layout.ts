import { leave, order, pacing, type Animation, type Step } from "@/animation";
import {
  colors,
  downKey,
  downTrack,
  firstGrade,
  fonts,
  fork,
  outro,
  tones,
  tracks,
  upKey,
  upTrack,
  type Entry,
  type IconName,
  type Picture,
  type Track,
  type TrackItem,
} from "@/content";
import { countLines, countRows, roughMeasure, type Measure } from "./measure";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round = Math.round;

export type Cue = { t: number; d: number };
export type Lane = "up" | "down" | "middle";
export type Align = "left" | "center" | "right";
export type Layer = "track" | "screen";
export type Mode = "text" | "stack" | "side";
export type Kind = "milestone" | "fork" | "head" | "row" | "outro";
export type Grid = { cols: number; rows: number; span: number };
export type Fonts = { label: number; title: number; text: number; chip: number };
export type Group = "main" | "branch";

export type TitleFont = (typeof fonts)[keyof typeof fonts];

export type Content = {
  label?: string;
  title?: string;
  titleFont?: TitleFont;
  lines: string[];
  chips: string[];
  images: Picture[];
  action?: { label: string; target: string };
  color: string;
  titleColor?: string;
  mark?: string;
  animation?: Animation;
};

export type Cues = {
  label?: Cue;
  title?: Cue;
  lines: Cue[];
  chips: Cue[];
  images: Cue[];
  action?: Cue;
};

export type Block = {
  key: string;
  layer: Layer;
  lane: Lane;
  align: Align;
  x: number;
  edge: number;
  width: number;
  textWidth: number;
  budget: number;
  mode: Mode;
  media: { width: number; height: number; grid: Grid };
  fonts: Fonts;
  cues: Cues;
  exit: Cue | null;
  content: Content;
};

export type Station = {
  key: string;
  group: Group;
  x: number;
  y: number;
  size: number;
  t: number;
  until: number;
  icon: IconName;
  color: string;
  tint: string;
  ink: string;
  accent: string;
};

export type Pill = {
  key: string;
  group: Group;
  x: number;
  y: number;
  t: number;
  text: string;
  variant: "chapter" | "grade";
};
export type Link = { key: string; x: number; top: number; bottom: number; t: number };
export type Dot = { key: string; x: number; y: number; size: number; t: number; color: string };
export type Camera = { t: number[]; x: number[]; m: number[] };

export type Plan = {
  vw: number;
  vh: number;
  mobile: boolean;
  cy: number;
  D: number;
  play: number;
  x0: number;
  xFork: number;
  curve: number;
  xEnd: number;
  W: number;
  T: number;
  beat: number;
  scroll: number;
  leave: number;
  checkpoints: number[];
  camera: Camera;
  blocks: Block[];
  stations: Station[];
  pills: Pill[];
  links: Link[];
  dots: Dot[];
};

type Slots = {
  label?: number;
  title?: number;
  lines: number[];
  chips: number[];
  images: number[];
  action?: number;
  count: number;
};

type Piece = { block: Block; slots: Slots; delay: number };

type Item = {
  x: number;
  lead: number;
  pieces: Piece[];
  stations: Omit<Station, "t" | "until">[];
  pills: Omit<Pill, "t">[];
  links: Omit<Link, "t">[];
};

const STEPS: Step[] = ["heading", "text", "chips", "images", "button"];

function sequence(): Step[] {
  const chosen = order.filter((step, i) => STEPS.includes(step) && order.indexOf(step) === i);
  return [...chosen, ...STEPS.filter((step) => !chosen.includes(step))];
}

function slotsOf(c: Content): Slots {
  const slots: Slots = { lines: [], chips: [], images: [], count: 0 };
  let k = 0;
  for (const step of sequence()) {
    if (step === "heading" && (c.label || c.title)) {
      if (c.label) slots.label = k;
      if (c.title) slots.title = k + (c.label ? 0.12 : 0);
      k += 1;
    }
    if (step === "text") {
      for (let i = 0; i < c.lines.length; i++) slots.lines.push(k++);
    }
    if (step === "chips" && c.chips.length) {
      for (let i = 0; i < c.chips.length; i++) slots.chips.push(k + i * pacing.stagger);
      k += 1;
    }
    if (step === "images") {
      for (let i = 0; i < c.images.length; i++) slots.images.push(k++);
    }
    if (step === "button" && c.action) slots.action = k++;
  }
  slots.count = k;
  return slots;
}

function cuesOf(slots: Slots, start: number): Cues {
  const d = pacing.duration;
  const at = (k: number): Cue => ({ t: start + k * pacing.gap, d });
  return {
    label: slots.label === undefined ? undefined : at(slots.label),
    title: slots.title === undefined ? undefined : at(slots.title),
    lines: slots.lines.map(at),
    chips: slots.chips.map(at),
    images: slots.images.map(at),
    action: slots.action === undefined ? undefined : at(slots.action),
  };
}

export function allCues(c: Cues): Cue[] {
  return [c.label, c.title, ...c.lines, ...c.chips, ...c.images, c.action].filter((cue): cue is Cue => !!cue);
}

function grid(n: number, w: number, h: number): Grid {
  let best: Grid = { cols: n, rows: 1, span: 1 };
  let score = Infinity;
  for (let rows = 1; rows <= Math.min(n, 3); rows++) {
    const cols = Math.ceil(n / rows);
    const empty = rows * cols - n;
    if (empty >= cols) continue;
    const ratio = w / cols / (h / rows);
    const s = Math.abs(Math.log(ratio / (4 / 3))) + empty * 0.2;
    if (s < score) {
      score = s;
      best = { cols, rows, span: 1 + empty };
    }
  }
  return best;
}

function camera(points: { t: number; x: number }[]): Camera {
  const t = points.map((p) => p.t);
  const x = points.map((p) => p.x);
  const n = t.length;
  const slope = t.slice(0, -1).map((_, i) => (x[i + 1] - x[i]) / (t[i + 1] - t[i]));
  const m = t.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const a = slope[i - 1];
    const b = slope[i];
    if (a * b <= 0) return 0;
    const h0 = t[i] - t[i - 1];
    const h1 = t[i + 1] - t[i];
    const w1 = 2 * h1 + h0;
    const w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / a + w2 / b);
  });
  return { t, x, m };
}

export function cameraAt(c: Camera, time: number): number {
  const { t, x, m } = c;
  const n = t.length;
  if (time <= t[0]) return x[0];
  if (time >= t[n - 1]) return x[n - 1];
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (t[mid] <= time) lo = mid;
    else hi = mid;
  }
  const h = t[hi] - t[lo];
  const u = (time - t[lo]) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * x[lo] + (u3 - 2 * u2 + u) * h * m[lo] + (-2 * u3 + 3 * u2) * x[hi] + (u3 - u2) * h * m[hi]
  );
}

export function leftOf(b: Pick<Block, "align" | "mode" | "width" | "textWidth">) {
  if (b.align === "left") return 0;
  if (b.align === "right") return b.width;
  return b.mode === "side" ? b.textWidth / 2 : b.width / 2;
}

export function hasText(c: Content) {
  return Boolean(c.label || c.title || c.lines.length || c.chips.length || c.action);
}

const lines = (text?: string | string[]) =>
  (Array.isArray(text) ? text : text ? [text] : []).filter((line) => line.trim().length > 0);

const deepen = (c: string) => (c.toLowerCase() === colors.yellow ? "#f0e000" : c);

function toContent(e: Entry, color: string, extra: Partial<Content> = {}): Content {
  return {
    label: e.label,
    title: e.title,
    titleFont: e.font ? fonts[e.font] : undefined,
    lines: lines(e.text),
    chips: e.chips ?? [],
    images: e.images ?? [],
    color,
    animation: e.animation,
    ...extra,
  };
}

function headContent(track: Track): Content {
  const yellow = track.color.toLowerCase() === colors.yellow;
  return {
    title: track.title,
    titleFont: track.font ? fonts[track.font] : undefined,
    lines: [track.tagline],
    chips: [],
    images: [],
    color: deepen(track.color),
    titleColor: yellow ? colors.purple : track.color,
    mark: yellow ? track.color : undefined,
  };
}

export function buildPlan(vw: number, vh: number, measure: Measure = roughMeasure): Plan {
  const mobile = vw < 768 || (vh > vw * 1.1 && vw < 1100);
  const U = mobile ? clamp(vw * 0.86, 280, 360) : clamp(vw * 0.3, 340, 470);
  const cy = round(vh * (mobile ? 0.5 : 0.52));
  const D = round(mobile ? clamp(vh * 0.12, 70, 110) : clamp(vh * 0.12, 76, 116));
  const play = round(vw * (mobile ? 0.6 : 0.64));
  const x0 = mobile ? 22 : round(clamp(vw * 0.06, 40, 110));
  const inset = vw >= 768 ? 48 : 22;
  const top = (vw >= 640 ? 72 : 64) + (mobile ? 10 : 18);
  const bottom = mobile ? 22 : 26;
  const gap = round(clamp(vw * 0.03, 32, 56));
  const curve = round((mobile ? 0.62 : 0.72) * U);
  const travel = vw * (mobile ? pacing.travel.mobile : pacing.travel.desktop);
  const margin = mobile ? inset : vw * 0.05;
  const beat = mobile ? pacing.scrollPerBeat.mobile : pacing.scrollPerBeat.desktop;
  const layer: Layer = mobile ? "screen" : "track";
  const size = { milestone: mobile ? 56 : 68, fork: mobile ? 68 : 84, row: mobile ? 50 : 60 };
  const mediaMax = round(clamp(vw * 0.36, 360, 580));

  const fontsFor = (kind: Kind): Fonts => {
    const md = vw >= 768;
    const title = mobile
      ? { milestone: md ? 36.8 : 27.2, fork: md ? 44.8 : 32, head: md ? 48 : 33.6, row: md ? 32 : 23.2, outro: 33.6 }
      : {
          milestone: clamp(vw * 0.022, 23.2, 34.4),
          fork: clamp(vw * 0.032, 30.4, 48),
          head: clamp(vw * 0.038, 33.6, 57.6),
          row: clamp(vw * 0.0185, 20, 28),
          outro: clamp(vw * 0.037, 33.6, 56),
        };
    return {
      label: vw >= 640 ? 12 : 11.5,
      title: round(title[kind] * 10) / 10,
      text: round(clamp(vw * 0.0112, 15.2, 17.9) * 10) / 10,
      chip: vw >= 640 ? 13 : 12,
    };
  };

  const distance: Record<Layer, Record<Kind, number>> = {
    track: {
      milestone: size.milestone / 2 + 20,
      fork: size.fork / 2 + 18,
      head: D + 24,
      row: D + size.row / 2 + 16,
      outro: 0,
    },
    screen: { milestone: 52, fork: D + 34, head: D + 34, row: D + 34, outro: 0 },
  };

  const frame = (kind: Kind, lane: Lane, where: Layer) => {
    if (lane === "middle") return { edge: cy, budget: 2 * Math.min(cy - top, vh - bottom - cy) };
    const near = distance[where][kind];
    return lane === "up"
      ? { edge: cy - near, budget: cy - near - top }
      : { edge: cy + near, budget: vh - bottom - cy - near };
  };

  const baseWidth = (kind: Kind, where: Layer) => {
    if (where === "screen") return Math.min(vw - 2 * inset, 560);
    if (mobile) return vw - 2 * inset;
    const widths: Record<Kind, number> = {
      milestone: Math.min(U * 0.95, 400),
      fork: 380,
      head: 400,
      row: Math.min(U * 0.88, 390),
      outro: Math.min(600, vw * 0.42),
    };
    return widths[kind];
  };

  const textHeight = (c: Content, width: number, f: Fonts) => {
    const heights: number[] = [];
    if (c.label) {
      const n = countLines(
        c.label,
        width - 20,
        { weight: 700, size: f.label, tracking: 0.18 * f.label, upper: true },
        measure,
      );
      heights.push(n * 16);
    }
    if (c.title) {
      const tf = c.titleFont;
      const font = tf
        ? { weight: tf.weight, size: f.title, tracking: tf.tracking * f.title, family: tf.family }
        : { weight: 800, size: f.title, tracking: -0.03 * f.title };
      heights.push(countLines(c.title, width, font, measure) * f.title * 1.08 + f.title * 0.1);
    }
    for (const line of c.lines) {
      heights.push(countLines(line, width, { weight: 400, size: f.text }, measure) * f.text * 1.375);
    }
    if (c.chips.length) {
      const rows = countRows(c.chips, width, 6, (chip) => measure(chip, { weight: 600, size: f.chip }) + 27);
      heights.push(rows * 31 + (rows - 1) * 6 + 4);
    }
    if (c.action) heights.push(60);
    return heights.reduce((a, b) => a + b, 0) + Math.max(0, heights.length - 1) * 8;
  };

  const shape = (c: Content, base: number, budget: number, f: Fonts, wide: boolean) => {
    const n = c.images.length;
    const textual = hasText(c);
    let textWidth = round(base);
    if (wide && textual) {
      const target = budget * (n ? 0.55 : 0.85);
      for (const factor of [1, 1.15, 1.3]) {
        textWidth = round(Math.min(base * factor, Math.max(base, 480)));
        if (textHeight(c, textWidth, f) <= target) break;
      }
    }
    const empty = { width: 0, height: 0, grid: { cols: 1, rows: 1, span: 1 } };
    if (!n) return { mode: "text" as Mode, width: textWidth, textWidth, media: empty };
    const th = textual ? textHeight(c, textWidth, f) : 0;
    const pref = mobile ? clamp(vh * 0.16, 84, 150) : clamp(vh * 0.2, 110, 210);
    const least = mobile ? 56 : 100;
    const room = budget - th - (textual ? 14 : 0);
    if (!textual || room >= least || !wide) {
      const height = round(textual ? clamp(room, least, pref) : clamp(budget, least, pref * 1.3));
      const row = n * height * (4 / 3) + (n - 1) * 8;
      const width = !wide
        ? textWidth
        : round(textual ? clamp(row, textWidth, Math.max(textWidth, mediaMax)) : clamp(row, 220, mediaMax));
      return { mode: "stack" as Mode, width, textWidth: width, media: { width, height, grid: grid(n, width, height) } };
    }
    const mediaWidth = round(clamp(textWidth * 0.62, 170, 280));
    const height = round(clamp(th, 140, budget));
    return {
      mode: "side" as Mode,
      width: textWidth + 18 + mediaWidth,
      textWidth,
      media: { width: mediaWidth, height, grid: grid(n, mediaWidth, height) },
    };
  };

  const makeBlock = (key: string, kind: Kind, lane: Lane, align: Align, where: Layer, content: Content): Block => {
    const { edge, budget } = frame(kind, lane, where);
    const sizes = fontsFor(kind);
    const pixel = content.titleFont?.grid;
    if (pixel) sizes.title = Math.max(pixel * 3, Math.round(sizes.title / pixel) * pixel);
    const shaped = shape(content, baseWidth(kind, where), budget, sizes, where === "track" && !mobile);
    return {
      key,
      layer: where,
      lane,
      align,
      x: inset,
      edge: round(edge),
      budget: round(budget),
      fonts: sizes,
      ...shaped,
      cues: { lines: [], chips: [], images: [] },
      exit: null,
      content,
    };
  };

  const lanes = { up: -Infinity, down: -Infinity };
  const lanesOf = (b: Block): ("up" | "down")[] => (b.lane === "middle" ? ["up", "down"] : [b.lane]);
  const clear = (b: Block, shift: number) =>
    b.layer === "screen" ? -Infinity : Math.max(...lanesOf(b).map((l) => lanes[l] + gap + leftOf(b) - shift));
  const settle = (b: Block, x: number) => {
    if (b.layer === "screen") return;
    b.x = round(x);
    const right = b.x - leftOf(b) + b.width;
    for (const l of lanesOf(b)) lanes[l] = Math.max(lanes[l], right);
  };
  const restAt = (x: number, blocks: Block[]) => {
    let lo = -Infinity;
    let hi = Infinity;
    for (const b of blocks) {
      if (b.layer !== "track") continue;
      const left = b.x - leftOf(b);
      lo = Math.max(lo, left + b.width + margin - (vw - play));
      hi = Math.min(hi, left + play - margin);
    }
    return round(Math.max(x, Math.min(lo, hi)));
  };
  const single = (block: Block, lead: number): Pick<Item, "lead" | "pieces"> => ({
    lead,
    pieces: [{ block, slots: slotsOf(block.content), delay: 0 }],
  });
  const pair = (a: Block, b: Block, lead: number): Pick<Item, "lead" | "pieces"> => ({
    lead,
    pieces: [
      { block: a, slots: slotsOf(a.content), delay: 0 },
      { block: b, slots: slotsOf(b.content), delay: pacing.pairDelay },
    ],
  });
  const bare = { pieces: [], stations: [], pills: [], links: [] };

  const items: Item[] = [];
  const xChapter = round(mobile ? vw * 0.94 : vw * 0.8);
  const passing: { pills: Omit<Pill, "t">[]; dots: Omit<Dot, "t">[] } = {
    pills: [{ key: "chapter", group: "main", x: xChapter, y: cy, text: firstGrade.marker, variant: "chapter" }],
    dots: [],
  };
  lanes.up = xChapter;
  lanes.down = xChapter;
  let x = xChapter;

  firstGrade.milestones.forEach((m, i) => {
    const lane: Lane = m.side ?? (i % 2 === 0 ? "up" : "down");
    const tone = tones[m.tone];
    const block = makeBlock(m.id, "milestone", lane, mobile ? "left" : "center", layer, toContent(m, tone.solid));
    const step = i === 0 ? (mobile ? 0.35 : 0.42) * U : mobile ? 0.62 * U : clamp(vw * 0.22, 250, 360);
    x = round(Math.max(x + step, clear(block, 0)));
    settle(block, x);
    items.push({
      ...bare,
      ...single(block, pacing.lead),
      x: restAt(x, [block]),
      stations: [
        {
          key: m.id,
          group: "main",
          x,
          y: cy,
          size: size.milestone,
          icon: m.icon,
          color: tone.solid,
          tint: tone.tint,
          ink: tone.ink,
          accent: tone.solid,
        },
      ],
    });
  });

  const forkBlock = makeBlock("fork", "fork", "up", mobile ? "left" : "right", layer, toContent(fork, colors.purple));
  const forkShift = mobile ? 0 : 36;
  const xFork = round(Math.max(x + (mobile ? 0.8 : 1) * U, clear(forkBlock, forkShift)));
  settle(forkBlock, xFork + forkShift);
  items.push({
    ...bare,
    ...single(forkBlock, pacing.lead),
    x: restAt(xFork, [forkBlock]),
    stations: [
      {
        key: "fork",
        group: "main",
        x: xFork,
        y: cy,
        size: size.fork,
        icon: fork.icon,
        color: colors.purple,
        tint: "#fffbc4",
        ink: colors.purple,
        accent: colors.purple,
      },
    ],
  });

  const upHead = makeBlock("head-up", "head", "up", "left", layer, headContent(upTrack));
  const downHead = makeBlock("head-down", "head", "down", "left", layer, headContent(downTrack));
  const xHeads = round(Math.max(xFork + curve + (mobile ? 0.22 : 0.3) * U, clear(upHead, -8), clear(downHead, -8)));
  settle(upHead, xHeads - 8);
  settle(downHead, xHeads - 8);
  items.push({
    ...bare,
    ...pair(upHead, downHead, 0.2),
    x: restAt(xFork + curve + (mobile ? 0.15 * U : 0), [upHead, downHead]),
  });
  x = xHeads;

  tracks.rows.forEach((row, j) => {
    const label = (item: TrackItem, track: Track) =>
      item.label ?? (mobile ? `${track.title} · ${row.grade}` : undefined);
    const upItem = row[upKey];
    const downItem = row[downKey];
    const align: Align = mobile ? "left" : "center";
    const upColor = deepen(upTrack.color);
    const downColor = deepen(downTrack.color);
    const upBlock = makeBlock(
      `row-${j}-up`,
      "row",
      "up",
      align,
      layer,
      toContent(upItem, upColor, { label: label(upItem, upTrack) }),
    );
    const downBlock = makeBlock(
      `row-${j}-down`,
      "row",
      "down",
      align,
      layer,
      toContent(downItem, downColor, { label: label(downItem, downTrack) }),
    );
    const step = j === 0 ? (mobile ? 0.7 : 0.5) * U : (mobile ? 0.66 : 0.8) * U;
    x = round(Math.max(x + step, clear(upBlock, 0), clear(downBlock, 0)));
    settle(upBlock, x);
    settle(downBlock, x);
    const station = (key: string, y: number, item: TrackItem, track: Track, color: string) => ({
      key,
      group: "branch" as Group,
      x,
      y,
      size: size.row,
      icon: item.icon,
      color,
      tint: track.tint,
      ink: track.ink,
      accent: track.color.toLowerCase() === colors.yellow ? colors.red : track.color,
    });
    items.push({
      ...bare,
      ...pair(upBlock, downBlock, pacing.lead),
      x: restAt(x, [upBlock, downBlock]),
      stations: [
        station(`row-${j}-up`, cy - D, upItem, upTrack, upColor),
        station(`row-${j}-down`, cy + D, downItem, downTrack, downColor),
      ],
      pills: [{ key: `grade-${j}`, group: "branch", x, y: cy, text: row.grade, variant: "grade" }],
      links: [{ key: `link-${j}`, x, top: cy - D + size.row / 2, bottom: cy + D - size.row / 2 }],
    });
  });

  const xEnd = round(x + (mobile ? 0.8 : 0.9) * U);
  passing.dots.push(
    { key: "end-up", x: xEnd, y: cy - D, size: 22, color: deepen(upTrack.color) },
    { key: "end-down", x: xEnd, y: cy + D, size: 22, color: deepen(downTrack.color) },
  );

  const outroBlock = makeBlock(
    "outro",
    "outro",
    "middle",
    "left",
    "track",
    toContent(outro, colors.purple, { action: { label: outro.cta, target: outro.target } }),
  );
  const xOutro = round(Math.max(xEnd + (mobile ? 0.12 : 0.22) * U, clear(outroBlock, 0)));
  settle(outroBlock, xOutro);
  items.push({
    ...bare,
    ...single(outroBlock, 0.3),
    x: restAt(xEnd + 0.25 * U, [outroBlock]),
  });

  const blocks: Block[] = [];
  const stations: Station[] = [];
  const pills: Pill[] = [];
  const links: Link[] = [];
  const dots: Dot[] = [];
  const anchors = [{ t: 0, x: play }];
  const checkpoints = [0];
  const marked: { stations: Omit<Station, "t">[]; pills: Omit<Pill, "t">[]; links: Omit<Link, "t">[] } = {
    stations: [],
    pills: [...passing.pills],
    links: [],
  };
  let open: Block[] = [];
  let heroLeave = 2;
  let t = 0;

  items.forEach((item, i) => {
    const next = items[i + 1];
    const from = anchors[anchors.length - 1].x;
    const x = Math.max(item.x, from);
    const arrive = t + Math.max(i === 0 ? pacing.intro : pacing.travelMin, (x - from) / travel);
    for (const b of open) {
      const style = leave[b.layer];
      b.exit = { t: t + style.after, d: Math.max(style.duration, arrive - t - style.after) };
    }
    open = [];
    if (i === 0) heroLeave = arrive;
    let done = arrive + pacing.station * 0.6;
    for (const piece of item.pieces) {
      piece.block.cues = cuesOf(piece.slots, arrive + item.lead + piece.delay);
      for (const cue of allCues(piece.block.cues)) done = Math.max(done, cue.t + cue.d);
      blocks.push(piece.block);
      open.push(piece.block);
    }
    const reach = Math.min(
      ...item.pieces.filter((p) => p.block.layer === "track").map((p) => p.block.x - leftOf(p.block) + play - margin),
    );
    const glide = next ? Math.max(0, Math.min((Math.max(next.x, x) - x) * pacing.glide, reach - x)) : 0;
    anchors.push({ t: arrive, x }, { t: done, x: x + glide });
    checkpoints.push(done);
    for (const s of item.stations) marked.stations.push({ ...s, until: done });
    marked.pills.push(...item.pills);
    marked.links.push(...item.links);
    t = done;
  });

  const T = t;
  const path = camera(anchors);
  const crossing = (target: number) => {
    let lo = 0;
    let hi = T;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (cameraAt(path, mid) < target - 0.5) lo = mid;
      else hi = mid;
    }
    return hi;
  };
  for (const s of marked.stations) stations.push({ ...s, t: crossing(s.x) });
  for (const p of marked.pills) pills.push({ ...p, t: crossing(p.x) });
  for (const l of marked.links) links.push({ ...l, t: crossing(l.x) });
  for (const d of passing.dots) dots.push({ ...d, t: crossing(d.x) });
  const camX = anchors[anchors.length - 1].x - play;

  return {
    vw,
    vh,
    mobile,
    cy,
    D,
    play,
    x0,
    xFork,
    curve,
    xEnd,
    W: round(camX + vw),
    T,
    beat,
    scroll: round(T * beat),
    leave: heroLeave,
    checkpoints,
    camera: path,
    blocks,
    stations,
    pills,
    links,
    dots,
  };
}

export function branchOffset(x: number, plan: Pick<Plan, "xFork" | "curve">): number {
  const t = (x - plan.xFork) / plan.curve;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 22; i++) {
    const m = (lo + hi) / 2;
    const bx = 3 * (1 - m) * (1 - m) * m * 0.5 + 3 * (1 - m) * m * m * 0.5 + m * m * m;
    if (bx < t) lo = m;
    else hi = m;
  }
  const s = (lo + hi) / 2;
  return 3 * (1 - s) * s * s + s * s * s;
}

export function branchPath(plan: Plan, dir: -1 | 1): string {
  const { xFork, curve, cy, D, xEnd } = plan;
  const y1 = cy + dir * D;
  const c = xFork + curve * 0.5;
  return `M${xFork} ${cy} C${c} ${cy} ${c} ${y1} ${xFork + curve} ${y1} H${xEnd}`;
}

export const DEFAULT_PLAN = buildPlan(1440, 900);
