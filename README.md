# Shwe Yamin Oo (Helena): portfolio

A personal portfolio built around one idea: **Raw data → Explore → Pattern → Insight.**
A single WebGL point field stays behind the page and reorganises as you scroll: an
unsorted cloud (hero), a lattice (about), clusters (skills, work), a fitted surface
(experience, education) and finally one clear line (contact).

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- three.js (plain, no wrapper), lazy-loaded after the page content
- Self-hosted fonts: Instrument Sans, Instrument Serif, JetBrains Mono

## Run locally

```bash
npm install
npm run dev
```

Production build: `npm run build`, then `npm run preview`.

## Editing content

Everything lives in **`src/content.ts`**:

| To… | Do this |
| --- | --- |
| Add the CV | Put the PDF at `public/cv/shwe-yamin-oo-cv.pdf` and set `cvUrl: "/cv/shwe-yamin-oo-cv.pdf"`. Until then the button reads "Request CV" and opens an email. |
| Add a finished project | Edit its entry in `projects`: set `status: "complete"`, add a `description` and optional `link`. |
| Add HR responsibilities | Fill the `responsibilities` array under `experience` (hidden while empty). |
| Move a skill forward | Change its `stage` to `"next"`, `"learning"` or `"using"`. |
| Add a certificate | Add an entry to `certificates`; put the PDF and a `.webp` preview in `public/certificates/`. |

## Notes

- Respects `prefers-reduced-motion` (no drift, no eased morphs, no load animations).
- Without WebGL a static SVG figure is shown instead.
- On phones the field is strong only in the hero and contact sections and stays faint behind text elsewhere.
- Social share image: `public/og-image.png`. After deploying, consider making `og:image` in `index.html` an absolute URL.

## Deploy

Imported into Vercel as a Vite project (build `npm run build`, output `dist`). Every push to `main` redeploys.
