"use client";

import { motion, useTransform } from "motion/react";
import Image from "next/image";
import type { ReactNode } from "react";
import { live, parts } from "@/animation";
import type { Block, Cue } from "@/lib/layout";
import { useProgress } from "./context";
import { Reveal } from "./Reveal";

function Drift({ cue, children }: { cue: Cue | undefined; children: ReactNode }) {
  const p = useProgress(cue ? { t: cue.t, d: live.imageBeats } : null);
  const scale = useTransform(p, (v) => live.imageZoom + (1 - live.imageZoom) * v);
  return (
    <motion.div className="absolute inset-0" style={{ scale }}>
      {children}
    </motion.div>
  );
}

export function Media({ block }: { block: Block }) {
  const { content, cues, lane, media, mode } = block;
  const name = content.animation?.image ?? parts.image;
  const { cols, rows, span } = media.grid;

  return (
    <div
      className="grid w-full gap-2"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        height: mode === "side" ? "100%" : media.height,
        minHeight: mode === "side" ? 140 : undefined,
      }}
    >
      {content.images.map((image, k) => (
        <Reveal
          key={`${image.src}-${k}`}
          cue={cues.images[k]}
          name={name}
          lane={lane}
          className="relative overflow-hidden rounded-2xl border border-pg-purple/10 bg-pg-purple/5"
          inner="absolute inset-0"
          style={k === 0 && span > 1 ? { gridColumn: `span ${span}` } : undefined}
        >
          <Drift cue={cues.images[k]}>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 768px) 90vw, 36vw"
              className="object-cover"
            />
          </Drift>
        </Reveal>
      ))}
    </div>
  );
}
