import type { ReactNode } from "react";

export const figureCaptions = [
  "Raw observations, unsorted",
  "Stored: a database of records",
  "Queried: the rows that match",
  "Grouped: patterns emerge",
  "Modelled: a fitted surface",
  "Insight: one clear direction",
];

type Props = {
  /** formation index, 0–5 */
  index: number;
  className?: string;
  boxClassName?: string;
  dark?: boolean;
  /** false: the box has its own content, the shared point field skips it */
  field?: boolean;
  caption?: string;
  children?: ReactNode;
};

/**
 * A framed, empty area that the WebGL field draws into. Nothing else is ever
 * placed inside the box, so the points cannot overlap text.
 */
export default function Figure({ index, className = "", boxClassName = "", dark, field = true, caption, children }: Props) {
  return (
    <div className={`figure-wrap ${className}`} aria-hidden>
      <div data-figure={field ? index : undefined} className={`crop relative ${dark ? "crop-dark" : ""} ${boxClassName}`}>
        {children}
      </div>
      <p className={`label mt-3 flex justify-between gap-4 ${dark ? "text-white/45" : "text-mute"}`}>
        <span>Fig. 0{index + 1}</span>
        <span className="text-right">{caption ?? figureCaptions[index]}</span>
      </p>
    </div>
  );
}
