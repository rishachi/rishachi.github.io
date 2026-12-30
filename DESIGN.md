# DESIGN.md — RiSH Portfolio v11.0 ("ECHO // Cobalt X-Sheet Kinetic Collage")

## Creative Direction
v11.0 synthesizes the two uploaded Japanese-Swiss / Y2K cobalt collage references into a tightly coupled kinetic portfolio where every graphic plane reacts logically to real user state:
1. **Default Theme — Cobalt Paper (`:root`):** Cool gallery paper (`#F8F9FD`), International Klein Blue (`#0D25F5`, `7.1:1` with `#FFFFFF` ink), pitch ink black (`#06070B`), and razor crimson (`#C91616`) used sparingly.
2. **Alternate Theme — Cobalt Noir (`data-theme="noir"`, 1-click toggle, persisted under `rish:theme:v11`):** Blueprint night ink (`#060812`), luminous cobalt fill (`#2448F5` with `#FFFFFF` ink, `6.0:1`), cobalt-ice text (`#82A6FF`, `8.4:1`), and crimson (`#FF4D4D`).

## Interlocking 5-Plane Kinetic System
- **Plane Z-0:** `28px` hairline cobalt drafting grid + vertical ruled X-Sheet exposure columns (`A1///////`, `C230_24F`, `9087_876`) sliding at differential scroll speeds.
- **Plane Z-1:** Far-left monochrome xerox data rhythm spine (`hidden xl:block`).
- **Plane Z-2:** Two grainy Klein Blue circles (SVG turbulence filter) orbiting with scroll/pointer, stark-white filled black-outlined organic calligraphic spline contour drawn with `--scroll-p`, giant thin light-weight section numerals (`02`..`05`), drafting crosshairs, concentric target ring, and 4-point starbursts.
- **Plane Z-3:** Mechanical couplings driven by live UI state:
  - Hero pixel checkerboard crown (`--frame-tick`) shifts phase on every 24fps frame step.
  - Fractured 3-cut cobalt collage grid (`C278`, `GOLDEN`, `C230`): cobalt blueprint duotone at rest, snapping cleanly to 100% pure full color on hover while nudging black corner anchor squares outward.
  - Multi-Plane Camera live `Z-STACK` rail synchronized with layer toggles and `Explode 3D`.
  - Cut Breakdown live `SPLIT RATIO` dual gauge synced directly to the Split Wipe / Light Table slider.
  - Works Index solid Klein Blue left-to-right sweep (`color: #FFFFFF` on hover) + floating 24fps preview with black/crimson collage corner anchors.
- **Plane Z-4:** Main `<video>` showreel, Cut Breakdown stage, Multi-Plane layers, Works Grid cards, and Lightbox stage remain 100% pure, opaque, and full-color.

## Typography
- **Editorial Serif / Kanji:** `Cormorant Garamond` (italic `Phat Tran`, `Get in touch`), `Shippori Mincho` (`原画`, `作画`, vertical rail section Kanji).
- **Brutalist Display / Numerals:** `Archivo` (`900`), `Space Grotesk` (`300` giant numerals).
- **Technical X-Sheet Mono:** `JetBrains Mono` (`tabular-nums`).

## Dual Static Build
Vite input entry is `app.html` (`base: './'`). `npm run build` outputs to `dist/` and syncs compiled `index.html` + `assets/app/*` to the repo root outside `GITHUB_ACTIONS` for GitHub Pages branch/Actions parity.
