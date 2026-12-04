"use client";

import { motion, useTransform } from "motion/react";
import { colors, downTrack, upTrack } from "@/content";
import { branchOffset, branchPath } from "@/lib/layout";
import { useTimeline } from "./context";

const PLANNED = "#d9d9e6";
const YELLOW_EDGE = "#e9dc00";

const isYellow = (c: string) => c.toLowerCase() === colors.yellow;
const deepen = (c: string) => (isYellow(c) ? "#f5e800" : c);

export function Lines() {
  const { plan, playX } = useTimeline();
  const main = `M0 ${plan.cy} H${plan.xFork}`;
  const top = branchPath(plan, -1);
  const bottom = branchPath(plan, 1);
  const clipPath = useTransform(playX, (v) => `inset(-40px ${Math.max(0, plan.W - v)}px -40px 0px)`);

  return (
    <>
      <svg
        className="pointer-events-none absolute left-0 top-0"
        width={plan.W}
        height={plan.vh}
        viewBox={`0 0 ${plan.W} ${plan.vh}`}
        aria-hidden
      >
        {[main, top, bottom].map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke={PLANNED}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="0.5 11"
            className="animate-dash-flow"
          />
        ))}
      </svg>
      <motion.svg
        className="pointer-events-none absolute left-0 top-0"
        width={plan.W}
        height={plan.vh}
        viewBox={`0 0 ${plan.W} ${plan.vh}`}
        style={{ clipPath }}
        aria-hidden
      >
        <path d={main} fill="none" stroke={colors.blue} strokeWidth="4" strokeLinecap="round" />
        {[
          { d: top, c: upTrack.color },
          { d: bottom, c: downTrack.color },
        ].map(({ d, c }) => (
          <g key={d}>
            {isYellow(c) && <path d={d} fill="none" stroke={YELLOW_EDGE} strokeWidth="6.5" strokeLinecap="round" />}
            <path d={d} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
        <path d={`M${plan.xFork - 2} ${plan.cy} h4`} stroke={colors.blue} strokeWidth="4" strokeLinecap="round" />
      </motion.svg>
    </>
  );
}

function HeadDot({ color }: { color: string }) {
  return (
    <span className="absolute left-0 top-0 block size-[16px] -translate-x-1/2 -translate-y-1/2">
      <span className="animate-pulse-ring absolute inset-0 rounded-full" style={{ background: color }} />
      <span
        className="absolute inset-0 rounded-full border-[3px] border-white"
        style={{ background: color, boxShadow: `0 0 0 1px ${color}55, 0 6px 18px -2px ${color}aa` }}
      />
    </span>
  );
}

export function Heads() {
  const { plan, playX } = useTimeline();
  const off = useTransform(playX, (v) => branchOffset(v, plan) * plan.D);
  const topY = useTransform(off, (o) => plan.cy - o);
  const bottomY = useTransform(off, (o) => plan.cy + o);
  const mainOpacity = useTransform(playX, [plan.xFork - 6, plan.xFork + 6], [1, 0]);
  const branchOpacity = useTransform(playX, [plan.xFork - 6, plan.xFork + 6, plan.xEnd - 30, plan.xEnd], [0, 1, 1, 0]);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <motion.div className="absolute left-0 top-0" style={{ x: playX, y: plan.cy, opacity: mainOpacity }}>
        <HeadDot color={colors.blue} />
      </motion.div>
      <motion.div className="absolute left-0 top-0" style={{ x: playX, y: topY, opacity: branchOpacity }}>
        <HeadDot color={deepen(upTrack.color)} />
      </motion.div>
      <motion.div className="absolute left-0 top-0" style={{ x: playX, y: bottomY, opacity: branchOpacity }}>
        <HeadDot color={deepen(downTrack.color)} />
      </motion.div>
    </div>
  );
}
