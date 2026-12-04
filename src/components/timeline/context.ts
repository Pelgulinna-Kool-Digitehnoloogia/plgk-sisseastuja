"use client";

import { useTransform, type MotionValue } from "motion/react";
import { createContext, useContext } from "react";
import type { Cue, Plan } from "@/lib/layout";

type TimelineContextValue = {
  plan: Plan;
  time: MotionValue<number>;
  cam: MotionValue<number>;
  playX: MotionValue<number>;
};

export const TimelineContext = createContext<TimelineContextValue | null>(null);

export function useTimeline() {
  const ctx = useContext(TimelineContext);
  if (!ctx) throw new Error("useTimeline must be used inside <Timeline>");
  return ctx;
}

export function useProgress(cue: Cue | null | undefined) {
  const { time } = useTimeline();
  return useTransform(time, (t) => {
    if (!cue) return 0;
    const v = (t - cue.t) / cue.d;
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
  });
}

export function useActivation(x: number, span: number) {
  const { playX } = useTimeline();
  return useTransform(playX, (v) => {
    const a = (v - x) / span;
    return a < 0 ? 0 : a > 1 ? 1 : a;
  });
}
