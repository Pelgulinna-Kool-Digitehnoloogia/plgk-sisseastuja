"use client";

import { useTimeline } from "./context";
import { Pill, Station } from "./Station";

export function Milestones() {
  const { plan } = useTimeline();
  return (
    <>
      {plan.pills
        .filter((p) => p.group === "main")
        .map((p) => (
          <Pill key={p.key} pill={p} />
        ))}
      {plan.stations
        .filter((s) => s.group === "main")
        .map((s) => (
          <Station key={s.key} station={s} />
        ))}
    </>
  );
}
