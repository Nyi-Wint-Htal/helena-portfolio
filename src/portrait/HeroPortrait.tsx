import { useEffect, useRef, useState } from "react";

/**
 * Hosts the 3D portrait. Shows the plain cut-out photo when WebGL is not
 * available or the 3D view fails to start.
 */
export default function HeroPortrait({ webgl, mobile, reducedMotion }: { webgl: boolean | null; mobile: boolean; reducedMotion: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!webgl || !host.current) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    import("./heroPortrait")
      .then(({ mountHeroPortrait }) => mountHeroPortrait(host.current!, { mobile, reducedMotion }))
      .then((d) => {
        if (cancelled) d();
        else dispose = d;
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [webgl, mobile, reducedMotion]);

  if (webgl === false || failed) {
    return (
      <img
        src="/portrait/helena-color-lg.webp"
        alt=""
        width={960}
        height={1130}
        className="absolute inset-0 m-auto h-full w-full object-contain"
      />
    );
  }
  return <div ref={host} className="absolute inset-0" />;
}
