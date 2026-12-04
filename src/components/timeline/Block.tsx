"use client";

import { motion, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { leave, live } from "@/animation";
import { allCues, hasText, leftOf, type Block as BlockPlan } from "@/lib/layout";
import { useProgress, useTimeline } from "./context";
import { Media } from "./Media";
import { TextBlock } from "./TextBlock";

function placement(b: BlockPlan, vh: number): CSSProperties {
  const left = b.x - leftOf(b);
  if (b.lane === "up") return { left, bottom: vh - b.edge, width: b.width };
  if (b.lane === "down") return { left, top: b.edge, width: b.width };
  return { left, top: b.edge, width: b.width, transform: "translateY(-50%)" };
}

function origin(b: BlockPlan) {
  const y = b.lane === "up" ? "100%" : b.lane === "down" ? "0%" : "50%";
  return `${leftOf(b)}px ${y}`;
}

function useFit(budget: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, budget / Math.max(1, el.offsetHeight)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [budget]);
  return { ref, scale };
}

function lifespan(block: BlockPlan) {
  const start = Math.min(...allCues(block.cues).map((c) => c.t));
  const end = block.exit ? block.exit.t + block.exit.d : start + 4;
  return Number.isFinite(start) ? { t: start, d: Math.max(1, end - start) } : null;
}

export function Block({ block }: { block: BlockPlan }) {
  const { plan } = useTimeline();
  const { ref, scale } = useFit(block.budget);
  const exit = useProgress(block.exit);
  const life = useProgress(block.layer === "screen" ? lifespan(block) : null);
  const style = leave[block.layer];
  const dir = block.lane === "down" ? -1 : 1;
  const opacity = useTransform(exit, (v) => 1 + (style.opacity - 1) * v);
  const filter = useTransform(exit, (v) => {
    const b = (style.blur ?? 0) * v;
    return b > 0.05 ? `blur(${b.toFixed(2)}px)` : "none";
  });
  const transform = useTransform([exit, life], ([v, l]: number[]) => {
    const x = block.layer === "screen" ? live.captionDrift * (1 - 2 * l) : 0;
    const y = (style.y ?? 0) * dir * v;
    const s = (1 + ((style.scale ?? 1) - 1) * v) * scale;
    const turn = (style.turn ?? 0) * v;
    if (!turn && !x && !y && s === 1) return "none";
    const depth = turn ? `perspective(1000px) rotateY(${turn}deg) ` : "";
    return `${depth}translate3d(${x}px, ${y}px, 0) scale(${s})`;
  });
  const text = hasText(block.content);
  const media = block.content.images.length > 0;

  return (
    <div className="pointer-events-none absolute" style={placement(block, plan.vh)}>
      <motion.div style={{ opacity, transform, filter, transformOrigin: origin(block) }}>
        <div ref={ref}>
          {block.mode === "side" ? (
            <div
              className="grid items-stretch gap-[18px]"
              style={{ gridTemplateColumns: `${block.textWidth}px ${block.media.width}px` }}
            >
              <TextBlock block={block} />
              <Media block={block} />
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {media && block.lane === "up" && <Media block={block} />}
              {text && <TextBlock block={block} />}
              {media && block.lane !== "up" && <Media block={block} />}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export function Blocks() {
  const { plan } = useTimeline();
  return (
    <>
      {plan.blocks
        .filter((b) => b.layer === "track")
        .map((b) => (
          <Block key={b.key} block={b} />
        ))}
    </>
  );
}
