import { education, profile } from "../content";
import Section from "./Section";
import { CvLink } from "./CvLink";

export default function Hero({ fallback }: { fallback?: React.ReactNode }) {
  return (
    <Section id="top" label="Introduction" className="flex min-h-[100svh] flex-col pb-6 pt-20 sm:pt-24">
      {fallback}
      <div className="label grid grid-cols-2 gap-y-1 text-mute sm:grid-cols-4 lg:grid-cols-12" data-hero>
        <p className="lg:col-span-3">Portfolio / 2026</p>
        <p className="lg:col-span-3">{education.degree}</p>
        <p className="hidden sm:block lg:col-span-3">{education.institution}</p>
        <p className="hidden sm:block lg:col-span-3 lg:text-right">Based in {profile.location}</p>
      </div>

      {/* space for the data field on small screens */}
      <div className="min-h-[30svh] flex-1 lg:min-h-0" />

      <h1 className="relative mt-4 font-medium lg:mt-6 leading-[0.84] tracking-[-0.045em] [font-stretch:76%]">
        <span className="sr-only">Shwe Yamin Oo, also known as Helena</span>
        <span aria-hidden className="block text-[clamp(4.6rem,23vw,9rem)] lg:text-[min(13.2vw,16.5svh,15.5rem)]">
          <span className="rise block overflow-hidden pb-[0.04em]">
            <span style={{ ["--d" as string]: 0 }}>Shwe</span>
          </span>
          <span className="rise block overflow-hidden pb-[0.04em]">
            <span style={{ ["--d" as string]: 1 }}>Yamin</span>
          </span>
          <span className="rise flex items-end gap-[0.12em] overflow-hidden pb-[0.06em]">
            <span style={{ ["--d" as string]: 2 }}>Oo</span>
            <span
              style={{ ["--d" as string]: 3 }}
              className="mb-[0.16em] font-serif text-[0.34em] font-normal italic tracking-[-0.01em] text-brown [font-stretch:100%]"
            >
              — Helena
            </span>
          </span>
        </span>
      </h1>

      <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-5" data-hero style={{ ["--d" as string]: 4 }}>
          <p className="label mb-4 text-deep">{profile.role} · Computer Science student</p>
          <p className="max-w-[30ch] font-serif text-[1.65rem] leading-[1.15] sm:text-[2rem]">
            A curious mind with an analytical approach, learning to turn data into meaningful insight.
          </p>
          <div
            className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4"
            data-hero
            style={{ ["--d" as string]: 5 }}
          >
            <a
              href={`mailto:${profile.email}`}
              className="group inline-flex items-center gap-3 bg-ink px-5 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-deep"
            >
              Email Helena
              <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="link-u text-[15px] font-medium">
              LinkedIn ↗
            </a>
            <CvLink className="link-u text-[15px] font-medium" />
          </div>
        </div>
        <div className="label hidden text-mute lg:col-span-3 lg:col-start-10 lg:block lg:text-right" data-hero style={{ ["--d" as string]: 6 }}>
          <p>Fig. 01: raw observations, unsorted</p>
          <p className="mt-1 text-ink">Scroll to sort ↓</p>
        </div>
      </div>
    </Section>
  );
}
