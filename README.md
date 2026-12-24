# Stefano Blando — research website

Source of [stefano-blando.github.io](https://stefano-blando.github.io), in English and Italian.

PhD candidate in Artificial Intelligence at Scuola Superiore Sant'Anna and the University of Pisa.
I build agent-based models of the economy to study how households and firms learn from one another,
how shocks spread through economic networks, and what policy can change.

## Built with

- [Astro](https://astro.build/), static output, every route in both languages
- [Pagefind](https://pagefind.app/) for search, one index per language
- `three.js` for the homepage particle cloud and the ClimX globe, [Lenis](https://lenis.darkroom.engineering/) for its scroll
- Interactive figures on project pages: small modules in `src/widgets/`, mounted from markdown with `<div data-widget="name">`
- GitHub Pages, deployed from `main` by `.github/workflows/deploy.yml` (tests, then build)

## Running it locally

```bash
npm ci
npm run dev       # http://localhost:4321
npm test          # generators, dictionary, citations
npm run build     # generators → astro build → Pagefind index, into dist/
npm run figures   # regenerate the cover figures (needs a local headless Chrome)
```

`npm run universe` regenerates the files under `src/data/` that the pages read; `npm run build` runs it
for you. `src/data/authors/me.yaml` and `me-it.yaml` are the source for the experience page and the CV data.

## What is where

| | |
|---|---|
| `src/content/` | the writing: projects, publications, posts (one folder per entry, `index.md` + `index.it.md`) |
| `src/pages/` | the routes; `[...locale]` renders each one in both languages |
| `src/engine/` | the homepage particle cloud, its shapes and the palette |
| `src/widgets/` | the interactive figures |
| `scripts/` | generators for `src/data/`, the palette, the covers and the network data |
| `public/` | images, fonts, data for the figures, files served as-is |
| `docs/` | design specs, including the record of what was built and why |

The Hugo site that ran until August 2026 is frozen on the `hugo-legacy` branch; it is not built or deployed.

Code under the MIT License; content all rights reserved. See `LICENSE.md`.
