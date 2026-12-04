"use client";

import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { buildPlan, cameraAt, DEFAULT_PLAN, type Plan } from "@/lib/layout";
import { canvasMeasure, roughMeasure, type Measure } from "@/lib/measure";
import { Backdrop } from "./Backdrop";
import { Blocks } from "./Block";
import { Branches } from "./Branches";
import { Captions } from "./Captions";
import { TimelineContext } from "./context";
import { Hero } from "./Hero";
import { Heads, Lines } from "./Lines";
import { Milestones } from "./Milestones";
import { ScrollHint } from "./ScrollHint";
import { useSteps } from "./useSteps";

export function Timeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState<Plan>(DEFAULT_PLAN);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let measure: Measure = roughMeasure;
    let lastW = 0;
    let lastH = 0;
    let alive = true;
    const update = (force: boolean) => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!force && w === lastW && Math.abs(h - lastH) < 60) return;
      lastW = w;
      lastH = h;
      setPlan(buildPlan(w, h, measure));
    };
    measure = canvasMeasure();
    update(true);
    const observer = new ResizeObserver(() => update(false));
    observer.observe(el);
    document.fonts?.ready.then(() => {
      if (!alive) return;
      measure = canvasMeasure();
      update(true);
    });
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const time = useTransform(scrollYProgress, (p) => p * plan.T);
  const cam = useTransform(time, (t) => cameraAt(plan.camera, t) - plan.play);

  const intro = useMotionValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) {
      intro.set(1);
      return;
    }
    const controls = animate(intro, 1, { duration: 1.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [intro, reduced]);

  const playX = useTransform([cam, intro], ([c, i]: number[]) => c + plan.play * i);
  const trackX = useTransform(cam, (v) => -v);
  useSteps(plan, sectionRef);

  const value = useMemo(() => ({ plan, time, cam, playX }), [plan, time, cam, playX]);

  return (
    <TimelineContext.Provider value={value}>
      <section
        ref={sectionRef}
        id="ajatelg"
        aria-label="Kooliteekond ajateljel"
        className="relative"
        style={{ height: plan.scroll + plan.vh }}
      >
        <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden bg-white">
          <Backdrop />
          <motion.div
            className="absolute left-0 top-0 h-full will-change-transform"
            style={{ x: trackX, width: plan.W }}
          >
            <Lines />
            <Heads />
            <Hero />
            <Milestones />
            <Branches />
            <Blocks />
          </motion.div>
          <Captions />
          <ScrollHint />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-white to-transparent sm:w-16" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-white to-transparent sm:w-16" />
        </div>
      </section>
    </TimelineContext.Provider>
  );
}
