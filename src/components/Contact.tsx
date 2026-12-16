import { profile } from "../content";
import Section, { SectionTag } from "./Section";
import { CvLink } from "./CvLink";
import Figure from "./Figure";

export default function Contact() {
  return (
    <Section id="contact" label="Contact" dark className="flex min-h-[100svh] flex-col pb-8 pt-28 lg:pt-36">
      <div className="text-sky">
        <SectionTag index="07" title="Contact" />
      </div>
      <div className="grid gap-y-12 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7">
          <h2
            className="mt-10 max-w-[13ch] text-[3.2rem] font-medium leading-[0.92] tracking-[-0.04em] sm:text-[5.5rem] lg:text-[6.2rem]"
            data-reveal
          >
            Let's turn information into{" "}
            <span className="font-serif font-normal italic tracking-[-0.01em] text-sky">insight.</span>
          </h2>
          <p className="mt-8 max-w-[44ch] text-[1.05rem] leading-relaxed text-white/70" data-reveal>
            I'm open to internships, entry-level opportunities, study collaborations and conversations about data. The
            quickest way to reach me is email.
          </p>
        </div>
        <Figure index={5} dark className="self-end lg:col-span-5" boxClassName="h-[30svh] min-h-[200px] lg:h-[44svh]" />
      </div>

      <div className="mt-auto pt-8 lg:pt-16">
        <a href={`mailto:${profile.email}`} className="group block border-t border-white/25 py-6 sm:py-8" data-reveal>
          <span className="label text-white/50">Email</span>
          <span className="mt-2 flex items-center justify-between gap-4 text-[1.15rem] [overflow-wrap:anywhere] font-medium tracking-tight sm:text-[2.6rem] lg:text-[3.4rem]">
            {profile.email}
            <span aria-hidden className="shrink-0 text-sky transition-transform group-hover:translate-x-2">
              →
            </span>
          </span>
        </a>
        <div className="grid border-t border-white/25 sm:grid-cols-2" data-reveal>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between border-b border-white/25 py-6 sm:border-b-0 sm:border-r sm:pr-8"
          >
            <span className="text-xl font-medium sm:text-2xl">LinkedIn</span>
            <span className="label text-white/60 group-hover:text-sky">Open profile ↗</span>
          </a>
          <CvLink className="group flex items-center justify-between py-6 sm:pl-8">
            <span className="text-xl font-medium sm:text-2xl">Curriculum vitae</span>
            <span className="label text-white/60 group-hover:text-sky">
              {profile.cvUrl ? "Download PDF ↓" : "Request by email →"}
            </span>
          </CvLink>
        </div>

        <footer className="label mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-white/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Shwe Yamin Oo</p>
          <p>Raw data → Explore → Pattern → Insight</p>
          <a href="#top" className="hover:text-white">
            Back to top ↑
          </a>
        </footer>
      </div>
    </Section>
  );
}
