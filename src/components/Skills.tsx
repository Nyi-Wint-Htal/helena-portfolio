import { skillGroups, stageLabels, type SkillStage } from "../content";
import Section, { SectionTag } from "./Section";
import Figure from "./Figure";

const columns: SkillStage[] = ["next", "learning", "using"];

function Marker({ stage }: { stage: SkillStage }) {
  // filled = using, half = learning, open = not started
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className="shrink-0">
      <circle
        cx="6"
        cy="6"
        r="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray={stage === "next" ? "2 2" : undefined}
      />
      {stage === "learning" && <path d="M6 1 A5 5 0 0 0 6 11 Z" fill="currentColor" />}
      {stage === "using" && <circle cx="6" cy="6" r="5" fill="currentColor" />}
    </svg>
  );
}

function Token({ name, note, stage }: { name: string; note: string; stage: SkillStage }) {
  const tone =
    stage === "using"
      ? "bg-ink text-white"
      : stage === "learning"
        ? "border border-deep/60 text-deep bg-paper/70"
        : "border border-dashed border-ink/30 text-mute bg-paper/60";
  return (
    <div className={`p-3.5 ${tone}`}>
      <p className="flex items-center gap-2 text-[15px] font-medium">
        <Marker stage={stage} />
        {name}
      </p>
      <p className={`mt-1.5 text-[13px] leading-snug ${stage === "using" ? "text-white/70" : "opacity-80"}`}>{note}</p>
    </div>
  );
}

export default function Skills() {
  return (
    <Section id="skills" label="Skills" className="py-28 lg:py-40">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-10">
        <div className="flex flex-col lg:col-span-6">
          <SectionTag index="02" title="Skills" />
          <h2
            className="mt-8 text-[2.6rem] font-medium leading-[0.95] tracking-[-0.035em] sm:text-[4rem] lg:text-[5.2rem]"
            data-reveal
          >
            Where my skills
            <br />
            stand, <span className="font-serif font-normal italic tracking-normal text-brown">honestly.</span>
          </h2>
          <p className="mt-auto max-w-[42ch] pt-8 text-[1.05rem] leading-relaxed text-ink/80" data-reveal>
            No percentages and no scores. Each tool sits where it really is today, from not started yet to used
            regularly, and moves right as I learn.
          </p>
        </div>
        <Figure index={2} className="lg:col-span-6" boxClassName="h-[30svh] min-h-[220px] lg:h-[46svh]" />
      </div>

      {/* Desktop: category × stage matrix */}
      <div className="mt-16 hidden md:block" data-reveal>
        <div role="table" aria-label="Skills by category and learning stage" className="hairline border-t">
          <div role="row" className="grid grid-cols-[1.1fr_1fr_1fr_1fr]">
            <div role="columnheader" className="label py-4 text-mute">
              Category
            </div>
            {columns.map((c) => (
              <div role="columnheader" key={c} className="hairline border-l px-4 py-4">
                <p className="label flex items-center gap-2">
                  <Marker stage={c} />
                  {stageLabels[c].label}
                </p>
                <p className="mt-1 text-[13px] text-mute">{stageLabels[c].detail}</p>
              </div>
            ))}
          </div>
          {skillGroups.map((g) => (
            <div role="row" key={g.category} className="hairline grid grid-cols-[1.1fr_1fr_1fr_1fr] border-t">
              <div role="rowheader" className="py-5 pr-4 text-[1.35rem] font-medium tracking-tight">
                {g.category}
              </div>
              {columns.map((c) => (
                <div role="cell" key={c} className="hairline flex flex-col gap-2 border-l p-3">
                  {g.skills
                    .filter((s) => s.stage === c)
                    .map((s) => (
                      <Token key={s.name} {...s} />
                    ))}
                </div>
              ))}
            </div>
          ))}
          <div className="hairline grid grid-cols-[1.1fr_3fr] border-t pt-3">
            <span />
            <p className="label flex items-center gap-3 text-mute" aria-hidden>
              <span>Not started</span>
              <span className="h-px flex-1 bg-current opacity-40" />
              <span>→</span>
              <span>Intermediate</span>
            </p>
          </div>
        </div>
      </div>

      {/* Mobile: grouped list */}
      <div className="mt-12 space-y-10 md:hidden">
        {skillGroups.map((g) => (
          <div key={g.category} data-reveal>
            <h3 className="hairline border-b pb-2 text-xl font-medium tracking-tight">{g.category}</h3>
            <ul className="mt-3 space-y-2">
              {g.skills.map((s) => (
                <li key={s.name}>
                  <Token {...s} />
                  <span className="sr-only">Stage: {stageLabels[s.stage].label}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <ul className="label space-y-1.5 text-mute">
          {columns.map((c) => (
            <li key={c} className="flex items-center gap-2">
              <Marker stage={c} /> {stageLabels[c].label}: {stageLabels[c].detail}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
