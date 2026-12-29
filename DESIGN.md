# DESIGN.md — RiSH Portfolio v10.0 ("SYSTEM // Kinetic Anime Dossier × Cobalt Collage")

## Aesthetic Direction
v10.0 fuses three visual references into one disciplined, dual-theme 2D anime portfolio system with zero fabricated artwork or credits:
1. **Default Theme — Acid Dark (`:root`, "SYSTEM")**: Matte obsidian `#050607`, electric acid lime `#8BF236` (`14.6:1` contrast with `#050505` dark ink on signal surfaces), cyber cyan `#5CE1E6`, CRT micro-scanline grid, scroll-driven stepped chamfered polygon slabs, `1px` orthogonal/45° SVG circuit routing traces, cascading wireframe hexagons, vertical right-edge `SYSTEM // 001..005` + `[SCROLL]` + barcode telemetry rail, and velocity-reactive chromatic prism flash streaks.
2. **Alternate Theme — Cobalt Collage (`data-theme="light"`, 1-click toggle)**: Stark white `#FFFFFF`, electric cobalt `#002BFF` (`7.1:1` contrast with `#FFFFFF` text), pitch black `#050505`, editorial crimson `#C81E0C`, `28px` blueprint graph-paper grid, micro-checkerboard seam strips, 4-point starburst marks, and concentric target rings.
3. **Editorial Anime Dossier Details**: Oversized scattered wireframe backdrop glyphs (`原画 24FPS`), oblique production tag ribbon, interactive **3-vertical-crop `DETAIL SHOT` strip** sliced from Phat's own real cuts (`c278-poster.webp`, `golden-hour-poster.webp`, `c230-poster.webp`), parallax transparent character cel shard (`c230-cel-a.webp`), and crisp 4-point starburst click sparks (`KineticSparks.jsx`).

## Contrast Guarantees (WCAG AA >= 4.5:1)
- **Acid Dark (`#050607`)**: `--signal` (`#8BF236`) ALWAYS pairs with `--signal-ink` (`#050505`, `14.6:1`). Body ink `#FFFFFF` (`20.4:1`), muted ink `#A1ADA0` (`8.7:1`), cyan `--blue` (`#5CE1E6`, `12.8:1`).
- **Cobalt Collage (`#FFFFFF`)**: `--signal` (`#002BFF`) ALWAYS pairs with `--signal-ink` (`#FFFFFF`, `7.1:1`). Body ink `#050505` (`20.4:1`), muted ink `#444B5E` (`8.4:1`), crimson `--blue` (`#C81E0C`, `6.0:1`).

## Artwork Fidelity & Motion Safety
- Video showreel, Cut Breakdown stages, Multi-Plane 3D layers, and Lightbox artwork stay 100% opaque, sharp, and untinted.
- Scroll-driven backdrop slabs, floating cutout shards, scanlines, and optional 100-frame SVG guide use `pointer-events: none`.
- Respects `prefers-reduced-motion: reduce` (freezes scroll/pointer transforms, disables click sparks, disables autoplay).
- Outer floating cel shard and right-edge vertical telemetry rail hide below `xl` (`1280px`) to prevent any mobile `390×844` overflow.

## Dual Static Build (GitHub Pages Parity)
- Vite input entry is `app.html` (`base: './'`).
- `npm run build` runs `dualStaticBuild()` in `vite.config.js`:
  - Emits compiled static bundle into `dist/` (renaming `dist/app.html` to `dist/index.html` and copying `assets/img`, `assets/video`, `assets/favicon.svg`, `data`, `.nojekyll`, `site.webmanifest`).
  - Outside `GITHUB_ACTIONS`, syncs compiled `dist/index.html` -> `index.html` and `dist/assets/app/*` -> `assets/app/*` so both GitHub Pages Actions (`./dist`) and branch-root serving work identically.
