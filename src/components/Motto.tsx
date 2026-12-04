import { school } from "@/content";

export function Motto({
  className = "",
  animated = true,
  align = "center",
}: {
  className?: string;
  animated?: boolean;
  align?: "center" | "start";
}) {
  const items = [
    { w: `${school.motto[0]},`, cls: "bg-pg-red text-white -rotate-2", d: 0.55 },
    { w: school.motto[1], cls: "bg-pg-yellow text-pg-ink rotate-1", d: 0.65 },
    { w: "ja", cls: "text-pg-purple", d: 0.72, plain: true },
    { w: `${school.motto[2]}.`, cls: "bg-pg-blue text-white -rotate-1", d: 0.78 },
  ];
  return (
    <p
      className={`flex flex-wrap items-center gap-x-2 gap-y-2 font-extrabold tracking-tight ${
        align === "center" ? "justify-center" : "justify-start"
      } ${className}`}
    >
      {items.map((m) => (
        <span
          key={m.w}
          className="inline-block"
          style={animated ? { animation: `intro-pop 0.7s var(--ease-back) ${m.d}s both` } : undefined}
        >
          <span className={`inline-block rounded-lg ${m.plain ? "px-0.5" : "px-3 py-1"} ${m.cls}`}>{m.w}</span>
        </span>
      ))}
    </p>
  );
}
