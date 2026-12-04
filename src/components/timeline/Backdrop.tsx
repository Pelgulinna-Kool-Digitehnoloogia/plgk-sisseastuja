"use client";

import { motion, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { useTimeline } from "./context";

type Shape = {
  fx: number;
  y: number;
  f: number;
  size: number;
  delay: number;
  node: ReactNode;
};

const stroke = { fill: "none", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const SHAPES: Shape[] = [
  { fx: 0.03, y: 82, f: 0.55, size: 64, delay: 0, node: <circle cx="24" cy="24" r="20" stroke="#fe4848" {...stroke} /> },
  { fx: 0.12, y: 14, f: 0.4, size: 54, delay: 1.2, node: <path d="M24 5 L44 41 H4 Z" stroke="#4747ff" {...stroke} /> },
  {
    fx: 0.21,
    y: 88,
    f: 0.7,
    size: 46,
    delay: 0.6,
    node: <rect x="6" y="6" width="36" height="36" rx="6" stroke="#1b1464" {...stroke} transform="rotate(12 24 24)" />,
  },
  { fx: 0.3, y: 12, f: 0.6, size: 70, delay: 2.1, node: <path d="M4 34 A20 20 0 0 1 44 34" stroke="#fe4848" {...stroke} /> },
  { fx: 0.38, y: 86, f: 0.45, size: 40, delay: 0.9, node: <circle cx="24" cy="24" r="18" fill="#fff400" /> },
  { fx: 0.47, y: 16, f: 0.75, size: 56, delay: 1.7, node: <path d="M4 30 q 6 -12 12 0 t 12 0 t 12 0" stroke="#4747ff" {...stroke} /> },
  { fx: 0.55, y: 90, f: 0.5, size: 50, delay: 0.3, node: <path d="M24 6 L42 40 H6 Z" stroke="#fe4848" {...stroke} /> },
  { fx: 0.63, y: 10, f: 0.65, size: 44, delay: 2.4, node: <circle cx="24" cy="24" r="17" stroke="#1b1464" {...stroke} /> },
  {
    fx: 0.71,
    y: 84,
    f: 0.4,
    size: 62,
    delay: 1.1,
    node: <rect x="8" y="8" width="32" height="32" rx="5" stroke="#4747ff" {...stroke} transform="rotate(-10 24 24)" />,
  },
  { fx: 0.8, y: 15, f: 0.55, size: 48, delay: 0.5, node: <path d="M6 24 h36 M24 6 v36" stroke="#fe4848" {...stroke} /> },
  { fx: 0.88, y: 88, f: 0.7, size: 58, delay: 1.9, node: <path d="M4 34 A20 20 0 0 1 44 34" stroke="#1b1464" {...stroke} /> },
  { fx: 0.96, y: 12, f: 0.45, size: 42, delay: 0.8, node: <circle cx="24" cy="24" r="16" fill="#4747ff" opacity="0.5" /> },
];

function ShapeView({ shape }: { shape: Shape }) {
  const { plan, cam } = useTimeline();
  const range = shape.f * (plan.W - plan.vw) + plan.vw;
  const start = shape.fx * range;
  const x = useTransform(cam, (c) => start - c * shape.f);
  const size = plan.mobile ? shape.size * 0.7 : shape.size;
  return (
    <motion.div className="absolute left-0" style={{ x, top: `${shape.y}%`, width: size, height: size }}>
      <div
        className="animate-float size-full"
        style={{ animationDelay: `${-shape.delay}s`, animationDuration: `${6 + shape.delay}s` }}
      >
        <svg viewBox="0 0 48 48" className="size-full overflow-visible" aria-hidden>
          {shape.node}
        </svg>
      </div>
    </motion.div>
  );
}

export function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 opacity-[0.28]" aria-hidden>
      {SHAPES.map((shape) => (
        <ShapeView key={`${shape.fx}-${shape.y}`} shape={shape} />
      ))}
    </div>
  );
}
