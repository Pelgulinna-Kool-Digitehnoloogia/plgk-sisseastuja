"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { live, pacing } from "@/animation";
import { E } from "@/lib/easing";
import type { Pill as PillPlan, Station as StationPlan } from "@/lib/layout";
import { useProgress, useTimeline } from "./context";
import { Icon } from "./Icon";

const BURST = [
  { deg: -90, c: "#fe4848" },
  { deg: -30, c: "#4747ff" },
  { deg: 30, c: "#fff400" },
  { deg: 90, c: "#1b1464" },
  { deg: 150, c: "#fe4848" },
  { deg: 210, c: "#4747ff" },
];

function Particle({ a, size, deg, c }: { a: MotionValue<number>; size: number; deg: number; c: string }) {
  const r = useTransform(a, [0.06, 0.42], [size * 0.35, size * 0.95], { ease: E.outExpo });
  const rad = (deg * Math.PI) / 180;
  const x = useTransform(r, (v) => Math.cos(rad) * v);
  const y = useTransform(r, (v) => Math.sin(rad) * v);
  const opacity = useTransform(a, [0.06, 0.12, 0.42], [0, 1, 0]);
  const scale = useTransform(a, [0.06, 0.42], [1, 0.3]);
  return (
    <motion.span
      className="absolute left-1/2 top-1/2 -ml-[3px] -mt-[3px] size-[6px] rounded-full"
      style={{ x, y, opacity, scale, background: c, boxShadow: c === "#fff400" ? "0 0 0 1px #e9dc00" : undefined }}
    />
  );
}

function Burst({ a, size, color }: { a: MotionValue<number>; size: number; color: string }) {
  return (
    <span className="absolute inset-0" aria-hidden>
      {BURST.map((b, i) => (
        <Particle key={b.deg} a={a} size={size} deg={b.deg} c={i % 3 === 0 ? color : b.c} />
      ))}
    </span>
  );
}

function Ring({ station }: { station: StationPlan }) {
  const { time } = useTimeline();
  const { t, until, size, color } = station;
  const pathLength = useTransform(time, [t, until], [0, 1], { clamp: true });
  const opacity = useTransform(time, [t, t + 0.35, until, until + 0.6], [0, 1, 1, 0]);
  const pad = 9;
  return (
    <motion.svg
      className="absolute"
      style={{ left: -pad, top: -pad, width: size + pad * 2, height: size + pad * 2, opacity }}
      viewBox="0 0 100 100"
      aria-hidden
    >
      <circle cx="50" cy="50" r="48" fill="none" stroke="#e6e6f0" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      <motion.circle
        cx="50"
        cy="50"
        r="48"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        transform="rotate(-90 50 50)"
        style={{ pathLength }}
      />
    </motion.svg>
  );
}

export function Station({ station }: { station: StationPlan }) {
  const { x, y, size, icon, color, tint, ink, accent } = station;
  const a = useProgress({ t: station.t, d: pacing.station });
  const scale = useTransform(a, [0, 0.16, 0.3], [0.42, 1.12, 1], { ease: [E.out, E.soft] });
  const borderColor = useTransform(a, [0, 0.14], ["#d8d8e6", color]);
  const background = useTransform(a, [0.04, 0.3], ["#ffffff", tint]);
  const ringScale = useTransform(a, [0.04, 0.55], [1, 1.85], { ease: E.out });
  const ringOpacity = useTransform(a, [0.04, 0.12, 0.55], [0, 0.3, 0]);
  const draw = useTransform(a, [0.12, 0.62], [0, 1], { ease: E.inOut });
  const iconOpacity = useTransform(a, [0.08, 0.2], [0, 1]);

  return (
    <div
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: x, top: y, width: size, height: size }}
    >
      {live.ring && <Ring station={station} />}
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{ scale: ringScale, opacity: ringOpacity, background: color }}
      />
      <Burst a={a} size={size} color={color} />
      <motion.span
        className="absolute inset-0 grid place-items-center rounded-full border-[3px] shadow-[0_8px_24px_-12px_rgb(27_20_100/0.45)]"
        style={{ scale, borderColor, background }}
      >
        <motion.span style={{ opacity: iconOpacity }} className="grid place-items-center">
          <Icon name={icon} draw={draw} ink={ink} accent={accent} className="size-[78%] min-w-6" />
        </motion.span>
      </motion.span>
    </div>
  );
}

export function Dot({
  a,
  x,
  y,
  size = 18,
  color,
  pulse = false,
}: {
  a: MotionValue<number>;
  x: number;
  y: number;
  size?: number;
  color: string;
  pulse?: boolean;
}) {
  const scale = useTransform(a, [0, 0.25, 0.45], [0.4, 1.25, 1], { ease: [E.out, E.soft] });
  const background = useTransform(a, [0, 0.2], ["#ffffff", color]);
  const borderColor = useTransform(a, [0, 0.2], ["#d8d8e6", color]);
  return (
    <div
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: x, top: y, width: size, height: size }}
    >
      {pulse && (
        <motion.span className="absolute inset-0" style={{ opacity: a }}>
          <span className="animate-pulse-ring absolute inset-0 rounded-full" style={{ background: color }} />
        </motion.span>
      )}
      <motion.span
        className="absolute inset-0 rounded-full border-[3px]"
        style={{ scale, background, borderColor, boxShadow: "0 0 0 4px #ffffff" }}
      />
    </div>
  );
}

const PILL = {
  chapter:
    "bg-pg-blue px-4 py-2 text-[11px] tracking-[0.2em] text-white shadow-[0_10px_30px_-10px_rgb(71_71_255/0.8)] ring-[6px] ring-white sm:text-xs",
  grade:
    "bg-white px-3 py-1.5 text-[11px] tracking-[0.12em] text-pg-purple shadow-[0_8px_22px_-10px_rgb(27_20_100/0.5)] ring-1 ring-pg-purple/10",
};

export function Pill({ pill }: { pill: PillPlan }) {
  const a = useProgress({ t: pill.t, d: 0.9 });
  const scale = useTransform(a, [0, 0.55, 1], [0.3, 1.1, 1], { ease: [E.out, E.soft] });
  const opacity = useTransform(a, [0, 0.3], [0, 1]);
  return (
    <motion.div
      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full font-bold uppercase ${PILL[pill.variant]}`}
      style={{ left: pill.x, top: pill.y, scale, opacity }}
    >
      {pill.text}
    </motion.div>
  );
}
