"use client";

import { motion, useTransform } from "motion/react";
import { hero } from "@/content";
import { useTimeline } from "./context";

export function ScrollHint() {
  const { time } = useTimeline();
  const opacity = useTransform(time, [0, 0.5], [1, 0]);
  const y = useTransform(time, [0, 0.5], [0, 14]);

  return (
    <motion.div
      className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex justify-center sm:bottom-8"
      style={{ opacity, y }}
      aria-hidden
    >
      <div
        className="flex flex-col items-center gap-2.5"
        style={{ animation: "intro-fade 0.9s var(--ease-out-expo) 1.5s both" }}
      >
        <span className="relative block h-10 w-[26px] rounded-full border-2 border-pg-purple/60 [@media(pointer:coarse)]:hidden">
          <span className="animate-wheel absolute left-1/2 top-2 h-2 w-1 -translate-x-1/2 rounded-full bg-pg-purple" />
        </span>
        <svg
          viewBox="0 0 24 24"
          className="animate-nudge hidden size-6 text-pg-purple/70 [@media(pointer:coarse)]:block"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-pg-purple/70">{hero.scroll}</span>
      </div>
    </motion.div>
  );
}
