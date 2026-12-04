"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { school } from "@/content";
import { useScrollTo } from "./SmoothScroll";

function Wordmark() {
  return (
    <span className="flex flex-col font-bold leading-[0.95] tracking-tight text-pg-purple">
      <span className="text-[15px]">PELGULINNA</span>
      <span className="text-[11px] tracking-[0.32em]">KOOL</span>
    </span>
  );
}

function Logo() {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed || !school.logoSrc) return <Wordmark />;
  return (
    <Image
      ref={ref}
      src={school.logoSrc}
      alt={school.name}
      width={1718}
      height={667}
      unoptimized
      className="h-9 w-auto sm:h-10"
      onError={() => setFailed(true)}
    />
  );
}

export function Header() {
  const scrollTo = useScrollTo();
  const { scrollY } = useScroll();
  const backgroundColor = useTransform(scrollY, [0, 80], ["rgba(255,255,255,0)", "rgba(255,255,255,0.86)"]);
  const borderColor = useTransform(scrollY, [0, 80], ["rgba(27,20,100,0)", "rgba(27,20,100,0.08)"]);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md"
      style={{ backgroundColor, borderColor }}
    >
      <div className="flex h-16 items-center justify-between px-5 sm:h-[72px] sm:px-8">
        <a href={school.website} target="_blank" rel="noreferrer" aria-label={`${school.name} koduleht`}>
          <Logo />
        </a>
        <button
          type="button"
          onClick={() => scrollTo("#tule", 2.4)}
          className="group flex items-center gap-2 rounded-full bg-pg-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pg-purple sm:px-5"
        >
          <span className="hidden sm:inline">Vastuvõtt 1. klassi</span>
          <span className="sm:hidden">Vastuvõtt</span>
          <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </button>
      </div>
    </motion.header>
  );
}
