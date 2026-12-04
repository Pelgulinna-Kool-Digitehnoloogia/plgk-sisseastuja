"use client";

import { parts } from "@/animation";
import type { Block, Content } from "@/lib/layout";
import { Eyebrow } from "../Eyebrow";
import { useScrollTo } from "../SmoothScroll";
import { Reveal } from "./Reveal";

function Title({ content }: { content: Content }) {
  if (!content.mark) return <span style={{ color: content.titleColor }}>{content.title}</span>;
  return (
    <span className="relative inline-block" style={{ color: content.titleColor }}>
      <span
        className="absolute inset-x-[-3%] bottom-[0.06em] -z-10 h-[0.42em] rounded-sm"
        style={{ background: content.mark }}
      />
      <span className="relative">{content.title}</span>
    </span>
  );
}

export function TextBlock({ block }: { block: Block }) {
  const scrollTo = useScrollTo();
  const { content: c, cues, lane, align, fonts } = block;
  const action = c.action;
  const anim = { ...parts, ...c.animation };
  const items =
    align === "center"
      ? "items-center text-center"
      : align === "right"
        ? "items-end text-right"
        : "items-start text-left";
  const justify = align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start";

  return (
    <div className={`flex flex-col gap-2 ${items}`}>
      {c.label && (
        <Reveal cue={cues.label} name={anim.label} lane={lane}>
          <Eyebrow color={c.color} className="text-pg-purple">
            {c.label}
          </Eyebrow>
        </Reveal>
      )}
      {c.title && (
        <Reveal cue={cues.title} name={anim.title} lane={lane} className="w-full">
          <h3
            className="pb-[0.1em] font-extrabold leading-[1.08] tracking-[-0.03em] text-pg-ink"
            style={{
              fontSize: fonts.title,
              fontFamily: c.titleFont?.family,
              fontWeight: c.titleFont?.weight,
              letterSpacing: c.titleFont ? `${c.titleFont.tracking}em` : undefined,
            }}
          >
            <Title content={c} />
          </h3>
        </Reveal>
      )}
      {c.lines.map((line, k) => (
        <Reveal key={`${k}-${line}`} cue={cues.lines[k]} name={anim.text} lane={lane} className="w-full">
          <p className="text-pretty leading-snug text-gray-600" style={{ fontSize: fonts.text }}>
            {line}
          </p>
        </Reveal>
      ))}
      {c.chips.length > 0 && (
        <ul className={`mt-1 flex w-full flex-wrap gap-1.5 ${justify}`}>
          {c.chips.map((chip, k) => (
            <li key={chip}>
              <Reveal cue={cues.chips[k]} name={anim.chips} lane={lane}>
                <span
                  className="block rounded-full border-[1.5px] bg-white px-3 py-1 text-[12px] font-semibold leading-5 text-pg-purple sm:text-[13px]"
                  style={{ borderColor: `${c.color}55` }}
                >
                  {chip}
                </span>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
      {action && (
        <Reveal cue={cues.action} name={anim.button} lane={lane} className="mt-3">
          <button
            type="button"
            onClick={() => scrollTo(action.target)}
            className="group pointer-events-auto flex items-center gap-2 rounded-full bg-pg-blue px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-pg-purple sm:text-base"
          >
            {action.label}
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </button>
        </Reveal>
      )}
    </div>
  );
}
