import { stages } from "../content";

/** Which pipeline stage each section belongs to, in page order. */
const sectionStage = [0, 1, 2, 2, 2, 2, 2, 3];

export default function StageReadout({ active }: { active: number }) {
  const stage = sectionStage[Math.min(active, sectionStage.length - 1)];
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-8 left-[14px] z-40 hidden text-white mix-blend-difference lg:block [writing-mode:vertical-rl] rotate-180"
    >
      <div className="label flex items-center gap-3">
        <span className="tabular-nums opacity-60">0{stage + 1} / 04</span>
        <span className="flex flex-col gap-1">
          {stages.map((s, i) => (
            <span
              key={s}
              className="h-6 w-[3px] bg-white transition-opacity duration-500"
              style={{ opacity: i <= stage ? 1 : 0.25 }}
            />
          ))}
        </span>
        <span>{stages[stage]}</span>
      </div>
    </div>
  );
}
