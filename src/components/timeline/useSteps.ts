"use client";

import { useLenis } from "lenis/react";
import { useEffect, type RefObject } from "react";
import type { Plan } from "@/lib/layout";

const FORWARD = ["ArrowRight", "ArrowDown"];
const BACKWARD = ["ArrowLeft", "ArrowUp"];
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

export function useSteps(plan: Plan, sectionRef: RefObject<HTMLElement | null>) {
  const lenis = useLenis();

  useEffect(() => {
    const section = sectionRef.current;
    if (!lenis || !section) return;
    let pending: number | null = null;
    let expires = 0;

    const onKey = (e: KeyboardEvent) => {
      const dir = FORWARD.includes(e.key) ? 1 : BACKWARD.includes(e.key) ? -1 : 0;
      if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable='true']")) return;
      const top = section.offsetTop;
      const now = pending !== null && performance.now() < expires ? pending : (lenis.targetScroll - top) / plan.beat;
      if (now < -0.05 || now > plan.T + 0.05) return;
      const marks = plan.checkpoints;
      const next = dir > 0 ? marks.find((m) => m > now + 0.05) : [...marks].reverse().find((m) => m < now - 0.05);
      if (next === undefined) return;
      e.preventDefault();
      pending = next;
      expires = performance.now() + 1300;
      lenis.scrollTo(top + next * plan.beat, { duration: 1.2, easing: ease });
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lenis, plan, sectionRef]);
}
