# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An interactive, single-page **CV** for Albin Cousson (développeur Full-Stack), built to impress potential employers. The whole point is the **"wow" factor**: scroll-driven animations, physics simulations, a custom cursor, and rich micro-interactions. Every change should preserve or enhance that polish — a plain, static result is a regression here.

**Theme: jungle / cité inca / carte au trésor (treasure map).** This is the visual identity, not decoration. Copy, colors, and imagery lean into expedition/explorer language ("Carnet d'expédition", "Descendre dans la jungle", a mascotte explorateur). Palette is gold (`#d4af37`), jade/turquoise greens, dark cave tones (`#050d09`, `#07140f`), and treasure-glow effects. When adding UI, match this world — fonts like `Cinzel`, Inca sun ("Inti") motifs, gemstone materials (see `MATERIALS` in `skills.tsx`). The primary UI language is **French**.

## Commands

```bash
npm run dev      # dev server at localhost:3000
npm run build    # production build (also runs typecheck — no separate tsc step)
npm run start    # serve the production build
npm run lint     # next lint (eslint-config-next)
```

Node 24 (`engines.node`). There is **no test suite** — verify changes by running `npm run dev` and watching the animations/interactions in the browser.

## Architecture

Next.js 13 using the **Pages Router** (`pages/`), not the App Router. TypeScript, `strict` mode. Styling is **SCSS modules** (`styles/*.module.scss`), imported per-component; theme colors are hardcoded per file (no shared variables file). Path alias `@/*` maps to repo root, so `@/styles/...`, `@/data/...`, `@/components` resolve from the root.

The site is **one page** (`pages/index.tsx`) composed of full-height vertical sections, each its own component in `pages/components/`:

- **`index.tsx`** owns a `useRef` per section and a `handleMenuClick` that maps a French menu label → the matching ref → `scrollIntoView({ behavior: 'smooth' })`. **The label strings in `index.tsx` and in `menu/navigation.tsx` must stay in sync** — navigation is string-matched, not type-checked.
- **`_app.tsx`** wraps every page: applies the Michroma Google font, renders the **custom image cursor** that follows the mouse (swaps to a "click" sprite on mousedown), and mounts Vercel Analytics. The custom cursor means default cursor behavior is intentionally hidden.
- **`_document.tsx`** sets `lang="fr"` and the favicon.

### Animation patterns (the core of the project)

- **Framer Motion** drives scroll and reveal animations. `useScroll()` + `useTransform()` map scroll progress to opacity/scale (see `welcome.tsx`: the hero text scales up and fades, two stacked images cross-fade blur→sharp). `useInView` triggers section animations once on entry (`skills.tsx`). Sections receive a `refForNavigate` prop used both for nav scrolling and as an in-view sentinel.
- **`skills.tsx` is the most complex component.** It runs a **matter-js** physics simulation on a `<canvas>`: skill names drop as gemstone balls into a walled container, draggable with mouse/touch. Custom canvas rendering layers a hand-painted "cave" backdrop (`createCaveBackdrop`) behind the bodies (via `destination-over` compositing) and draws each ball as a gradient gemstone with engraved text (`createGemRenderer`). It also has a typewriter title effect. All of this is set up and torn down inside a `useEffect` keyed on `[clientWidth, clientHeight, boxIsInView]` — **the cleanup function must stop the renderer/runner and remove event listeners**; leaks here cause duplicate canvases and ghost listeners. Desktop vs. mobile layouts and touch handling are branched explicitly. Respects `prefers-reduced-motion`.
- **`experience.tsx`** renders cards from data and shows a mascotte that follows the cursor (parallax rotate/translate from mouse position) on desktop only; clicking a card opens `ExperiencePopup`.

### Data

CV content lives in **`data/experiences.ts`** — a typed `Experience[]` (the `Experience` interface is the source of truth). Each entry's `id` doubles as a SCSS module class name in `experience.module.scss` (`styles[exp.id]`), so adding an experience requires both a data entry **and** matching styles. To edit work history, edit this file rather than the JSX.

### Assets & config

- Static assets in `public/` (`background/`, `icons/`, `skills/`, `cursors/`, `mascotte/`, `cv/`). The downloadable CV is `public/cv/cv_albin_cousson.pdf`, linked from `downloadCvButton.tsx`.
- `next.config.js`: `images.unoptimized: true` (built for static export — note the `export` script), React strict mode on, and a custom webpack `file-loader` rule for `.pdf` imports.
- `out/` is build output — never edit it by hand.

## Conventions

- Components are default-exported function components; section components take `{ refForNavigate }` (typed loosely as `any` in places — existing style).
- New visual sections follow the established shape: a section component with a `refForNavigate`, a matching `*.module.scss`, an entry in `index.tsx`, and (if navigable) a synced label in `navigation.tsx`.
- Match the existing theme and French copy when adding content.
