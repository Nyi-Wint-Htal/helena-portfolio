import { experience } from "../content";
import Section, { SectionTag } from "./Section";
import Figure from "./Figure";

export default function Experience() {
  return (
    <Section id="experience" label="Experience" className="py-28 lg:py-40">
      <div className="grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7">
          <SectionTag index="04" title="Experience" />
          {experience.map((e) => (
            <article key={e.organization} className="mt-10">
              <div className="label flex items-center gap-3" data-reveal>
                <span className="live-dot inline-block h-2 w-2 rounded-full bg-sky" aria-hidden />
                <span>
                  <time>{e.start}</time> – {e.end}
                </span>
              </div>
              <h2
                className="mt-6 text-[5.5rem] font-medium leading-[0.85] tracking-[-0.05em] sm:text-[9rem] lg:text-[12rem]"
                data-reveal
              >
                {e.role}
              </h2>
              <p className="mt-4 font-serif text-[1.9rem] italic leading-tight sm:text-[2.4rem]" data-reveal>
                {e.organization}
              </p>
              <p className="mt-6 max-w-[48ch] text-[1.05rem] leading-relaxed text-ink/80" data-reveal>
                {e.summary}
              </p>
              {e.responsibilities.length > 0 && (
                <ul className="mt-6 max-w-[56ch] space-y-2" data-reveal>
                  {e.responsibilities.map((r) => (
                    <li key={r} className="hairline border-t pt-2">
                      {r}
                    </li>
                  ))}
                </ul>
              )}

              {/* a real time axis: started Nov 2026, ongoing */}
              <div className="mt-12 max-w-xl" aria-hidden data-reveal>
                <div className="relative h-6">
                  <span className="absolute left-0 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-ink" />
                  <span className="absolute left-3 right-0 top-1/2 border-t border-ink" style={{ right: "35%" }} />
                  <span
                    className="absolute right-0 top-1/2 border-t border-dashed border-ink/40"
                    style={{ left: "65%" }}
                  />
                </div>
                <div className="label mt-1 flex justify-between text-mute">
                  <span>{e.start}</span>
                  <span>{e.end} →</span>
                </div>
              </div>
            </article>
          ))}
        </div>
        <Figure index={4} className="self-center lg:col-span-5" boxClassName="h-[32svh] min-h-[230px] lg:h-[58svh]" />
      </div>
    </Section>
  );
}
