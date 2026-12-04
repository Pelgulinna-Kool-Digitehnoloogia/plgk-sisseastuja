import type { ReactNode } from "react";

export function Eyebrow({
  children,
  color = "#4747ff",
  className = "",
}: {
  children: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 text-[0.72rem] font-bold uppercase tracking-[0.18em] sm:text-xs ${className}`}
    >
      <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />
      {children}
    </span>
  );
}
