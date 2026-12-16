/** Static stand-in for the WebGL field: shown when WebGL is unavailable. */
export default function FieldFallback() {
  const dots: { x: number; y: number; r: number; c: string }[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(-2 * Math.log(rnd() + 1e-6)) * 60;
    const r = rnd();
    dots.push({
      x: 200 + Math.cos(a) * d * 1.4,
      y: 200 + Math.sin(a) * d,
      r: 1 + r * r * 3,
      c: r > 0.93 ? "#92735d" : r > 0.86 ? "#174a70" : "#111315",
    });
  }
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 400"
      className="pointer-events-none absolute right-0 top-[12%] -z-10 h-[55svh] w-auto opacity-80 lg:right-[4%] lg:top-[18%] lg:h-[70svh]"
    >
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.c} />
      ))}
    </svg>
  );
}
