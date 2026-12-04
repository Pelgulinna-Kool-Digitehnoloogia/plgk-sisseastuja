"use client";

import { motion, useTransform } from "motion/react";
import { colors, hero } from "@/content";
import { Eyebrow } from "../Eyebrow";
import { Motto } from "../Motto";
import { useActivation, useTimeline } from "./context";
import { Dot } from "./Station";

function Highlight({ word }: { word: string }) {
  return (
    <span className="relative inline-block">
      <svg
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        className="absolute -bottom-[0.04em] left-[-2%] -z-10 h-[0.4em] w-[104%]"
        aria-hidden
      >
        <path
          d="M6 34 C 90 20, 190 42, 280 28 S 380 30, 394 26"
          pathLength={1}
          fill="none"
          stroke={colors.yellow}
          strokeWidth="46"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, animation: "intro-draw 0.9s var(--ease-out-expo) 0.75s both" }}
        />
      </svg>
      <span className="relative">{word}</span>
    </span>
  );
}

export function Hero() {
  const { plan, cam, time } = useTimeline();
  const w = Math.min(plan.vw - plan.x0 * 2, 900);
  const x = useTransform(cam, (v) => v * 0.32);
  const opacity = useTransform(time, [Math.min(0.3, plan.leave * 0.2), plan.leave], [1, 0]);
  const leadOpacity = useTransform(time, [0, 0.9], [1, 0]);
  const leadY = useTransform(time, [0, 0.9], [0, 22]);
  const startA = useActivation(plan.x0 - 160, 160);

  return (
    <>
      <Dot a={startA} x={plan.x0} y={plan.cy} size={20} color={colors.blue} />
      <motion.div className="absolute left-0 top-0 h-full" style={{ x, opacity }}>
        <div
          className="absolute flex flex-col items-start justify-end"
          style={{ left: plan.x0, top: 0, height: plan.cy - 30, width: w }}
        >
          <div style={{ animation: "intro-fade 0.8s var(--ease-out-expo) 0.05s both" }}>
            <Eyebrow color={colors.red} className="text-pg-purple">
              {hero.eyebrow}
            </Eyebrow>
          </div>
          <h1 className="mt-3 text-[clamp(2.3rem,min(6.6vw,9.6svh),6.4rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-pg-ink">
            {hero.title.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.1em]">
                <span
                  className="inline-block"
                  style={{ animation: `intro-rise 1.1s var(--ease-out-expo) ${0.12 + i * 0.12}s both` }}
                >
                  {line.split(" ").map((word, wi) => (
                    <span key={word}>
                      {wi > 0 && " "}
                      {word === hero.highlight ? <Highlight word={word} /> : word}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </h1>
          <Motto align="start" className="mb-2 mt-4 text-[clamp(0.95rem,1.6vw,1.3rem)]" />
        </div>

        <motion.div
          className="absolute"
          style={{ left: plan.x0, top: plan.cy + 32, width: Math.min(w, 560), opacity: leadOpacity, y: leadY }}
        >
          <p
            className="text-pretty text-[clamp(0.98rem,1.25vw,1.18rem)] leading-relaxed text-gray-600"
            style={{ animation: "intro-fade 0.9s var(--ease-out-expo) 0.9s both" }}
          >
            {hero.lead}
          </p>
        </motion.div>
      </motion.div>
    </>
  );
}
