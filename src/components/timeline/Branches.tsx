"use client";

import { motion, useTransform } from "motion/react";
import { E } from "@/lib/easing";
import type { Dot as DotPlan, Link as LinkPlan } from "@/lib/layout";
import { useProgress, useTimeline } from "./context";
import { Dot, Pill, Station } from "./Station";

function Link({ link }: { link: LinkPlan }) {
  const a = useProgress({ t: link.t, d: 0.8 });
  const scaleY = useTransform(a, [0, 1], [0, 1], { ease: E.out });
  return (
    <motion.div
      className="pointer-events-none absolute w-0 -translate-x-1/2 border-l-2 border-dashed border-pg-purple/25"
      style={{ left: link.x, top: link.top, height: link.bottom - link.top, scaleY }}
    />
  );
}

function EndDot({ dot }: { dot: DotPlan }) {
  const a = useProgress({ t: dot.t, d: 1 });
  return <Dot a={a} x={dot.x} y={dot.y} size={dot.size} color={dot.color} pulse />;
}

export function Branches() {
  const { plan } = useTimeline();
  return (
    <>
      {plan.links.map((l) => (
        <Link key={l.key} link={l} />
      ))}
      {plan.stations
        .filter((s) => s.group === "branch")
        .map((s) => (
          <Station key={s.key} station={s} />
        ))}
      {plan.pills
        .filter((p) => p.group === "branch")
        .map((p) => (
          <Pill key={p.key} pill={p} />
        ))}
      {plan.dots.map((d) => (
        <EndDot key={d.key} dot={d} />
      ))}
    </>
  );
}
