"use client";

import { motion, useTransform } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { presets, type Offset, type Preset, type PresetName } from "@/animation";
import { E } from "@/lib/easing";
import type { Cue, Lane } from "@/lib/layout";
import { useTimeline } from "./context";

const mix = (from: number, to: number, p: number) => from + (to - from) * p;

function shift(value: Offset | undefined, p: number, dir: number) {
  if (value === undefined) return "0px";
  const n = typeof value === "number" ? value : parseFloat(value);
  const unit = typeof value === "number" ? "px" : "%";
  return `${mix(n * dir, 0, p)}${unit}`;
}

function wipe(preset: Preset, lane: Lane, amount: number) {
  const edge =
    !preset.wipe || preset.wipe === "line"
      ? lane === "down"
        ? "top"
        : lane === "up"
          ? "bottom"
          : "left"
      : preset.wipe;
  if (edge === "bottom") return `inset(${amount}% 0 0 0)`;
  if (edge === "top") return `inset(0 0 ${amount}% 0)`;
  if (edge === "left") return `inset(0 ${amount}% 0 0)`;
  return `inset(0 0 0 ${amount}%)`;
}

export function usePose(cue: Cue | undefined, name: PresetName, lane: Lane) {
  const { time } = useTimeline();
  const preset: Preset = presets[name];
  const from = preset.from;
  const ease = E[preset.ease ?? "outExpo"];
  const dir = lane === "down" ? -1 : 1;

  const p = useTransform(time, (t) => {
    if (!cue) return 1;
    const raw = (t - cue.t) / cue.d;
    return raw <= 0 ? 0 : raw >= 1 ? 1 : ease(raw);
  });
  const opacity = useTransform(p, (v) => Math.min(1, Math.max(0, mix(from.opacity ?? 1, 1, v))));
  const transform = useTransform(p, (v) => {
    if (v === 1) return "none";
    const turn = mix(from.turn ?? 0, 0, v);
    const depth = turn ? `perspective(800px) rotateY(${turn}deg) ` : "";
    return `${depth}translate3d(${shift(from.x, v, 1)}, ${shift(from.y, v, dir)}, 0) rotate(${mix(from.rotate ?? 0, 0, v)}deg) scale(${mix(from.scale ?? 1, 1, v)})`;
  });
  const filter = useTransform(p, (v) => {
    const b = mix(from.blur ?? 0, 0, v);
    return b > 0.05 ? `blur(${b.toFixed(2)}px)` : "none";
  });
  const clipPath = useTransform(p, (v) => {
    const c = mix(from.clip ?? 0, 0, v);
    return c > 0.05 ? wipe(preset, lane, c) : "none";
  });

  return { style: { opacity, transform, filter, clipPath }, mask: preset.mask === true };
}

export function Reveal({
  cue,
  name,
  lane,
  className,
  inner,
  style,
  children,
}: {
  cue: Cue | undefined;
  name: PresetName;
  lane: Lane;
  className?: string;
  inner?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const pose = usePose(cue, name, lane);
  if (pose.mask) {
    return (
      <div className={`overflow-hidden ${className ?? ""}`} style={style}>
        <motion.div className={inner} style={pose.style}>
          {children}
        </motion.div>
      </div>
    );
  }
  return (
    <motion.div className={className} style={{ ...style, ...pose.style }}>
      {children}
    </motion.div>
  );
}
