# DESIGN.md — Phat Tran (RiSH) Portfolio (v7.0)

## Overview

**Design Concept:** **Japanese Sakuga Exhibition Monograph (`原画集`)** — replacing dark SaaS dashboards and card grids with an archival print-editorial anime production monograph. White Genga and Layout drawings melt seamlessly onto warm paper stock (`#f5f3ee`), while full-color Satsuei comps shine inside sharp `0px` cinema plates.

**Goals:**
- 100% pure static HTML/CSS/JS (zero frameworks, zero build step, zero external runtime dependencies).
- Zero SaaS boxes, zero drop shadows on artwork/panels, zero neon cyan, zero fake live dots, zero purple gradients, zero emojis, zero middot chains.
- Preserve every interactive & motion skeleton capability (24fps X-sheet stepping, Pegbar Light Table, Flip A/B, 16-work zero-orphan asymmetric gallery, hover-to-play 24fps previews, spring pill glides, scroll-spy nav, magnetic primary CTAs, EN/JA i18n, live ICT/JST clocks, URL-synced filters/cuts).

## Colors (Paper Default + Screening Darkroom)

```yaml
archival-paper-default:
  bg: "#f5f3ee"
  bg-alt: "#ece9e1"
  surface: "#fcfbf8"
  line: "rgba(17, 17, 17, 0.14)"
  line-strong: "rgba(17, 17, 17, 0.30)"
  ink: "#111111"
  ink-soft: "#36342f"
  ink-muted: "#5a5750"
  accent: "#c42b1c"       # 赤鉛筆 / Hanko Vermilion
  blue: "#1d4e89"         # 青鉛筆 / Douga Blue Pencil
  blue-ink: "#153b69"

screening-darkroom:
  bg: "#0c0c0d"
  bg-alt: "#131316"
  surface: "#151518"
  line: "rgba(240, 237, 230, 0.13)"
  line-strong: "rgba(240, 237, 230, 0.28)"
  ink: "#f0ede6"
  ink-soft: "#ccc8be"
  ink-muted: "#9b978e"
  accent: "#d6361b"
  blue: "#7cb3f0"
  blue-ink: "#b8d8fb"
```

- Every body text, secondary label, interactive link, and active control must pass **WCAG AA (`>= 4.5:1`)** in **both** themes.

## Typography

- **Display (EN):** `Instrument Serif` (regular + italic alias)
- **Display (JP):** `Shippori Mincho` (700/800)
- **Body / UI:** `Plus Jakarta Sans` + `Noto Sans JP`
- **Machine / Timecode:** `IBM Plex Mono` (`tabular-nums`) — reserved for timecodes, frame counters, FPS/durations, years, email, opacity %, and live clocks.

## Architecture (Zero-Box Editorial Layout)

1. **Masthead Header (`3.75rem`):** Sharp vermilion hanko stamp `八`, serif brand, nav with sliding `1.5px` `.nav-glide`, quiet `#contact` link, hairline `Dark / Paper` toggle, and sharp `2px` `EN / JP` switcher with `.pill-glide`.
2. **Hero Masthead & Frameless Screening Plate:** `Instrument Serif` display name over a crisp hairline rule + full-width muted auto-playing 24fps Showreel plate + thin studio timeline scrubber below (entire controls fit above the fold on `1440×900`).
3. **Cut Breakdown (`72% / 28%` Desk + Cut-Bag Spec Ledger):** Asymmetric 2-column layout pairing the 3-hole SVG pegbar (`タップ穴`), Split Wipe / Light Table (`透過`) / Flip A/B (`指パラ`) stage with a vertical hairline Cut-Bag specification column.
4. **Selected Works (Borderless Exhibition Plates):** 12-column zero-orphan asymmetric gallery (`All: 16`, `Layout: 4`, `Genga: 6`, `Douga / Paint: 6`) with sharp `0px` hairline frames, hover-to-play 24fps video previews, sibling dimming, and clean 2-line museum captions (full descriptions inside the screening Lightbox).
5. **Contact & Print Colophon:** Oversized monospace email + vermilion `Copy Email` button above a hairline 2-column ledger (`X`, `Pixiv`, live ICT/JST clocks, `Print spec sheet`, `Quick Spec`, `Credits`, `KeyFrame Staff List`).

## Motion & Accessibility

- CSS `linear()` springs (`--spring-snappy`, `--spring-gentle`), damped Hooke's-law `createSpring` physics, 5 shared-element `.pill-glide` capsules, scroll-spy `.nav-glide`, magnetic primary CTAs (`<= 4.5px`, fine pointer only), staggered entrances, pegbar flip flash, same-document View Transitions, `@starting-style` `<dialog>`, and strict `prefers-reduced-motion` safety.
- Artwork Fidelity Rule: zero blur, tint, or overlays over drawings.
