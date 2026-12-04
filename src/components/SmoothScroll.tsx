"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
import { useCallback, type ReactNode } from "react";

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function useScrollTo() {
  const lenis = useLenis();
  return useCallback(
    (target: string | number, duration = 1.6) => {
      if (lenis) {
        lenis.scrollTo(target, { duration, easing: easeInOutCubic, force: true });
      } else if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: "smooth" });
      } else {
        document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [lenis],
  );
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <ReactLenis root options={{ lerp: 0.075, smoothWheel: !reduced, gestureOrientation: "both" }}>
      {children}
    </ReactLenis>
  );
}
