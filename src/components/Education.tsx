import { education } from "../content";
import Section, { SectionTag } from "./Section";

/** GPA as a number and as a position on its real 0–4.00 scale. */
function GpaScale() {
  const gpa = Number(education.gpa);
  const max = Number(education.gpaScale);
  const pct = (gpa / max) * 100;
  return (
    <figure className="mt-10" aria-label={`GPA ${education.gpa} on a scale of 0 to ${education.gpaScale}`}>
      <div className="relative h-10" aria-hidden>
        {/* track */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-ink/20" />
        {/* filled */}
        <div className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 bg-deep" style={{ width: `${pct}%` }} />
        {/* ticks */}
        {[0, 1, 2, 3, 4].map((t) => (
          <div
            key={t}
            className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-ink/35"
            style={{ left: `${(t / max) * 100}%` }}
          />
        ))}
        {/* marker */}
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${pct}%` }}>
          <div className="h-4 w-4 rounded-full border-2 border-paper bg-deep" />
        </div>
      </div>
      <div className="label relative h-4 text-mute" aria-hidden>
        {[0, 1, 2, 3, 4].map((t) => (
          <span
            key={t}
            className="absolute -translate-x-1/2 tabular-nums first:translate-x-0 last:-translate-x-full"
            style={{ left: `${(t / max) * 100}%` }}
          >
            {t.toFixed(t === 4 ? 2 : 0)}
          </span>
        ))}
      </div>
      <figcaption className="label mt-6 text-mute">Cumulative GPA · {education.gpaScale} scale</figcaption>
    </figure>
  );
}

export default function Education() {
  return (
    <Section id="education" label="Education" className="py-28 lg:py-40">
      <SectionTag index="05" title="Education" />
      <div className="mt-10 grid gap-y-16 lg:grid-cols-12 lg:items-end lg:gap-x-10">
        <div className="lg:col-span-6" data-reveal>
          <p className="flex items-baseline gap-4">
            <span className="font-serif text-[8rem] leading-[0.78] tracking-[-0.03em] text-deep sm:text-[12rem] lg:text-[clamp(12rem,17vw,17rem)]">
              {education.gpa}
            </span>
            <span className="label text-mute">/ {education.gpaScale}</span>
          </p>
          <GpaScale />
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <h2 className="text-[2.6rem] font-medium leading-[0.95] tracking-[-0.035em] sm:text-[3.6rem]" data-reveal>
            {education.institution}
          </h2>
          <dl className="mt-10" data-reveal>
            {[
              ["Degree", education.degree],
              ["Expected graduation", education.expectedGraduation],
              ["Country", education.country],
            ].map(([term, value]) => (
              <div key={term} className="hairline grid grid-cols-[8.5rem_1fr] gap-4 sm:grid-cols-[11rem_1fr] border-t py-4 last:border-b">
                <dt className="label pt-1 text-mute">{term}</dt>
                <dd className="text-lg">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  );
}
