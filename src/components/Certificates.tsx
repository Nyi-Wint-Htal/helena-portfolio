import { useCallback, useEffect, useRef, useState } from "react";
import { certificates } from "../content";
import Section, { SectionTag } from "./Section";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A certificate viewer: a horizontal scroll-snap track (swipe, trackpad,
 * arrow keys), previous/next buttons, and an index list on desktop.
 */
export default function Certificates() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = certificates.length;

  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const next = Math.max(0, Math.min(total - 1, i));
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ left: next * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
    },
    [total],
  );

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1))));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(active - 1);
    }
  };

  const arrowBtn =
    "grid h-12 w-12 place-items-center border border-ink text-lg transition-colors hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-25";

  return (
    <Section id="certificates" label="Certificates" className="py-28 lg:py-40">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <SectionTag index="06" title="Certificates" />
          <h2 className="mt-8 text-[2.6rem] font-medium leading-[0.95] tracking-[-0.035em] sm:text-[4rem]" data-reveal>
            Verified coursework
          </h2>
          <p className="mt-4 max-w-[52ch] text-ink/75" data-reveal>
            Online courses and a guided project completed through Coursera. Each one links to its official verification
            page.
          </p>
        </div>
        <div className="flex items-center gap-5" data-reveal>
          <p className="label tabular-nums" aria-live="polite">
            <span className="text-ink">{pad(active + 1)}</span>
            <span className="text-mute"> / {pad(total)}</span>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className={arrowBtn}
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Previous certificate"
            >
              ←
            </button>
            <button
              type="button"
              className={arrowBtn}
              onClick={() => goTo(active + 1)}
              disabled={active === total - 1}
              aria-label="Next certificate"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* progress */}
      <div className="mt-10 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }} aria-hidden>
        {certificates.map((c, i) => (
          <button
            key={c.verifyUrl}
            type="button"
            tabIndex={-1}
            onClick={() => goTo(i)}
            className={`h-[3px] transition-colors duration-500 ${i === active ? "bg-ink" : "bg-ink/15 hover:bg-ink/40"}`}
          />
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-x-10">
        {/* index (desktop) */}
        <ol className="hidden lg:col-span-4 lg:block" aria-label="Certificate index">
          {certificates.map((c, i) => (
            <li key={c.verifyUrl}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === active ? "true" : undefined}
                className={`group grid w-full grid-cols-[2.5rem_1fr] gap-2 border-t py-5 text-left transition-colors ${
                  i === active ? "border-ink" : "hairline text-ink/45 hover:text-ink"
                }`}
              >
                <span className="label pt-1.5 tabular-nums">{pad(i + 1)}</span>
                <span>
                  <span className="block text-[1.3rem] font-medium leading-tight tracking-tight">{c.title}</span>
                  <span className="label mt-2 block">
                    {c.issuer} · {c.date}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        {/* viewer */}
        <div className="min-w-0 lg:col-span-8">
          <div
            ref={track}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Certificates. Use the arrow keys or swipe to move between them."
            onKeyDown={onKeyDown}
            className="no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          >
            {certificates.map((c, i) => (
              <article
                key={c.verifyUrl}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}: ${c.title}`}
                className="relative w-full shrink-0 snap-center snap-always"
              >
                <a
                  href={c.pdf}
                  target="_blank"
                  rel="noopener"
                  tabIndex={i === active ? 0 : -1}
                  className="block bg-white p-2.5 shadow-[0_30px_60px_-34px_rgba(17,19,21,0.4)] sm:p-4"
                >
                  <img
                    src={c.preview}
                    alt={`Certificate: ${c.title}, ${c.issuer}`}
                    width={900}
                    height={695}
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    className="w-full select-none"
                  />
                </a>
                <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="text-[1.45rem] font-medium leading-tight tracking-tight sm:text-[1.7rem]">
                      {c.title}
                    </h3>
                    <dl className="label mt-3 flex flex-wrap gap-x-5 gap-y-1 text-mute">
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
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
                    <a
                      href={c.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={i === active ? 0 : -1}
                      className="link-u"
                    >
                      Verify on Coursera ↗<span className="sr-only"> (opens in new tab)</span>
                    </a>
                    <a href={c.pdf} target="_blank" rel="noopener" tabIndex={i === active ? 0 : -1} className="link-u">
                      View PDF<span className="sr-only">: {c.title}</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="label mt-6 text-mute lg:hidden" aria-hidden>
            Swipe to see more →
          </p>
        </div>
      </div>
    </Section>
  );
}
