/**
 * Shared, non-React state for the data field. Scroll position is written
 * here by useSectionProgress and read every frame by the WebGL scene, so
 * scrolling never triggers React re-renders.
 */

export type Keyframe = {
  /** formation index, 0–4 (fractional values morph) */
  state: number;
  x: number;
  y: number;
  scale: number;
  opacity: number;
};

/** One keyframe per section, in page order. */
export const desktopKeyframes: Keyframe[] = [
  { state: 0, x: 2.05, y: 0.05, scale: 1.0, opacity: 1 }, // hero
  { state: 1, x: -2.35, y: -0.05, scale: 0.9, opacity: 0.95 }, // about
  { state: 2, x: 0.4, y: 0.1, scale: 1.25, opacity: 0.13 }, // skills (dense: ambient)
  { state: 2, x: -2.85, y: 0.05, scale: 0.64, opacity: 0.9 }, // work
  { state: 3, x: 2.3, y: 0.2, scale: 0.8, opacity: 0.85 }, // experience
  { state: 3, x: -2.75, y: -0.1, scale: 0.6, opacity: 0.75 }, // education
  { state: 3, x: 0.2, y: 0.0, scale: 1.2, opacity: 0.1 }, // certificates (dense: ambient)
  { state: 4, x: 2.05, y: 0.55, scale: 0.85, opacity: 1 }, // contact
];

export const mobileKeyframes: Keyframe[] = [
  { state: 0, x: 0.0, y: 1.1, scale: 0.46, opacity: 0.95 }, // hero
  { state: 1, x: 0.3, y: 0.2, scale: 0.7, opacity: 0.08 }, // text-heavy sections: faint texture
  { state: 2, x: 0.2, y: 0.2, scale: 0.7, opacity: 0.08 },
  { state: 2, x: -0.2, y: 0.2, scale: 0.7, opacity: 0.08 },
  { state: 3, x: 0.2, y: 0.2, scale: 0.6, opacity: 0.08 },
  { state: 3, x: -0.2, y: 0.2, scale: 0.6, opacity: 0.08 },
  { state: 3, x: 0.0, y: 0.2, scale: 0.6, opacity: 0.06 },
  { state: 4, x: 0.0, y: -0.75, scale: 0.46, opacity: 1 }, // contact: the line gets its own space
];

export const fieldStore = {
  /** continuous section index, e.g. 1.4 = 40% of the way from section 1 to 2 */
  progress: 0,
  pointer: { x: 0, y: 0 },
};

export function sampleKeyframes(frames: Keyframe[], t: number): Keyframe {
  const max = frames.length - 1;
  const c = Math.min(Math.max(t, 0), max);
  const i = Math.min(Math.floor(c), max - 1);
  const f = c - i;
  const a = frames[i];
  const b = frames[i + 1];
  const l = (p: number, q: number) => p + (q - p) * f;
  return {
    state: l(a.state, b.state),
    x: l(a.x, b.x),
    y: l(a.y, b.y),
    scale: l(a.scale, b.scale),
    opacity: l(a.opacity, b.opacity),
  };
}
