/**
 * OutputSection — Reusable wrapper for each analysis output block.
 * Brutalist style: numbered index, thick border, optional dark/light variant.
 */

import { ReactNode } from "react";

interface OutputSectionProps {
  index: string;       // e.g. "02"
  title: string;
  subtitle?: string;
  accent?: string;     // border/accent color (defaults to black)
  dark?: boolean;      // dark (inverted) background variant
  children: ReactNode;
}

export default function OutputSection({
  index,
  title,
  subtitle,
  dark = false,
  children,
}: OutputSectionProps) {
  return (
    <section
      className={`border-b-[3px] border-black ${dark ? "bg-black text-white" : "bg-white text-black"}`}
    >
      <div className="container py-12">
        {/* Section header */}
        <div className="flex items-end gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-[3px] ${dark ? "bg-white" : "bg-black"}`} />
            <span
              className={`text-xs font-mono tracking-[0.25em] uppercase ${
                dark ? "text-white/40" : "text-black/40"
              }`}
            >
              {index} /
            </span>
          </div>
          <div>
            <h2
              className={`text-2xl font-black uppercase tracking-tight leading-none ${
                dark ? "text-white" : "text-black"
              }`}
            >
              {title}
            </h2>
            {subtitle && (
              <p
                className={`text-xs font-mono mt-1 ${
                  dark ? "text-white/40" : "text-black/40"
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Content */}
        {children}
      </div>
    </section>
  );
}
