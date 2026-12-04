"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import type { IconName } from "@/content";

type Ink = { ink: string; accent: string; draw: MotionValue<number>; fill: MotionValue<number> };

const InkContext = createContext<Ink | null>(null);
const useInk = () => useContext(InkContext)!;

const pivot = (x: number, y: number): CSSProperties => ({
  transformBox: "view-box",
  transformOrigin: `${x}px ${y}px`,
});

function L({ d, color, width = 2.6 }: { d: string; color?: string; width?: number }) {
  const { ink, draw } = useInk();
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color ?? ink}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ pathLength: draw }}
    />
  );
}

function F({ d, color, max = 1 }: { d: string; color?: string; max?: number }) {
  const { accent, fill } = useInk();
  const opacity = useTransform(fill, (v) => v * max);
  return <motion.path d={d} fill={color ?? accent} style={{ opacity }} />;
}

function Dot({ cx, cy, r, color }: { cx: number; cy: number; r: number; color?: string }) {
  const { ink, fill } = useInk();
  return <motion.circle cx={cx} cy={cy} r={r} fill={color ?? ink} style={{ opacity: fill }} />;
}

function Scribble({ d, width = 2.6 }: { d: string; width?: number }) {
  const { accent, fill } = useInk();
  return (
    <motion.path
      d={d}
      pathLength={1}
      fill="none"
      stroke={accent}
      strokeWidth={width}
      strokeLinecap="round"
      className="animate-scribble"
      style={{ strokeDasharray: 1, opacity: fill }}
    />
  );
}

function Loop({ className, style, children }: { className: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <g className={className} style={style}>
      {children}
    </g>
  );
}

function Shapes({ name }: { name: IconName }) {
  const { ink, accent, fill } = useInk();
  const faint = useTransform(fill, (v) => v * 0.15);

  switch (name) {
    case "bell":
      return (
        <>
          <Loop className="animate-swing" style={pivot(24, 7)}>
            <F d="M24 35a3.2 3.2 0 1 0 0.01 0z" />
            <L d="M24 7v3.5" />
            <L d="M14.5 31V22a9.5 9.5 0 0 1 19 0v9l3 4H11.5z" />
            <L d="M20.8 38.5a3.2 3.2 0 0 0 6.4 0" />
          </Loop>
          <L d="M7.5 17c-1.8 2.8-1.8 7.2 0 10" color={accent} />
          <L d="M40.5 17c1.8 2.8 1.8 7.2 0 10" color={accent} />
        </>
      );
    case "clock":
      return (
        <>
          <F d="M24 9a15 15 0 1 1 0 30a15 15 0 1 1 0-30z" max={0.14} />
          <L d="M24 6.5a17.5 17.5 0 1 1 0 35a17.5 17.5 0 1 1 0-35z" />
          <L d="M24 11v2.5M37 24h-2.5M24 37v-2.5M11 24h2.5" width={2.2} />
          <L d="M24 24h-8" width={3} />
          <L d="M24 24V13" width={3} />
          <g className="animate-tick" style={pivot(24, 24)}>
            <F d="M23.1 27.5h1.8V12.5h-1.8z" />
          </g>
          <Dot cx={24} cy={24} r={2.2} />
        </>
      );
    case "pencil":
      return (
        <>
          <L d="M9 39l2.5-7.5 20-20 5 5-20 20z" />
          <L d="M11.5 31.5l5 5" width={2.2} />
          <L d="M31.5 11.5l2.6-2.6a2.4 2.4 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4L36.5 16.5" />
          <F d="M9 39l1.3-4 2.7 2.7z" color={ink} />
          <Scribble d="M16 44c3-2.4 6-2.4 9 0s6 2.4 9 0 6-2.4 9 0" />
        </>
      );
    case "bowl":
      return (
        <>
          <F d="M10 25c3-4.5 25-4.5 28 0z" />
          <L d="M8 25h32a16 16 0 0 1-32 0z" />
          <L d="M18 41.5h12" />
          {[17, 24, 31].map((x, i) => (
            <g key={x} className="animate-steam" style={{ animationDelay: `${i * 0.45}s` }}>
              <motion.path
                d={`M${x} 19c-2-2.5 2-4.5 0-7.5`}
                fill="none"
                stroke={ink}
                strokeWidth="2.2"
                strokeLinecap="round"
                style={{ opacity: fill }}
              />
            </g>
          ))}
        </>
      );
    case "ball":
      return (
        <>
          <motion.ellipse cx="24" cy="43" rx="9" ry="1.8" fill={ink} style={{ opacity: faint }} />
          <Loop className="animate-bounce-soft">
            <F d="M24 7.5a16 16 0 0 1 14.3 8.8C31 19 17 19 9.7 16.3A16 16 0 0 1 24 7.5z" />
            <L d="M24 7.5a16 16 0 1 1 0 32a16 16 0 1 1 0-32z" />
            <L d="M9.7 16.3C17 19 31 19 38.3 16.3" width={2.2} />
            <L d="M8.2 26.5c7.5 3 24.1 3 31.6 0" width={2.2} />
            <L d="M24 7.5c-4.5 6-4.5 26 0 32" width={2.2} />
          </Loop>
        </>
      );
    case "calendar":
      return (
        <>
          <g className="animate-day">
            <F d="M10.5 25.5h5a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z" />
          </g>
          <L d="M9 13h30a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3z" />
          <L d="M6 20.5h36" />
          <L d="M16 9v7M32 9v7" />
          {[13, 20, 27, 34].map((x) => [29, 36].map((y) => <Dot key={`${x}-${y}`} cx={x} cy={y} r={1.5} />))}
        </>
      );
    case "sign":
      return (
        <>
          <F d="M24 11.5H12.5l-4.5 4.5 4.5 4.5H24z" color="#4747ff" />
          <F d="M24 22.5h11.5l4.5 4.5-4.5 4.5H24z" color="#fe4848" />
          <L d="M24 6v35.5" />
          <L d="M24 11.5H12.5l-4.5 4.5 4.5 4.5H24" />
          <L d="M24 22.5h11.5l4.5 4.5-4.5 4.5H24" />
          <L d="M17.5 41.5h13" />
        </>
      );
    case "robot":
      return (
        <>
          <g className="animate-glow">
            <Dot cx={24} cy={9} r={2.8} color={accent} />
          </g>
          <L d="M24 17v-5.2" />
          <L d="M14 17h20a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V21a4 4 0 0 1 4-4z" />
          <g className="animate-blink origin-box">
            <Dot cx={18.5} cy={26} r={2.5} />
            <Dot cx={29.5} cy={26} r={2.5} />
          </g>
          <L d="M20 32.5h8" />
          <L d="M10 24.5H7v6.5h3M38 24.5h3v6.5h-3" width={2.2} />
        </>
      );
    case "cube":
      return (
        <Loop className="animate-hover">
          <F d="M24 6l15 8.5L24 23 9 14.5z" />
          <L d="M24 6l15 8.5v17L24 40 9 31.5v-17z" />
          <L d="M9 14.5L24 23l15-8.5" />
          <L d="M24 23v17" />
        </Loop>
      );
    case "code":
      return (
        <>
          <L d="M8 10h32a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" />
          <L d="M5 16.5h38" width={2.2} />
          {[10, 14.5, 19].map((x) => (
            <Dot key={x} cx={x} cy={13.3} r={1.2} color={accent} />
          ))}
          <L d="M18.5 22.5l-5 4.8 5 4.8" />
          <L d="M29.5 22.5l5 4.8-5 4.8" />
          <L d="M26.5 21l-5 12.5" color={accent} />
          <g className="animate-caret">
            <F d="M36 31.5h3.6v1.8H36z" color={ink} />
          </g>
        </>
      );
    case "rocket":
      return (
        <Loop className="animate-hover">
          <g className="animate-flame" style={pivot(24, 34)}>
            <F d="M20.5 34.5c0 3.8 1.6 6.6 3.5 8.5 1.9-1.9 3.5-4.7 3.5-8.5z" />
          </g>
          <L d="M24 5.5c6 5 8.2 12.2 8.2 19.5V32H15.8v-7c0-7.3 2.2-14.5 8.2-19.5z" />
          <L d="M24 16.8a3.2 3.2 0 1 1 0 6.4a3.2 3.2 0 1 1 0-6.4z" />
          <L d="M15.8 25.5L11 30.5V36l4.8-2.4M32.2 25.5L37 30.5V36l-4.8-2.4" />
        </Loop>
      );
    case "brush":
      return (
        <>
          <F d="M21.6 23.6l3 3c-1 4-4 7.5-9.6 8.6 1-5.6 2.6-9.6 6.6-11.6z" />
          <L d="M41 7c1 1 1 2.6 0 3.6L28.2 23.4l-3.6-3.6L37.4 7c1-1 2.6-1 3.6 0z" />
          <L d="M24.6 19.8l3.6 3.6-3.6 3.2-3-3z" />
          <L d="M21.6 23.6l3 3c-1 4-4 7.5-9.6 8.6 1-5.6 2.6-9.6 6.6-11.6z" />
          <Scribble d="M5 42c4-3 8-3 12 0s8 3 12 0" width={2.8} />
        </>
      );
    case "film":
      return (
        <>
          <L d="M7 12h34a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V14a2 2 0 0 1 2-2z" />
          <L d="M5 17h38M5 31h38" width={2.2} />
          <L d="M18.5 17v14M29.5 17v14" width={2.2} />
          {[8.5, 14, 19.5, 25, 30.5, 36].map((x) => (
            <F key={x} d={`M${x} 13.6h3v1.8h-3z`} color={ink} />
          ))}
          <Dot cx={12} cy={27.5} r={2.4} color={accent} />
          <g className="animate-bounce-soft">
            <Dot cx={24} cy={23} r={2.4} color={accent} />
          </g>
          <Dot cx={35.5} cy={26} r={2.4} color={accent} />
        </>
      );
    case "frame":
      return (
        <>
          <L d="M17 10.5l7-5.5 7 5.5" width={2.2} />
          <L d="M8 10.5h32v26H8z" />
          <L d="M12.5 15h23v17h-23z" width={2.2} />
          <F d="M12.5 32l6.5-7.5 5 5 4-4 7.5 6.5z" />
          <motion.circle cx="29.5" cy="20" r="2.6" fill="#fff400" stroke={ink} strokeWidth="1.6" style={{ opacity: fill }} />
          <L d="M19 42h10" />
        </>
      );
    case "gallery":
      return (
        <>
          <g className="animate-glow">
            <F d="M21 13.5h8v12h-8z" />
          </g>
          <L d="M5 15h10v13H5z" />
          <L d="M18.5 10.5h13v19h-13z" />
          <L d="M35 17h8v10h-8z" />
          <L d="M3.5 38.5h41" />
          <L d="M16.5 38.5v-3.5h15v3.5" width={2.2} />
        </>
      );
    case "cap":
      return (
        <>
          <F d="M4 19l20-9 20 9-20 9z" max={0.3} />
          <L d="M4 19l20-9 20 9-20 9z" />
          <L d="M12 23v8c0 2.6 5.4 5 12 5s12-2.4 12-5v-8" />
          <g className="animate-tassel" style={pivot(38, 21.5)}>
            <L d="M38 21.5v9" width={2.2} />
            <F d="M36.4 30.5h3.2l1.2 4.5h-5.6z" />
          </g>
        </>
      );
  }
}

export function Icon({
  name,
  draw,
  ink,
  accent,
  className = "size-12",
}: {
  name: IconName;
  draw: MotionValue<number>;
  ink: string;
  accent: string;
  className?: string;
}) {
  const fill = useTransform(draw, [0.55, 1], [0, 1]);
  return (
    <InkContext.Provider value={{ ink, accent, draw, fill }}>
      <svg viewBox="0 0 48 48" className={className} aria-hidden>
        <Shapes name={name} />
      </svg>
    </InkContext.Provider>
  );
}
