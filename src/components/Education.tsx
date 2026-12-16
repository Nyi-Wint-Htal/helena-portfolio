import { education } from "../content";
import Section, { SectionTag } from "./Section";

export default function Education() {
  return (
    <Section id="education" label="Education" className="py-28 lg:py-40">
      <div className="grid gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-6 lg:col-start-7">
          <SectionTag index="05" title="Education" />
          <h2
            className="mt-8 text-[2.6rem] font-medium leading-[0.95] tracking-[-0.035em] sm:text-[3.6rem]"
            data-reveal
          >
            {education.institution}
          </h2>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6" data-reveal>
            <div className="hairline col-span-2 border-t pt-3 sm:col-span-1">
              <dt className="label text-mute">Degree</dt>
              <dd className="mt-1 text-lg">{education.degree}</dd>
            </div>
            <div className="hairline col-span-2 border-t pt-3 sm:col-span-1">
              <dt className="label text-mute">Expected graduation</dt>
              <dd className="mt-1 text-lg tabular-nums">{education.expectedGraduation}</dd>
            </div>
            <div className="hairline col-span-2 border-t pt-3">
              <dt className="label text-mute">Cumulative GPA</dt>
              <dd className="mt-2 flex items-baseline gap-3">
                <span className="font-serif text-[6.5rem] leading-[0.8] tracking-[-0.02em] text-deep sm:text-[9rem]">
                  {education.gpa}
                </span>
                <span className="label text-mute">/ {education.gpaScale}</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </Section>
  );
}
