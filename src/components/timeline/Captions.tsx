"use client";

import { Block } from "./Block";
import { useTimeline } from "./context";

export function Captions() {
  const { plan } = useTimeline();
  const captions = plan.blocks.filter((b) => b.layer === "screen");
  if (!captions.length) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {captions.map((b) => (
        <Block key={b.key} block={b} />
      ))}
    </div>
  );
}
