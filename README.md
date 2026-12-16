# Shwe Yamin Oo (Helena): portfolio

A personal portfolio built around one idea: **Raw data → Stored → Queried → Pattern → Insight.**
Each section has a framed figure (`src/components/Figure.tsx`). A single WebGL canvas draws
the point field only inside those frames, so it never overlaps text. As a frame scrolls
into view, the points rearrange from the previous figure's shape into its own:

| Fig. | Section | Formation |
| --- | --- | --- |
| 01 | Hero | 3D portrait (see below); the raw cloud is formation 0 for the database to morph from |
| 02 | About | A database: three stacked disks of records |
| 03 | Skills | A table; rows matching a query light up |
| 04 | Work | Clusters |
| 05 | Experience | A fitted surface |
| 06 | Contact | One clear line |

## Hero portrait

`src/portrait/heroPortrait.ts` renders Helena's photo as a depth relief: a
background-removed cut-out (`public/portrait/helena-color-*.webp`) displaced by
a packed map (`helena-data-*.png`: R = depth, G = distance from the edge,
B = mask). Depth comes from a monocular depth model, then cleaned up: the
model's top-to-bottom slope was removed, deep pits filled, noise smoothed,
and depth extended past the outline so edges don't smear. Mouse tilt is capped
at about ±17°, where that depth holds up.

The intro: raw data points converge onto her shape, the surface resolves cell
by cell outward from the face, and the figure swells into depth while turning
to face the viewer. Reduced motion shows the finished portrait; without WebGL
the plain cut-out photo is shown.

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
- Social share image: `public/og-image.png`. Its absolute URL in `index.html` points to https://helena-portfolio-ten.vercel.app; update it if the domain changes.

## Deploy

Imported into Vercel as a Vite project (build `npm run build`, output `dist`). Every push to `main` redeploys.
