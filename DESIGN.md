# DESIGN.md — Phat Tran (RiSH) Portfolio (v8.0)

## Overview

**Design Concept:** **Awwwards Brutalist Director × Live Multi-Plane Anime Camera** — powered by **Vite + React + Tailwind CSS v4 + Radix UI (`shadcn/ui` primitives)**.

**Visual Identity:**
- **Default Cinema Dark (`#050505`):** Pitch black × pure chalk white `#FFFFFF` × razor `1px` architectural gridlines × **Signal Vermilion `#D9230F`** (`>= 5.0:1` contrast) × **Douga Blue Pencil `#60A5FA`**.
- **Inverted Stark White (`#FFFFFF`):** 1-click film-negative toggle (`WHITE / BLACK` · `反転 (白) / 反転 (黒)`), persisted in `localStorage`.
- **Zero-radius brutalism:** Sharp `0px` edges everywhere, monumental `Archivo 900` edge-to-edge typography, `Space Grotesk` + `Noto Sans JP`, and `JetBrains Mono` (`tabular-nums`).

## Signature Interactive Features

1. **Monumental Masthead + Cropped Keyframe Contact Strip + Auto-Playing 24fps Showreel** (`src/components/HeroShowreel.jsx`): Immediate muted playback, `,` / `.` 1/24s frame stepping, X-sheet `[Sec + Koma]` readout, `0.5x` slow-motion toggle, and zero-jump viewport across clips.
2. **Live 3D Multi-Plane Anime Camera — Sino Linh Cut 230** (`src/components/MultiPlaneStage.jsx`): Stacks **5 real transparent production layers** (`BG_xa` → `Mid Pines` → `A-Cel Demon` → `B-Cel` → `FG Grass`, `376.3 KB` total WebP) with damped spring 2.5D parallax, 5 per-layer visibility toggles, and 1-click **`Explode 3D`** isometric view (`rotateY(-24deg) rotateX(9deg)`).
3. **Cut Breakdown 72/28 Desk** (`src/components/CutBreakdown.jsx`): Radix Tabs cut switcher, 3-hole SVG pegbar (`タップ穴`), damped spring Split Wipe, Light Table (`透過`) onion-skin slider, Flip A/B (`指パラ`), and Cut-Bag spec ledger.
4. **Director's Cut Index + Floating Cursor-Following Live 24fps Preview** (`src/components/WorksArchive.jsx`): 16 stark `1px`-ruled rows with sibling dimming (`0.36`) and a spring-tracked `420×245px` floating cinema preview playing muted 24fps video live next to your cursor — plus 1-click **`Index | Grid`** toggle (12-col zero-orphan asymmetric gallery on mobile & toggle).
5. **Radix Dialog Screening Lightbox** (`src/components/ScreeningLightbox.jsx`): Full focus-trapped screening room with dedicated 24fps stepping transport (`, / .`, `0.5x`, `ArrowLeft/ArrowRight`, `Escape`).
6. **Print Colophon Contact & Credits** (`src/components/ContactColophon.jsx`): Monumental clickable email, live ICT/JST clocks, Quick Spec ledger, verified Credits table, and KeyFrame Staff List link.

## Deployment & Build

- `npm run dev` — Vite dev server
- `npm run build` — Production static bundle to `dist/` (automatically copies `assets/img`, `assets/video`, `assets/favicon.svg`, `data`, `.nojekyll`, `site.webmanifest`)
- `.github/workflows/deploy.yml` — Node 22 CI build uploading `./dist` to GitHub Pages (`https://rishachi.github.io/`)
