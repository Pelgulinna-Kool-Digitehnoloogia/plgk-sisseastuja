import { school } from "@/content";

export function Footer() {
  return (
    <footer className="bg-[#1e2939] text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-1 px-5 py-3 text-center text-xs">
        <span>{school.address}</span>
        <span className="hidden text-pg-yellow sm:inline">|</span>
        <a href={`mailto:${school.email}`} className="hover:underline">
          {school.email}
        </a>
        <span className="hidden text-pg-yellow sm:inline">|</span>
        <a href={school.website} target="_blank" rel="noreferrer" className="hover:underline">
          pelgulinnakool.ee
        </a>
      </div>
    </footer>
  );
}
