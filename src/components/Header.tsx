import { useEffect, useRef, useState } from "react";
import { profile } from "../content";

export const nav = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#certificates", label: "Certificates" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[70] bg-ink px-4 py-2 text-sm text-white">
        Skip to content
      </a>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
        <div className="mx-auto flex max-w-[1500px] items-start justify-between px-5 pt-5 sm:px-8 lg:px-12">
          <a
            href="#top"
            className="pointer-events-auto flex items-baseline gap-2"
            aria-label="Shwe Yamin Oo, back to top"
          >
            <span className="text-[15px] font-semibold tracking-tight">Shwe Yamin Oo</span>
            <span className="font-serif text-[17px] italic opacity-80">Helena</span>
          </a>
          <nav aria-label="Primary" className="pointer-events-auto hidden lg:block">
            <ul className="label flex gap-6">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="opacity-75 transition-opacity hover:opacity-100">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href={`mailto:${profile.email}`} className="label link-u pointer-events-auto hidden pb-0.5 lg:block">
            Get in touch
          </a>
          <button
            ref={button}
            type="button"
            className="label pointer-events-auto -mr-2 px-2 py-1 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            Menu
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!open}
        className="on-dark fixed inset-0 z-[60] flex flex-col bg-ink px-5 pb-8 pt-5 text-white sm:px-8 lg:hidden"
      >
        <div className="flex items-start justify-between">
          <span className="text-[15px] font-semibold">Shwe Yamin Oo</span>
          <button
            type="button"
            className="label -mr-2 px-2 py-1"
            onClick={() => {
              setOpen(false);
              button.current?.focus();
            }}
          >
            Close
          </button>
        </div>
        <nav aria-label="Mobile" className="mt-auto">
          <ol className="flex flex-col">
            {nav.map((n, i) => (
              <li key={n.href} className="hairline border-t py-3 last:border-b">
                <a
                  ref={i === 0 ? firstLink : undefined}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between"
                >
                  <span className="text-[2.4rem] font-medium leading-none tracking-tight">{n.label}</span>
                  <span className="label text-sky">0{i + 1}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <a href={`mailto:${profile.email}`} className="label mt-8 text-white/70">
          {profile.email}
        </a>
      </div>
    </>
  );
}
