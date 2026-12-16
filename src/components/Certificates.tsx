import { useState } from "react";
import { certificates } from "../content";
import Section, { SectionTag } from "./Section";

export default function Certificates() {
  const [active, setActive] = useState(0);
  const current = certificates[active];
  return (
    <Section id="certificates" label="Certificates" className="py-28 lg:py-40">
      <SectionTag index="06" title="Certificates" />
      <div className="mt-8 grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7">
          <h2 className="text-[2.6rem] font-medium leading-[0.95] tracking-[-0.035em] sm:text-[4rem]" data-reveal>
            Verified coursework
          </h2>
          <p className="mt-4 max-w-[52ch] text-ink/75" data-reveal>
            Online courses and a guided project completed through Coursera. Each one links to its official verification
            page.
          </p>

          <ol className="mt-12 border-b border-ink">
            {certificates.map((c, i) => (
              <li
                key={c.verifyUrl}
                className={`border-t border-ink transition-colors ${i === active ? "lg:bg-white/60" : ""}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                data-reveal
                style={{ ["--d" as string]: i }}
              >
                <article className="grid gap-4 py-6 sm:grid-cols-[3rem_1fr] lg:px-3">
                  <p className="label pt-2 text-mute tabular-nums">0{i + 1}</p>
                  <div>
                    <h3 className="text-[1.5rem] font-medium leading-tight tracking-tight sm:text-[1.85rem]">
                      {c.title}
                    </h3>
                    <dl className="label mt-3 flex flex-wrap gap-x-6 gap-y-1 text-mute">
                      <div className="flex gap-1.5">
                        <dt className="sr-only">Issuer</dt>
                        <dd className="text-ink">{c.issuer}</dd>
                        <dd>via {c.platform}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">Type</dt>
                        <dd className={c.type.startsWith("Project") ? "text-brown" : ""}>{c.type}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">Completed</dt>
                        <dd>
                          <time dateTime={c.isoDate}>{c.date}</time>
                        </dd>
                      </div>
                    </dl>
                    <a href={c.pdf} target="_blank" rel="noopener" className="mt-5 block lg:hidden">
                      <img
                        src={c.preview}
                        alt={`Certificate: ${c.title}`}
                        width={900}
                        height={695}
                        loading="lazy"
                        decoding="async"
                        className="w-full border border-ink/15"
                      />
                    </a>
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
                      <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="link-u">
                        Verify on Coursera ↗<span className="sr-only"> (opens in new tab)</span>
                      </a>
                      <a href={c.pdf} target="_blank" rel="noopener" className="link-u">
                        View PDF<span className="sr-only">: {c.title}</span>
                      </a>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>

        <div className="hidden lg:col-span-5 lg:block">
          <figure className="sticky top-28" data-reveal>
            <a
              href={current.pdf}
              target="_blank"
              rel="noopener"
              className="group block bg-white p-3 shadow-[0_30px_60px_-30px_rgba(17,19,21,0.35)]"
            >
              <img
                key={current.preview}
                src={current.preview}
                alt={`Preview of the certificate: ${current.title}`}
                width={900}
                height={695}
                decoding="async"
                className="w-full"
              />
            </a>
            <figcaption className="label mt-3 flex justify-between text-mute">
              <span>Preview · {current.title}</span>
              <span>
                0{active + 1}/0{certificates.length}
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </Section>
  );
}
