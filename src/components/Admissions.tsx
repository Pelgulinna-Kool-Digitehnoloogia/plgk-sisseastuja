"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { admissions, school } from "@/content";
import { E } from "@/lib/easing";
import { Eyebrow } from "./Eyebrow";
import { Motto } from "./Motto";
import { useScrollTo } from "./SmoothScroll";

const STEP_COLORS = ["#fe4848", "#4747ff", "#1b1464"];

function Step({ i, reveal }: { i: number; reveal: MotionValue<number> }) {
  const step = admissions.steps[i];
  const a = 0.15 + i * 0.12;
  const opacity = useTransform(reveal, [a, a + 0.45], [0, 1]);
  const y = useTransform(reveal, [a, a + 0.6], [30, 0], { ease: E.out });
  const bar = useTransform(reveal, [a + 0.1, a + 0.7], [0, 1], { ease: E.out });
  return (
    <motion.li style={{ opacity, y }} className="relative pt-6 text-left">
      <div className="absolute inset-x-0 top-0 h-px bg-gray-200" />
      <motion.div
        className="absolute left-0 top-[-1px] h-[3px] w-24 origin-left rounded-full"
        style={{ scaleX: bar, background: STEP_COLORS[i] }}
      />
      <div className="text-[2.6rem] font-extrabold leading-none tracking-[-0.04em]" style={{ color: STEP_COLORS[i] }}>
        {String(i + 1).padStart(2, "0")}
      </div>
      <h3 className="mt-4 text-xl font-extrabold tracking-tight text-pg-ink">{step.title}</h3>
      <p className="text-pretty mt-2 leading-relaxed text-gray-600">{step.text}</p>
    </motion.li>
  );
}

const link = "underline decoration-pg-blue/30 decoration-2 underline-offset-4 hover:decoration-pg-blue";

export function Admissions() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: reveal } = useScroll({ target: ref, offset: ["start 95%", "start 30%"] });
  const scrollTo = useScrollTo();

  const titleY = useTransform(reveal, [0, 0.5], ["105%", "0%"], { ease: E.outExpo });
  const fade = useTransform(reveal, [0, 0.4], [0, 1]);
  const underline = useTransform(reveal, [0.2, 0.6], [0, 1], { ease: E.out });
  const late = useTransform(reveal, [0.55, 0.95], [0, 1]);

  return (
    <section id="tule" aria-labelledby="tule-title" className="relative">
      <div ref={ref} className="mx-auto flex max-w-5xl flex-col items-center px-5 pb-32 pt-24 text-center sm:pt-28">
        <motion.div style={{ opacity: fade }}>
          <Eyebrow color="#fe4848" className="text-pg-purple">
            {admissions.label}
          </Eyebrow>
        </motion.div>
        <h2
          id="tule-title"
          className="mt-4 overflow-hidden pb-[0.1em] text-[clamp(2.6rem,6.4vw,5.4rem)] font-extrabold leading-[1] tracking-[-0.04em] text-pg-ink"
        >
          <motion.span className="block" style={{ y: titleY }}>
            {admissions.title}
          </motion.span>
        </h2>
        <motion.div className="mt-4 h-1.5 w-24 rounded-full bg-pg-blue" style={{ scaleX: underline }} />
        <motion.p style={{ opacity: fade }} className="mt-6 text-lg text-gray-600 sm:text-xl">
          {admissions.lead}
        </motion.p>

        <ol className="mt-14 grid w-full gap-10 sm:gap-8 md:grid-cols-3">
          {admissions.steps.map((s, i) => (
            <Step key={s.title} i={i} reveal={reveal} />
          ))}
        </ol>

        <motion.div style={{ opacity: late }} className="mt-14 flex w-full flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-2 text-gray-600">
            <span className="text-sm">{admissions.contact}:</span>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-semibold text-pg-purple">
              <a className={link} href={`mailto:${school.email}`}>
                {school.email}
              </a>
              <a className={link} href={`tel:+372${school.phone.replace(/\s/g, "")}`}>
                {school.phone}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={school.admissionsUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-2 rounded-full bg-pg-blue px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-pg-purple"
            >
              {admissions.primary}
              <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </a>
            <button
              type="button"
              onClick={() => scrollTo(0, 2.6)}
              className="flex items-center gap-2 rounded-full border-2 border-pg-purple/15 px-6 py-3 text-base font-semibold text-pg-purple transition-colors hover:border-pg-purple/40"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M4 12a8 8 0 1 0 2.6-5.9" />
                <path d="M4 4v4.5h4.5" />
              </svg>
              {admissions.secondary}
            </button>
          </div>

          <Motto className="mt-10 text-xl sm:text-2xl" animated={false} />
        </motion.div>
      </div>
    </section>
  );
}
