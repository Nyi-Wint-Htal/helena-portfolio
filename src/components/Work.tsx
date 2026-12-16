import { milestones, projects } from "../content";
import Section, { SectionTag } from "./Section";
import Figure from "./Figure";

export default function Work() {
  const done = projects.filter((p) => p.status === "complete");
  return (
    <Section id="work" label="Work in progress" className="py-28 lg:py-40">
      <div className="grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
        <div className="order-last lg:order-none lg:col-span-4 lg:row-span-3">
          <Figure index={3} className="lg:sticky lg:top-24" boxClassName="h-[32svh] min-h-[230px] lg:h-[62svh]" />
        </div>
        <div className="lg:col-span-8 lg:col-start-5">
          <SectionTag index="03" title="Work in progress" />
          <h2
            className="mt-8 text-[2.6rem] font-medium leading-[0.95] tracking-[-0.035em] sm:text-[4rem] lg:text-[5.2rem]"
            data-reveal
          >
            {done.length ? "Projects" : "No case studies yet."}
            {!done.length && (
              <span className="mt-2 block font-serif text-[0.72em] font-normal italic tracking-normal text-deep">
                That's deliberate.
              </span>
            )}
          </h2>
          {!done.length && (
            <p className="mt-8 max-w-[52ch] text-[1.05rem] leading-relaxed text-ink/80" data-reveal>
              I'd rather show a few real analyses than a page of borrowed ones. I'm currently building practical data
              analytics projects. Each open slot below gets filled in when the work behind it is finished.
            </p>
          )}
        </div>

        <ol className="lg:col-span-8 lg:col-start-5" aria-label="Projects">
          {projects.map((p, i) => (
            <li
              key={p.id}
              data-reveal
              style={{ ["--d" as string]: i }}
              className={`grid gap-3 py-7 sm:grid-cols-[6rem_1fr_auto] sm:gap-6 ${
                p.status === "complete" ? "hairline border-t" : "border-t border-dashed border-ink/30"
              }`}
            >
              <p className="label pt-1.5 text-mute">{p.id}</p>
              <div>
                <h3 className="text-[1.6rem] font-medium leading-tight tracking-tight sm:text-[1.9rem]">
                  {p.link ? (
                    <a href={p.link} className="link-u" target="_blank" rel="noopener noreferrer">
                      {p.title} ↗
                    </a>
                  ) : (
                    p.title
                  )}
                </h3>
                <p className="mt-2 max-w-[56ch] text-ink/75">{p.description ?? p.focus}</p>
                <ul className="label mt-4 flex flex-wrap gap-x-4 gap-y-1 text-deep" aria-label="Tools">
                  {p.tools.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <p className="label self-start pt-1.5 text-brown">{p.status === "complete" ? "Complete" : "Open slot"}</p>
            </li>
          ))}
        </ol>

        <aside className="mt-6 lg:col-span-5 lg:col-start-5" aria-labelledby="log-title" data-reveal>
          <h3 id="log-title" className="label border-b border-ink pb-2">
            Learning log
          </h3>
          <ol className="mt-2">
            {[...milestones].reverse().map((m) => (
              <li
                key={m.label}
                className="hairline grid grid-cols-[5.8rem_1fr] gap-3 border-b py-3 text-[14px] leading-snug"
              >
                <span className="font-mono text-[12px] text-mute">{m.date}</span>
                <span>{m.label}</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </Section>
  );
}
