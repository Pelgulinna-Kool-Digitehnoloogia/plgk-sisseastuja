import type { EaseName } from "@/lib/easing";

export type Offset = number | `${number}%`;

export type Pose = {
  opacity?: number;
  x?: Offset;
  y?: Offset;
  scale?: number;
  rotate?: number;
  turn?: number;
  blur?: number;
  clip?: number;
};

export type Preset = {
  from: Pose;
  ease?: EaseName;
  mask?: boolean;
  wipe?: "line" | "top" | "bottom" | "left" | "right";
};

export const presets = {
  none: { from: {} },
  fade: { from: { opacity: 0 }, ease: "out" },
  rise: { from: { opacity: 0, y: 22 }, ease: "outExpo" },
  slide: { from: { opacity: 0, x: 48 }, ease: "outExpo" },
  pop: { from: { opacity: 0, scale: 0.5 }, ease: "back" },
  zoom: { from: { opacity: 0, scale: 1.2 }, ease: "outExpo" },
  tilt: { from: { opacity: 0, y: 18, rotate: -6 }, ease: "back" },
  blur: { from: { opacity: 0, blur: 14, scale: 1.04 }, ease: "out" },
  mask: { from: { y: "110%" }, mask: true, ease: "outExpo" },
  wipe: { from: { clip: 100 }, wipe: "left", ease: "inOut" },
  curtain: { from: { clip: 100, y: 18 }, wipe: "line", ease: "outExpo" },
  roto: { from: { opacity: 0, turn: 32, x: 28, blur: 8 }, ease: "outExpo" },
} satisfies Record<string, Preset>;

export type PresetName = keyof typeof presets;

export type Part = "label" | "title" | "text" | "chips" | "image" | "button";

export type Animation = Partial<Record<Part, PresetName>>;

export const parts: Record<Part, PresetName> = {
  label: "rise",
  title: "mask",
  text: "roto",
  chips: "pop",
  image: "curtain",
  button: "rise",
};

export type Step = "heading" | "text" | "chips" | "images" | "button";

export const order: Step[] = ["heading", "text", "chips", "images", "button"];

export const pacing = {
  scrollPerBeat: { desktop: 100, mobile: 120 },
  duration: 1.2,
  lead: 0.15,
  gap: 0.85,
  stagger: 0.14,
  pairDelay: 0.3,
  station: 2,
  travel: { desktop: 0.13, mobile: 0.24 },
  travelMin: 1.5,
  intro: 3,
  glide: 0.4,
};

export type Leave = {
  opacity: number;
  scale?: number;
  y?: number;
  turn?: number;
  blur?: number;
  after: number;
  duration: number;
};

export const leave: { track: Leave; screen: Leave } = {
  track: { opacity: 0.3, scale: 0.95, turn: -18, blur: 5, after: 0, duration: 0.8 },
  screen: { opacity: 0, y: -12, blur: 6, after: 0, duration: 0.6 },
};

export const live = {
  imageZoom: 1.12,
  imageBeats: 4,
  captionDrift: 14,
  ring: true,
};
