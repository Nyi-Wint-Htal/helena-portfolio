import type { ReactNode } from "react";

type Props = {
  id: string;
  label: string;
  dark?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Layering: section background (z-0) → fixed WebGL field (z-1) → content (z-2).
 * The section itself must not create a stacking context, so the field can
 * sit between its background and its content.
 */
export default function Section({ id, label, dark, className = "", children }: Props) {
  return (
    <section
      id={id}
      data-section
      aria-label={label}
      className={`relative ${dark ? "on-dark text-white" : ""}`}
    >
      {dark && <div aria-hidden className="absolute inset-0 z-0 bg-ink" />}
      <div className={`relative z-[2] mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 ${className}`}>
        {children}
      </div>
    </section>
  );
}

export function SectionTag({ index, title }: { index: string; title: string }) {
  return (
    <p className="label flex items-center gap-3" data-reveal>
      <span className="tabular-nums">{index}</span>
      <span aria-hidden className="h-px w-10 bg-current opacity-40" />
      <span>{title}</span>
    </p>
  );
}
