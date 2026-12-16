import { useEffect, useRef, useState } from "react";

const SRC_LG = "/portrait/helena-color-lg.webp";
const SRC_SM = "/portrait/helena-color-sm.webp";
// block sizes (px) the photo steps through before it is shown sharp
const STEPS = [44, 30, 20, 13, 8, 5, 3];
const STEP_MS = 115;

/**
 * Helena's cut-out photo. On load it resolves from coarse square pixels to
 * full detail (~1s), then stays still. Reduced motion shows it directly.
 */
export default function HeroPhoto({ reducedMotion }: { reducedMotion: boolean }) {
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setDone(true);
      return;
    }
    const el = img.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let timer = 0;
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      const box = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio, 2);
      cv.width = Math.round(box.width * dpr);
      cv.height = Math.round(box.height * dpr);
      const ctx = cv.getContext("2d");
      if (!ctx || !el.naturalWidth) return setDone(true);

      // the same "contain" fit the <img> uses
      const s = Math.min(cv.width / el.naturalWidth, cv.height / el.naturalHeight);
      const w = el.naturalWidth * s;
      const h = el.naturalHeight * s;
      const x = (cv.width - w) / 2;
      const y = (cv.height - h) / 2;
      const small = document.createElement("canvas");
      const sctx = small.getContext("2d")!;

      let i = 0;
      const step = () => {
        if (cancelled) return;
        if (i >= STEPS.length) return setDone(true);
        const block = STEPS[i] * dpr;
        small.width = Math.max(1, Math.round(w / block));
        small.height = Math.max(1, Math.round(h / block));
        sctx.clearRect(0, 0, small.width, small.height);
        sctx.drawImage(el, 0, 0, small.width, small.height);
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(small, x, y, w, h);
        i++;
        timer = window.setTimeout(step, STEP_MS);
      };
      step();
    };

    if (el.complete && el.naturalWidth) run();
    else el.addEventListener("load", run, { once: true });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      el.removeEventListener("load", run);
    };
  }, [reducedMotion]);

  return (
    <>
      <img
        ref={img}
        src={SRC_LG}
        srcSet={`${SRC_SM} 480w, ${SRC_LG} 960w`}
        sizes="(min-width: 1024px) 45vw, 90vw"
        alt="Shwe Yamin Oo (Helena)"
        width={960}
        height={1130}
        fetchPriority="high"
        decoding="async"
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${done ? "opacity-100" : "opacity-0"}`}
      />
      {!reducedMotion && (
        <canvas
          ref={canvas}
          aria-hidden
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${done ? "opacity-0" : "opacity-100"}`}
        />
      )}
    </>
  );
}
