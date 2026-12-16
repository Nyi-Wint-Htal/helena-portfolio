import Section, { SectionTag } from "./Section";
import Figure from "./Figure";

const traits = [
  { field: "temperament", value: "quiet, thoughtful" },
  { field: "drive", value: "curious, analytical" },
  { field: "instinct", value: "creative, artistic" },
  { field: "direction", value: "ambitious, goal-oriented" },
  { field: "manner", value: "friendly, approachable, outspoken" },
];

export default function About() {
  return (
    <Section id="about" label="About" className="py-28 lg:py-44">
      <div className="grid gap-y-12 lg:grid-cols-12 lg:gap-x-10">
        <div className="order-last lg:order-none lg:col-span-5">
          <Figure index={1} className="lg:sticky lg:top-24" boxClassName="h-[34svh] min-h-[240px] lg:h-[68svh]" />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <SectionTag index="01" title="About" />
          <h2
            className="mt-8 font-serif text-[2.4rem] leading-[1.02] tracking-[-0.01em] sm:text-[3.4rem] lg:text-[4.2rem]"
            data-reveal
          >
            Quiet while I'm working a problem out. <em className="text-deep">Outspoken</em> once I've found something
            worth saying.
          </h2>

          <div className="mt-12 grid gap-6 text-[1.05rem] leading-relaxed text-ink/85 sm:grid-cols-2 sm:gap-8">
            <p data-reveal>
              I'm a Computer Science student at Rangsit University in Thailand, working toward a career as a data
              analyst. What draws me to data is that it rewards patience: the answer is often already there, waiting for
              someone to look carefully enough.
            </p>
            <p data-reveal style={{ ["--d" as string]: 1 }}>
              I'm at the beginning of that path, building foundations in spreadsheets, SQL and Python one course at a
              time. I like practical problems, where a finding changes a decision, and I'm especially interested in
              where technology meets business.
            </p>
          </div>

          <figure className="mt-16" data-reveal style={{ ["--d" as string]: 2 }}>
            <figcaption className="label mb-3 flex justify-between text-mute">
              <span>
                <span className="text-deep">helena</span>.describe()
              </span>
              <span>5 rows × 2 columns</span>
            </figcaption>
            <table className="w-full border-collapse font-mono text-[13px]">
              <thead>
                <tr className="hairline border-y text-left text-mute">
                  <th scope="col" className="w-10 py-2 font-normal">
                    #
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    field
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    value
                  </th>
                </tr>
              </thead>
              <tbody>
                {traits.map((t, i) => (
                  <tr key={t.field} className="hairline border-b">
                    <td className="py-2.5 text-mute tabular-nums">{i}</td>
                    <th scope="row" className="py-2.5 pr-4 text-left font-normal text-brown">
                      {t.field}
                    </th>
                    <td className="py-2.5">"{t.value}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        </div>
      </div>
    </Section>
  );
}
