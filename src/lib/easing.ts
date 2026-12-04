import { cubicBezier } from "motion/react";

export const E = {
  linear: (v: number) => v,
  out: cubicBezier(0.22, 1, 0.36, 1),
  outExpo: cubicBezier(0.16, 1, 0.3, 1),
  in: cubicBezier(0.55, 0, 0.9, 0.4),
  inOut: cubicBezier(0.65, 0, 0.35, 1),
  soft: cubicBezier(0.45, 0, 0.55, 1),
  back: cubicBezier(0.34, 1.56, 0.64, 1),
};

export type EaseName = keyof typeof E;
